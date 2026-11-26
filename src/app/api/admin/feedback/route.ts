import { and, desc, eq, ilike, or } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/index.ts";
import {
  auditLogs,
  feedbackResponses,
  feedbackSubmissions,
  notificationDeliveries,
  notificationPreferences,
  users,
} from "@/db/schema.ts";
import { requireStaffUser } from "@/lib/admin-auth";
import { emitZenithEvent } from "@/lib/realtime-bus";
import { evaluateNotificationEligibility } from "@/lib/zenith-logic";

export async function GET(req: NextRequest) {
  try {
    const authResult = await requireStaffUser(req);
    if (!authResult.ok) return authResult.response;

    const { searchParams } = new URL(req.url);
    const sentiment = searchParams.get("sentiment") || "all";
    const category = searchParams.get("category") || "all";
    const status = searchParams.get("status") || "all";
    const q = searchParams.get("q")?.trim() || "";

    const conditions = [];
    if (sentiment !== "all") {
      conditions.push(eq(feedbackSubmissions.sentiment, sentiment));
    }
    if (category !== "all") {
      conditions.push(eq(feedbackSubmissions.category, category));
    }
    if (status !== "all") {
      conditions.push(eq(feedbackSubmissions.status, status));
    }
    if (q) {
      conditions.push(
        or(
          ilike(feedbackSubmissions.title, `%${q}%`),
          ilike(feedbackSubmissions.description, `%${q}%`)
        )
      );
    }

    const items = await db
      .select()
      .from(feedbackSubmissions)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(feedbackSubmissions.createdAt))
      .limit(50);

    const enriched = await Promise.all(
      items.map(async (item) => {
        const responses = await db
          .select()
          .from(feedbackResponses)
          .where(eq(feedbackResponses.feedbackId, item.id))
          .orderBy(desc(feedbackResponses.createdAt));
        return { ...item, responses };
      })
    );

    return NextResponse.json({ items: enriched });
  } catch (error) {
    console.error("Failed to fetch admin feedback:", error);
    return NextResponse.json(
      { error: "Unable to load feedback queue." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireStaffUser(req);
    if (!authResult.ok) return authResult.response;

    const body = await req.json().catch(() => ({}));
    const feedbackId = typeof body.id === "string" ? body.id : "";
    if (!feedbackId) {
      return NextResponse.json({ error: "Feedback ID is required." }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(feedbackSubmissions)
      .where(eq(feedbackSubmissions.id, feedbackId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Feedback not found." }, { status: 404 });
    }

    const updates: Record<string, unknown> = {
      updatedAt: new Date(),
      reviewedAt: existing.reviewedAt ?? new Date(),
    };

    if (typeof body.status === "string") {
      updates.status = body.status;
      if (body.status === "resolved") updates.resolvedAt = new Date();
    }
    if (typeof body.priority === "string") {
      updates.priority = body.priority;
    }
    if (body.assignedTo !== undefined) {
      updates.assignedTo = typeof body.assignedTo === "string" && body.assignedTo ? body.assignedTo : null;
    }

    const [updated] = await db
      .update(feedbackSubmissions)
      .set(updates)
      .where(eq(feedbackSubmissions.id, feedbackId))
      .returning();

    const responseText =
      typeof body.responseContent === "string" ? body.responseContent.trim().slice(0, 1500) : "";
    const visibility = body.visibility === "internal" ? "internal" : "public";

    if (responseText) {
      await db.insert(feedbackResponses).values({
        feedbackId,
        responderId: authResult.user.id,
        content: responseText,
        visibility,
      });

      if (visibility === "public" && existing.userId) {
        const [[targetUser], [targetPrefs]] = await Promise.all([
          db.select().from(users).where(eq(users.id, existing.userId)).limit(1),
          db
            .select()
            .from(notificationPreferences)
            .where(eq(notificationPreferences.userId, existing.userId))
            .limit(1),
        ]);

        if (targetUser && targetPrefs) {
          const check = evaluateNotificationEligibility({
            email: targetUser.email,
            emailVerified: targetUser.emailVerified,
            preferences: targetPrefs,
            categoryKey: "feedbackResponses",
          });
          await db.insert(notificationDeliveries).values({
            userId: targetUser.id,
            channel: "email",
            status: check.eligible ? "sent" : check.status,
            reason: check.reason,
          });
        }
      }
    }

    await db.insert(auditLogs).values({
      actorId: authResult.user.id,
      action: responseText ? `feedback_response_${visibility}` : "feedback_updated",
      targetType: "feedback",
      targetId: feedbackId,
      details: {
        status: updated.status,
        priority: updated.priority,
      },
    });

    emitZenithEvent({
      type: responseText ? "response_added" : "feedback_updated",
      summary: `Feedback ${existing.title} updated (${updated.status})`,
    });

    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("Failed to update feedback:", error);
    return NextResponse.json(
      { error: "Unable to update feedback record." },
      { status: 500 }
    );
  }
}
