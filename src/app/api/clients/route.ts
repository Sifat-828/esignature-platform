import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { clients, activityLogs } from "@/lib/db/schema";
import { eq, like, or, sql } from "drizzle-orm";
import { z } from "zod";

// Validation schema
const clientSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  company: z.string().optional(),
  notes: z.string().optional(),
});

// GET /api/clients - List all clients
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");

    let query = db.select().from(clients);

    // Apply search filter
    if (search) {
      query = db
        .select()
        .from(clients)
        .where(
          or(
            like(clients.name, `%${search}%`),
            like(clients.email, `%${search}%`),
            like(clients.company || "", `%${search}%`)
          )
        );
    }

    // Apply pagination
    const offset = (page - 1) * limit;
    const results = await query
      .orderBy(sql`${clients.createdAt} desc`)
      .limit(limit)
      .offset(offset);

    // Get total count
    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(clients);
    const total = countResult[0]?.count || 0;

    return NextResponse.json({
      clients: results,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching clients:", error);
    return NextResponse.json(
      { error: "Failed to fetch clients" },
      { status: 500 }
    );
  }
}

// POST /api/clients - Create new client
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    
    // Validate input
    const validatedData = clientSchema.parse(body);

    // Check if email already exists
    const existingClient = await db.query.clients.findFirst({
      where: eq(clients.email, validatedData.email),
    });

    if (existingClient) {
      return NextResponse.json(
        { error: "A client with this email already exists" },
        { status: 409 }
      );
    }

    // Create client
    const [newClient] = await db
      .insert(clients)
      .values({
        ...validatedData,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    // Log activity
    await db.insert(activityLogs).values({
      action: "created",
      entityType: "client",
      entityId: newClient.id,
      details: { name: newClient.name },
      createdAt: new Date(),
    });

    return NextResponse.json(newClient, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    console.error("Error creating client:", error);
    return NextResponse.json(
      { error: "Failed to create client" },
      { status: 500 }
    );
  }
}
