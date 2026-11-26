import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/index.ts";
import {
  auditLogs,
  authPreferences,
  notificationPreferences,
  userProfiles,
  users,
} from "@/db/schema.ts";
import { verifyBearerToken } from "@/lib/firebase-admin";
import { getFullUserBundle, syncAuthenticatedUser } from "@/lib/server-users";
import { AUTH_PROVIDERS, sanitizeSafeUrl } from "@/lib/zenith-logic";

const validThemes = new Set(["ivory", "slate", "midnight", "emerald", "volt", "embers"]);
const validMotions = new Set(["full", "subtle", "reduced"]);
const validProviders = new Set<string>(AUTH_PROVIDERS.map((p) => p.id));

export async function GET(req: NextRequest) {
  try {
    const decoded = await verifyBearerToken(req.headers.get("authorization"));
    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await syncAuthenticatedUser(decoded, "google");
    const bundle = await getFullUserBundle(user.id);
    return NextResponse.json(bundle);
  } catch (error) {
    console.error("Failed to load profile:", error);
    return NextResponse.json(
      { error: "Unable to load your profile right now." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const decoded = await verifyBearerToken(req.headers.get("authorization"));
    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await syncAuthenticatedUser(decoded, "google");
    const body = await req.json().catch(() => ({}));

    const displayName =
      typeof body.displayName === "string"
        ? body.displayName.trim().slice(0, 80)
        : undefined;
    const headline =
      typeof body.headline === "string" ? body.headline.trim().slice(0, 120) : undefined;
    const bio =
      typeof body.bio === "string" ? body.bio.trim().slice(0, 600) : undefined;
    const location =
      typeof body.location === "string" ? body.location.trim().slice(0, 80) : undefined;
    const website =
      typeof body.website === "string" ? sanitizeSafeUrl(body.website) : undefined;
    const learningGoals =
      typeof body.learningGoals === "string"
        ? body.learningGoals.trim().slice(0, 400)
        : undefined;
    const skills = Array.isArray(body.skills)
      ? body.skills
          .filter((item: unknown): item is string => typeof item === "string")
          .map((s: string) => s.trim().slice(0, 32))
          .filter(Boolean)
          .slice(0, 12)
      : undefined;

    const themePreference =
      typeof body.themePreference === "string" && validThemes.has(body.themePreference)
        ? body.themePreference
        : undefined;
    const motionPreference =
      typeof body.motionPreference === "string" && validMotions.has(body.motionPreference)
        ? body.motionPreference
        : undefined;

    const profileUpdates: Record<string, unknown> = { updatedAt: new Date() };
    if (displayName !== undefined) profileUpdates.displayName = displayName;
    if (headline !== undefined) profileUpdates.headline = headline;
    if (bio !== undefined) profileUpdates.bio = bio;
    if (location !== undefined) profileUpdates.location = location;
    if (website !== undefined) profileUpdates.website = website;
    if (learningGoals !== undefined) profileUpdates.learningGoals = learningGoals;
    if (skills !== undefined) profileUpdates.skills = skills;
    if (themePreference !== undefined) profileUpdates.themePreference = themePreference;
    if (motionPreference !== undefined) profileUpdates.motionPreference = motionPreference;

    await db
      .update(userProfiles)
      .set(profileUpdates)
      .where(eq(userProfiles.userId, user.id));

    if (
      typeof body.preferredProvider === "string" &&
      validProviders.has(body.preferredProvider)
    ) {
      await db
        .update(authPreferences)
        .set({
          preferredProvider: body.preferredProvider,
          updatedAt: new Date(),
        })
        .where(eq(authPreferences.userId, user.id));
    }

    if (body.notifications && typeof body.notifications === "object") {
      const n = body.notifications as Record<string, unknown>;
      await db
        .update(notificationPreferences)
        .set({
          websiteUpdates: Boolean(n.websiteUpdates),
          newFeatures: Boolean(n.newFeatures),
          productReleases: Boolean(n.productReleases),
          events: Boolean(n.events),
          academyUpdates: Boolean(n.academyUpdates),
          communityAnnouncements: Boolean(n.communityAnnouncements),
          feedbackResponses: n.feedbackResponses === undefined ? true : Boolean(n.feedbackResponses),
          securityAlerts: true, // Always enforced on server
          updatedAt: new Date(),
        })
        .where(eq(notificationPreferences.userId, user.id));
    }

    const bundle = await getFullUserBundle(user.id);
    return NextResponse.json(bundle);
  } catch (error) {
    console.error("Failed to update profile:", error);
    return NextResponse.json(
      { error: "Unable to save profile changes right now." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const decoded = await verifyBearerToken(req.headers.get("authorization"));
    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.uid, decoded.uid))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ deleted: true });
    }

    await db.insert(auditLogs).values({
      actorId: null,
      action: "user_account_erasure",
      targetType: "user",
      targetId: existing.id,
      details: { reason: "user_requested_deletion" },
    });

    await db.delete(users).where(eq(users.id, existing.id));
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Failed to delete account:", error);
    return NextResponse.json(
      { error: "Unable to process account deletion right now." },
      { status: 500 }
    );
  }
}
