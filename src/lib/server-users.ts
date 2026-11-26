import { eq } from "drizzle-orm";
import type { DecodedIdToken } from "firebase-admin/auth";
import { db } from "@/db/index.ts";
import {
  authPreferences,
  notificationPreferences,
  userProfiles,
  users,
} from "@/db/schema.ts";
import { resolveInitialRole, type AuthProviderId } from "@/lib/zenith-logic";

export async function syncAuthenticatedUser(
  decoded: DecodedIdToken,
  provider: AuthProviderId = "google"
) {
  const email = decoded.email ?? "";
  const emailVerified = Boolean(decoded.email_verified);
  const initialRole = resolveInitialRole(
    emailVerified ? email : "",
    process.env.ZENITH_ADMIN_EMAILS
  );

  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.uid, decoded.uid))
    .limit(1);

  let userRecord = existing;

  if (!userRecord) {
    const [inserted] = await db
      .insert(users)
      .values({
        uid: decoded.uid,
        email,
        emailVerified,
        role: initialRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          emailVerified,
          updatedAt: new Date(),
        },
      })
      .returning();
    userRecord = inserted;
  } else {
    const nextRole =
      userRecord.role === "user" && initialRole === "owner"
        ? "owner"
        : userRecord.role;
    const [updated] = await db
      .update(users)
      .set({
        email,
        emailVerified,
        role: nextRole,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userRecord.id))
      .returning();
    userRecord = updated;
  }

  await db
    .insert(userProfiles)
    .values({
      userId: userRecord.id,
      displayName: decoded.name ?? (email ? email.split("@")[0] : "ZENITH Member"),
      avatarUrl: decoded.picture ?? "",
    })
    .onConflictDoNothing({ target: userProfiles.userId });

  const [existingAuthPref] = await db
    .select()
    .from(authPreferences)
    .where(eq(authPreferences.userId, userRecord.id))
    .limit(1);

  if (!existingAuthPref) {
    await db
      .insert(authPreferences)
      .values({
        userId: userRecord.id,
        lastProvider: provider,
        preferredProvider: provider,
        linkedProviders: [provider],
        lastSignInAt: new Date(),
      })
      .onConflictDoNothing({ target: authPreferences.userId });
  } else {
    const linked = Array.from(
      new Set([...(existingAuthPref.linkedProviders ?? []), provider])
    );
    await db
      .update(authPreferences)
      .set({
        lastProvider: provider,
        linkedProviders: linked,
        lastSignInAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(authPreferences.userId, userRecord.id));
  }

  await db
    .insert(notificationPreferences)
    .values({
      userId: userRecord.id,
    })
    .onConflictDoNothing({ target: notificationPreferences.userId });

  return userRecord;
}

export async function getFullUserBundle(userId: string) {
  const [[user], [profile], [authPref], [notifPref]] = await Promise.all([
    db.select().from(users).where(eq(users.id, userId)).limit(1),
    db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1),
    db.select().from(authPreferences).where(eq(authPreferences.userId, userId)).limit(1),
    db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, userId))
      .limit(1),
  ]);

  if (!user) return null;

  return {
    user: {
      id: user.id,
      email: user.email,
      emailVerified: user.emailVerified,
      role: user.role,
      createdAt: user.createdAt,
    },
    profile: profile ?? null,
    authPreference: authPref ?? null,
    notificationPreference: notifPref ?? null,
  };
}
