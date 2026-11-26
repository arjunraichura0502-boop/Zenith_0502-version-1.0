import { desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/index.ts";
import {
  announcements,
  auditLogs,
  notificationDeliveries,
  notificationPreferences,
  users,
} from "@/db/schema.ts";
import { requireStaffUser } from "@/lib/admin-auth";
import { emitZenithEvent } from "@/lib/realtime-bus";
import {
  evaluateNotificationEligibility,
  type NotificationPreferenceKey,
} from "@/lib/zenith-logic";

const validPreferenceKeys = new Set<NotificationPreferenceKey>([
  "websiteUpdates",
  "newFeatures",
  "productReleases",
  "events",
  "academyUpdates",
  "communityAnnouncements",
  "feedbackResponses",
]);

export async function GET(req: NextRequest) {
  try {
    const authResult = await requireStaffUser(req);
    if (!authResult.ok) return authResult.response;

    const items = await db
      .select()
      .from(announcements)
      .orderBy(desc(announcements.createdAt))
      .limit(30);

    const enriched = await Promise.all(
      items.map(async (item) => {
        const deliveries = await db
          .select()
          .from(notificationDeliveries)
          .where(eq(notificationDeliveries.announcementId, item.id));
        return {
          ...item,
          deliverySummary: {
            sent: deliveries.filter((d) => d.status === "sent").length,
            skippedUnverified: deliveries.filter((d) => d.status === "skipped_unverified").length,
            skippedPreference: deliveries.filter((d) => d.status === "skipped_preference").length,
            failed: deliveries.filter((d) => d.status === "failed").length,
          },
        };
      })
    );

    return NextResponse.json({ items: enriched });
  } catch (error) {
    console.error("Failed to fetch admin announcements:", error);
    return NextResponse.json(
      { error: "Unable to load announcements." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authResult = await requireStaffUser(req);
    if (!authResult.ok) return authResult.response;

    const body = await req.json().catch(() => ({}));
    const title = typeof body.title === "string" ? body.title.trim().slice(0, 140) : "";
    const summary = typeof body.summary === "string" ? body.summary.trim().slice(0, 280) : "";
    const content = typeof body.body === "string" ? body.body.trim().slice(0, 3000) : "";
    const category = typeof body.category === "string" ? body.category : "release";
    const status =
      body.status === "draft" || body.status === "scheduled" ? body.status : "published";
    const targetPreferenceKey: NotificationPreferenceKey =
      typeof body.targetPreferenceKey === "string" &&
      validPreferenceKeys.has(body.targetPreferenceKey as NotificationPreferenceKey)
        ? (body.targetPreferenceKey as NotificationPreferenceKey)
        : "websiteUpdates";

    if (!title || !summary || !content) {
      return NextResponse.json(
        { error: "Title, summary, and content are required." },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(announcements)
      .values({
        authorId: authResult.user.id,
        title,
        summary,
        body: content,
        category,
        status,
        targetPreferenceKey,
        publishedAt: new Date(),
      })
      .returning();

    let deliveryStats = { sent: 0, skippedUnverified: 0, skippedPreference: 0 };

    if (status === "published") {
      const allUsers = await db
        .select({
          id: users.id,
          email: users.email,
          emailVerified: users.emailVerified,
        })
        .from(users);

      for (const u of allUsers) {
        const [prefs] = await db
          .select()
          .from(notificationPreferences)
          .where(eq(notificationPreferences.userId, u.id))
          .limit(1);

        if (!prefs) continue;

        const decision = evaluateNotificationEligibility({
          email: u.email,
          emailVerified: u.emailVerified,
          preferences: prefs,
          categoryKey: targetPreferenceKey,
        });

        const deliveryStatus = decision.eligible ? "sent" : decision.status;
        await db.insert(notificationDeliveries).values({
          announcementId: created.id,
          userId: u.id,
          channel: "email",
          status: deliveryStatus,
          reason: decision.reason,
        });

        if (deliveryStatus === "sent") deliveryStats.sent += 1;
        else if (deliveryStatus === "skipped_unverified") deliveryStats.skippedUnverified += 1;
        else if (deliveryStatus === "skipped_preference") deliveryStats.skippedPreference += 1;
      }
    }

    await db.insert(auditLogs).values({
      actorId: authResult.user.id,
      action: "announcement_created",
      targetType: "announcement",
      targetId: created.id,
      details: { status, category, deliveryStats },
    });

    emitZenithEvent({
      type: "announcement_published",
      summary: `Announcement ${status}: ${title}`,
    });

    return NextResponse.json({ item: created, deliveryStats }, { status: 201 });
  } catch (error) {
    console.error("Failed to create announcement:", error);
    return NextResponse.json(
      { error: "Unable to create announcement." },
      { status: 500 }
    );
  }
}
