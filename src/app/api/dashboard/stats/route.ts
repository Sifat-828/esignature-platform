import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { clients, agreements, activityLogs } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get total clients count
    const clientsResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(clients);
    const totalClients = clientsResult[0]?.count || 0;

    // Get total agreements count
    const agreementsResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(agreements);
    const totalAgreements = agreementsResult[0]?.count || 0;

    // Get pending signatures count
    const pendingResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(agreements)
      .where(eq(agreements.status, "pending"));
    const pendingSignatures = pendingResult[0]?.count || 0;

    // Get completed signatures count
    const completedResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(agreements)
      .where(eq(agreements.status, "signed"));
    const completedSignatures = completedResult[0]?.count || 0;

    // Get recent activity
    const recentActivity = await db
      .select({
        id: activityLogs.id,
        action: activityLogs.action,
        entityType: activityLogs.entityType,
        entityId: activityLogs.entityId,
        details: activityLogs.details,
        createdAt: activityLogs.createdAt,
      })
      .from(activityLogs)
      .orderBy(sql`${activityLogs.createdAt} desc`)
      .limit(10);

    // Get entity names for activity logs
    const activityWithNames = await Promise.all(
      recentActivity.map(async (activity) => {
        let entityName = "";
        if (activity.entityType === "agreement" && activity.entityId) {
          const agreement = await db.query.agreements.findFirst({
            where: eq(agreements.id, activity.entityId),
            with: {
              client: true,
            },
          });
          entityName = agreement?.client?.name || "Agreement";
        } else if (activity.entityType === "client" && activity.entityId) {
          const client = await db.query.clients.findFirst({
            where: eq(clients.id, activity.entityId),
          });
          entityName = client?.name || "Client";
        }
        return {
          ...activity,
          entityName,
        };
      })
    );

    return NextResponse.json({
      totalClients,
      totalAgreements,
      pendingSignatures,
      completedSignatures,
      recentActivity: activityWithNames,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard stats" },
      { status: 500 }
    );
  }
}
