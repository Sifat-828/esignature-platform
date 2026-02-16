export const runtime = "edge";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { agreements, clients, templates, activityLogs, adminUsers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { generateUniqueToken } from "@/lib/utils";
import { sendEmail, generateAgreementInvitationEmail } from "@/lib/email/resend";
import { z } from "zod";

const sendAgreementSchema = z.object({
  clientId: z.number().int().positive(),
  templateId: z.number().int().positive(),
  emailSubject: z.string().optional(),
  emailBody: z.string().optional(),
  additionalNotes: z.string().optional(),
});

// POST /api/agreements/send - Send agreement to client
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validatedData = sendAgreementSchema.parse(body);

    // Get client
    const client = await db.query.clients.findFirst({
      where: eq(clients.id, validatedData.clientId),
    });

    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    // Get template
    const template = await db.query.templates.findFirst({
      where: eq(templates.id, validatedData.templateId),
    });

    if (!template) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }

    // Get admin settings
    const admin = await db.query.adminUsers.findFirst({
      where: eq(adminUsers.username, session.user.username || ""),
    });

    // Process template content with merge fields
    let agreementContent = template.content
      .replace(/\{\{client_name\}\}/g, client.name)
      .replace(/\{\{client_email\}\}/g, client.email)
      .replace(/\{\{company_name\}\}/g, client.company || "")
      .replace(/\{\{date\}\}/g, new Date().toLocaleDateString())
      .replace(/\{\{agreement_id\}\}/g, generateUniqueToken().slice(0, 8).toUpperCase());

    // Generate unique token
    const uniqueToken = generateUniqueToken();

    // Create agreement record
    const [agreement] = await db
      .insert(agreements)
      .values({
        clientId: validatedData.clientId,
        templateId: validatedData.templateId,
        agreementContent,
        status: "pending",
        uniqueToken,
        sentDate: new Date(),
        emailSubject: validatedData.emailSubject,
        emailBody: validatedData.emailBody,
        additionalNotes: validatedData.additionalNotes,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      })
      .returning();

    // Generate signature link
    const signatureLink = `${process.env.NEXTAUTH_URL}/sign/${uniqueToken}`;

    // Send email
    const emailHtml = generateAgreementInvitationEmail(
      client.name,
      template.name,
      signatureLink,
      admin?.companyName || "Your Company",
      admin?.companyLogo || undefined,
      validatedData.emailBody || undefined,
      admin?.emailSignature || undefined
    );

    const emailResult = await sendEmail({
      to: client.email,
      subject: validatedData.emailSubject || `Please sign your agreement - ${template.name}`,
      html: emailHtml,
    });

    if (!emailResult.success) {
      console.error("Failed to send email:", emailResult.error);
    }

    // Log activity
    await db.insert(activityLogs).values({
      action: "sent",
      entityType: "agreement",
      entityId: agreement.id,
      details: { 
        clientName: client.name,
        templateName: template.name,
        emailSent: emailResult.success 
      },
      createdAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      agreement,
      emailSent: emailResult.success,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    console.error("Error sending agreement:", error);
    return NextResponse.json(
      { error: "Failed to send agreement" },
      { status: 500 }
    );
  }
}
