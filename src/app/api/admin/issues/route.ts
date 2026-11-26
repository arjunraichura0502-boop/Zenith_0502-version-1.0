import { and, desc, eq, ilike, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/index.ts";
import { auditLogs, issueHistory, issueRecords } from "@/db/schema.ts";
import { requireStaffUser } from "@/lib/admin-auth";
import { emitZenithEvent } from "@/lib/realtime-bus";

export async function GET(req: NextRequest) {
  try {
    const authResult = await requireStaffUser(req);
    if (!authResult.ok) return authResult.response;

    const { searchParams } = new URL(req.url);
    const severity = searchParams.get("severity") || "all";
    const status = searchParams.get("status") || "all";
    const category = searchParams.get("category") || "all";
    const q = searchParams.get("q")?.trim() || "";

    const conditions = [];
    if (severity !== "all") conditions.push(eq(issueRecords.severity, severity));
    if (status !== "all") conditions.push(eq(issueRecords.status, status));
    if (category !== "all") conditions.push(eq(issueRecords.category, category));
    if (q) {
      conditions.push(
        or(
          ilike(issueRecords.title, `%${q}%`),
          ilike(issueRecords.message, `%${q}%`),
          ilike(issueRecords.errorCode, `%${q}%`)
        )
      );
    }

    const items = await db
      .select()
      .from(issueRecords)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(issueRecords.createdAt))
      .limit(50);

    const enriched = await Promise.all(
      items.map(async (item) => {
        const history = await db
          .select()
          .from(issueHistory)
          .where(eq(issueHistory.issueId, item.id))
          .orderBy(desc(issueHistory.createdAt));
        return { ...item, history };
      })
    );

    return NextResponse.json({ items: enriched });
  } catch (error) {
    console.error("Failed to fetch admin issues:", error);
    return NextResponse.json(
      { error: "Unable to load issue records." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireStaffUser(req);
    if (!authResult.ok) return authResult.response;

    const body = await req.json().catch(() => ({}));
    const issueId = typeof body.id === "string" ? body.id : "";
    if (!issueId) {
      return NextResponse.json({ error: "Issue ID is required." }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(issueRecords)
      .where(eq(issueRecords.id, issueId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Issue not found." }, { status: 404 });
    }

    const nextStatus =
      typeof body.status === "string" ? body.status : existing.status;
    const nextSeverity =
      typeof body.severity === "string" ? body.severity : existing.severity;
    const note =
      typeof body.note === "string" ? body.note.trim().slice(0, 800) : "";

    const updates: Record<string, unknown> = {
      status: nextStatus,
      severity: nextSeverity,
      updatedAt: new Date(),
    };

    if (nextStatus === "resolved" || nextStatus === "closed") {
      updates.resolvedAt = existing.resolvedAt ?? new Date();
    } else if (nextStatus === "reopened") {
      updates.resolvedAt = null;
    }

    if (body.assignedTo !== undefined) {
      updates.assignedTo =
        typeof body.assignedTo === "string" && body.assignedTo ? body.assignedTo : null;
    }

    const [updated] = await db
      .update(issueRecords)
      .set(updates)
      .where(eq(issueRecords.id, issueId))
      .returning();

    if (nextStatus !== existing.status || note) {
      await db.insert(issueHistory).values({
        issueId,
        actorId: authResult.user.id,
        previousStatus: existing.status,
        newStatus: nextStatus,
        note: note || `Status changed from ${existing.status} to ${nextStatus}`,
      });
    }

    await db.insert(auditLogs).values({
      actorId: authResult.user.id,
      action: "issue_updated",
      targetType: "issue",
      targetId: issueId,
      details: { previousStatus: existing.status, newStatus: nextStatus, severity: nextSeverity },
    });

    emitZenithEvent({
      type: "issue_updated",
      summary: `Issue ${existing.title} -> ${nextStatus}`,
    });

    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("Failed to update issue:", error);
    return NextResponse.json(
      { error: "Unable to update issue record." },
      { status: 500 }
    );
  }
}
