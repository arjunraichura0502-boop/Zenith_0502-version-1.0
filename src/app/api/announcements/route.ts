import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db/index.ts";
import { announcements } from "@/db/schema.ts";

export async function GET() {
  try {
    const items = await db
      .select({
        id: announcements.id,
        title: announcements.title,
        summary: announcements.summary,
        body: announcements.body,
        category: announcements.category,
        publishedAt: announcements.publishedAt,
      })
      .from(announcements)
      .where(eq(announcements.status, "published"))
      .orderBy(desc(announcements.publishedAt))
      .limit(20);

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Failed to load announcements:", error);
    return NextResponse.json(
      { error: "Unable to load announcements right now." },
      { status: 500 }
    );
  }
}
