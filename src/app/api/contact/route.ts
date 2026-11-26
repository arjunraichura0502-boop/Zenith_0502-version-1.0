import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/index.ts";
import { contactSubmissions } from "@/db/schema.ts";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 120) : "";
    const email = typeof body.email === "string" ? body.email.trim().slice(0, 160) : "";
    const message =
      typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
      return NextResponse.json(
        { error: "Please enter a valid name, email, and message." },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(contactSubmissions)
      .values({ name, email, message })
      .returning({ id: contactSubmissions.id, createdAt: contactSubmissions.createdAt });

    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (error) {
    console.error("Failed to save contact submission:", error);
    return NextResponse.json(
      { error: "Unable to send your message right now." },
      { status: 500 }
    );
  }
}
