import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/index.ts";
import { issueHistory, issueRecords } from "@/db/schema.ts";
import { emitZenithEvent } from "@/lib/realtime-bus";
import { sanitizeDiagnosticText } from "@/lib/zenith-logic";

const validCategories = new Set([
  "auth",
  "authorization",
  "frontend",
  "backend",
  "api",
  "database",
  "ai",
  "notifications",
  "performance",
  "user_bug",
]);

const validSeverities = new Set([
  "critical",
  "high",
  "medium",
  "low",
  "informational",
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const title = sanitizeDiagnosticText(
      typeof body.title === "string" ? body.title : "Application Error",
      140
    );
    const message = sanitizeDiagnosticText(
      typeof body.message === "string" ? body.message : "",
      600
    );
    if (!message) {
      return NextResponse.json({ error: "Error message required." }, { status: 400 });
    }

    const category =
      typeof body.category === "string" && validCategories.has(body.category)
        ? body.category
        : "frontend";
    const severity =
      typeof body.severity === "string" && validSeverities.has(body.severity)
        ? body.severity
        : "medium";
    const errorCode = sanitizeDiagnosticText(
      typeof body.errorCode === "string" ? body.errorCode : "CLIENT_RUNTIME",
      40
    );
    const affectedFeature = sanitizeDiagnosticText(
      typeof body.affectedFeature === "string" ? body.affectedFeature : "platform",
      60
    );
    const route = sanitizeDiagnosticText(
      typeof body.route === "string" ? body.route : "/",
      120
    );
    const sanitizedStack = sanitizeDiagnosticText(
      typeof body.stack === "string" ? body.stack : "",
      1200
    );

    const [issue] = await db
      .insert(issueRecords)
      .values({
        category,
        severity,
        status: "new",
        title,
        message,
        errorCode,
        affectedFeature,
        route,
        browserCategory: "web",
        sanitizedStack,
      })
      .returning();

    await db.insert(issueHistory).values({
      issueId: issue.id,
      previousStatus: "new",
      newStatus: "new",
      note: "Captured by sanitized runtime error reporting pipeline.",
    });

    emitZenithEvent({
      type: "issue_created",
      summary: `${severity.toUpperCase()} issue logged: ${title}`,
    });

    return NextResponse.json({ id: issue.id }, { status: 201 });
  } catch (error) {
    console.error("Failed to record diagnostic error:", error);
    return NextResponse.json(
      { error: "Unable to record diagnostic report." },
      { status: 500 }
    );
  }
}
