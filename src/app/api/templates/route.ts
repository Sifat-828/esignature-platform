import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { templates, activityLogs } from "@/lib/db/schema";
import { eq, like, or, sql } from "drizzle-orm";
import { z } from "zod";

const templateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.string().optional(),
  content: z.string().min(1, "Content is required"),
});

// GET /api/templates - List all templates
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");

    let query = db.select().from(templates);

    if (search) {
      query = db
        .select()
        .from(templates)
        .where(
          or(
            like(templates.name, `%${search}%`),
            like(templates.category || "", `%${search}%`)
          )
        );
    }

    const results = await query.orderBy(sql`${templates.createdAt} desc`);

    return NextResponse.json({ templates: results });
  } catch (error) {
    console.error("Error fetching templates:", error);
    return NextResponse.json(
      { error: "Failed to fetch templates" },
      { status: 500 }
    );
  }
}

// POST /api/templates - Create new template
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validatedData = templateSchema.parse(body);

    const [newTemplate] = await db
      .insert(templates)
      .values({
        ...validatedData,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    await db.insert(activityLogs).values({
      action: "created",
      entityType: "template",
      entityId: newTemplate.id,
      details: { name: newTemplate.name },
      createdAt: new Date(),
    });

    return NextResponse.json(newTemplate, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    console.error("Error creating template:", error);
    return NextResponse.json(
      { error: "Failed to create template" },
      { status: 500 }
    );
  }
}
