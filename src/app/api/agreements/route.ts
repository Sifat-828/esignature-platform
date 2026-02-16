import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { agreements, clients, templates, activityLogs } from "@/lib/db/schema";
import { eq, like, or, sql } from "drizzle-orm";

// GET /api/agreements - List all agreements
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const status = searchParams.get("status");

    let query = db.select().from(agreements);

    if (status) {
      query = db.select().from(agreements).where(eq(agreements.status, status));
    }

    const results = await query.orderBy(sql`${agreements.sentDate} desc`);

    // Fetch related data
    const agreementsWithRelations = await Promise.all(
      results.map(async (agreement) => {
        const client = await db.query.clients.findFirst({
          where: eq(clients.id, agreement.clientId),
        });
        const template = await db.query.templates.findFirst({
          where: eq(templates.id, agreement.templateId),
        });
        return {
          ...agreement,
          client,
          template,
        };
      })
    );

    return NextResponse.json({ agreements: agreementsWithRelations });
  } catch (error) {
    console.error("Error fetching agreements:", error);
    return NextResponse.json(
      { error: "Failed to fetch agreements" },
      { status: 500 }
    );
  }
}
