import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { agreements, clients, adminUsers, activityLogs } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { uploadSignatureImage } from "@/lib/storage/r2";
import { generateSignedPdf } from "@/lib/pdf/generator";
import { uploadPdf } from "@/lib/storage/r2";
import { sendEmail, generateSignatureConfirmationEmail } from "@/lib/email/resend";

const signAgreementSchema = z.object({
  signatureData: z.string().min(1, "Signature is required"),
  signatureType: z.enum(["drawn", "typed", "uploaded"]),
  signatureFont: z.string().optional(),
  date: z.string().optional(),
  title: z.string().optional(),
  notes: z.string().optional(),
});

// POST /api/agreements/[token]/sign - Submit signature (public)
export async function POST(
  req: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const { token } = params;

    const agreement = await db.query.agreements.findFirst({
      where: eq(agreements.uniqueToken, token),
      with: {
        client: true,
        template: true,
      },
    });

    if (!agreement) {
      return NextResponse.json({ error: "Agreement not found" }, { status: 404 });
    }

    if (agreement.status === "signed") {
      return NextResponse.json(
        { error: "Agreement has already been signed" },
        { status: 409 }
      );
    }

    if (agreement.expiresAt && new Date(agreement.expiresAt) < new Date()) {
      return NextResponse.json({ error: "Agreement has expired" }, { status: 410 });
    }

    const body = await req.json();
    const validatedData = signAgreementSchema.parse(body);

    // Get client IP and user agent
    const ip = req.headers.get("x-forwarded-for") || req.ip || "unknown";
    const userAgent = req.headers.get("user-agent") || "unknown";

    // Upload signature image to R2
    let signatureUrl = "";
    try {
      const uploadResult = await uploadSignatureImage(
        validatedData.signatureData,
        agreement.id.toString()
      );
      signatureUrl = uploadResult.url;
    } catch (error) {
      console.error("Failed to upload signature:", error);
      // Continue without uploaded signature - we'll use base64 in PDF
    }

    // Generate signed PDF
    let signedPdfUrl = "";
    try {
      const pdfBuffer = await generateSignedPdf(
        { ...agreement, signatureData: validatedData.signatureData },
        validatedData.signatureData
      );
      const pdfUpload = await uploadPdf(
        pdfBuffer,
        agreement.id.toString(),
        `signed-agreement-${agreement.id}.pdf`
      );
      signedPdfUrl = pdfUpload.url;
    } catch (error) {
      console.error("Failed to generate PDF:", error);
    }

    // Update agreement
    const [updatedAgreement] = await db
      .update(agreements)
      .set({
        status: "signed",
        signedDate: new Date(),
        signatureData: signatureUrl || validatedData.signatureData,
        signatureType: validatedData.signatureType,
        signatureFont: validatedData.signatureFont,
        signedPdfUrl,
        signedIp: ip,
        signedUserAgent: userAgent,
      })
      .where(eq(agreements.id, agreement.id))
      .returning();

    // Get admin for email
    const admin = await db.query.adminUsers.findFirst();

    // Send confirmation email
    if (agreement.client?.email) {
      const confirmationHtml = generateSignatureConfirmationEmail(
        agreement.client.name,
        agreement.template?.name || "Agreement",
        signedPdfUrl,
        admin?.companyName || "Your Company",
        admin?.companyLogo || undefined,
        new Date().toLocaleString()
      );

      await sendEmail({
        to: agreement.client.email,
        subject: `Agreement Signed Successfully - ${agreement.template?.name || "Agreement"}`,
        html: confirmationHtml,
      });
    }

    // Log activity
    await db.insert(activityLogs).values({
      action: "signed",
      entityType: "agreement",
      entityId: agreement.id,
      details: { 
        clientName: agreement.client?.name,
        templateName: agreement.template?.name,
        signatureType: validatedData.signatureType 
      },
      ipAddress: ip,
      userAgent: userAgent,
      createdAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      agreement: updatedAgreement,
      signedPdfUrl,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    console.error("Error signing agreement:", error);
    return NextResponse.json(
      { error: "Failed to sign agreement" },
      { status: 500 }
    );
  }
}
