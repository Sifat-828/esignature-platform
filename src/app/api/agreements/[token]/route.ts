import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { agreements, clients, templates } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

// GET /api/agreements/[token] - Get agreement by token (public)
export async function GET(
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

    // Check if expired
    if (agreement.expiresAt && new Date(agreement.expiresAt) < new Date()) {
      return NextResponse.json({ error: "Agreement has expired" }, { status: 410 });
    }

    // Don't return sensitive data
    const { signedIp, signedUserAgent, ...safeAgreement } = agreement;

    return NextResponse.json(safeAgreement);
  } catch (error) {
    console.error("Error fetching agreement:", error);
    return NextResponse.json(
      { error: "Failed to fetch agreement" },
      { status: 500 }
    );
  }
}
