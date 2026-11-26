import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/index.ts";
import { authEvents } from "@/db/schema.ts";
import { verifyBearerToken } from "@/lib/firebase-admin";
import { emitZenithEvent } from "@/lib/realtime-bus";
import { getFullUserBundle, syncAuthenticatedUser } from "@/lib/server-users";
import { AUTH_PROVIDERS, type AuthProviderId } from "@/lib/zenith-logic";

const validProviders = new Set<string>(AUTH_PROVIDERS.map((p) => p.id));

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawProvider = typeof body.provider === "string" ? body.provider : "google";
    const provider: AuthProviderId = validProviders.has(rawProvider)
      ? (rawProvider as AuthProviderId)
      : "google";

    const decoded = await verifyBearerToken(req.headers.get("authorization"));
    if (!decoded) {
      await db.insert(authEvents).values({ provider, outcome: "failed" });
      emitZenithEvent({
        type: "auth_event",
        summary: `Failed authentication check via ${provider}`,
      });
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await syncAuthenticatedUser(decoded, provider);
    await db.insert(authEvents).values({ provider, outcome: "success" });
    emitZenithEvent({
      type: "auth_event",
      summary: `Authenticated sign-in via ${provider}`,
    });

    const bundle = await getFullUserBundle(user.id);
    return NextResponse.json(bundle);
  } catch (error) {
    console.error("Failed to sync authenticated user:", error);
    return NextResponse.json(
      { error: "Unable to synchronize account details right now." },
      { status: 500 }
    );
  }
}
