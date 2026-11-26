import { asc, desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/index.ts";
import { announcements, companionDocuments, companionMessages, issueRecords } from "@/db/schema.ts";
import {
  buildCompanionReply,
  checkCompanionSafety,
  getCompanionById,
  normalizeCompanionId,
  type CompanionMatchItem,
} from "@/lib/companion-logic";
import { verifyBearerToken } from "@/lib/firebase-admin";
import { emitZenithEvent } from "@/lib/realtime-bus";
import { syncAuthenticatedUser } from "@/lib/server-users";
import { sanitizeDiagnosticText } from "@/lib/zenith-logic";

const rateWindowMap = new Map<string, number[]>();

function isValidSessionId(value: unknown): value is string {
  return typeof value === "string" && /^[a-zA-Z0-9_-]{8,64}$/.test(value);
}

function checkRateLimit(sessionId: string): boolean {
  const now = Date.now();
  const recent = (rateWindowMap.get(sessionId) ?? []).filter((ts) => now - ts < 20_000);
  if (recent.length >= 10) {
    rateWindowMap.set(sessionId, recent);
    return false;
  }
  recent.push(now);
  rateWindowMap.set(sessionId, recent);
  return true;
}

export async function GET(req: NextRequest) {
  try {
    const sessionId = req.nextUrl.searchParams.get("sessionId");
    if (!isValidSessionId(sessionId)) {
      return NextResponse.json(
        { error: "Missing or invalid companion session identifier." },
        { status: 400 }
      );
    }

    const items = await db
      .select()
      .from(companionMessages)
      .where(eq(companionMessages.sessionId, sessionId))
      .orderBy(asc(companionMessages.createdAt))
      .limit(40);

    return NextResponse.json({
      items,
      cloudSynced: true,
    });
  } catch (error) {
    console.error("Failed to fetch companion messages:", error);
    return NextResponse.json(
      {
        code: "CLOUD_READ_ERROR",
        error: "Unable to load your cloud companion messages right now.",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const startedAt = Date.now();
  try {
    const decoded = await verifyBearerToken(req.headers.get("authorization"));
    const user = decoded ? await syncAuthenticatedUser(decoded, "google") : null;

    const body = await req.json().catch(() => ({}));
    const sessionId = body.sessionId;
    if (!isValidSessionId(sessionId)) {
      return NextResponse.json(
        { error: "Invalid companion session identifier." },
        { status: 400 }
      );
    }

    const characterId = normalizeCompanionId(body.characterId);
    const character = getCompanionById(characterId);
    const rawMessage =
      typeof body.message === "string" ? body.message.trim().slice(0, 500) : "";

    if (!rawMessage) {
      return NextResponse.json(
        { error: "Please enter a message before sending." },
        { status: 400 }
      );
    }

    if (!checkRateLimit(sessionId)) {
      return NextResponse.json(
        {
          code: "COMPANION_BUSY",
          reply: `${character.name} is busy catching up with a burst of messages right now — give me a few seconds and try again!`,
        },
        { status: 429 }
      );
    }

    const safety = checkCompanionSafety(rawMessage);
    if (!safety.safe) {
      return NextResponse.json(
        {
          safe: false,
          blockedCategory: safety.category,
          reply: safety.refusalMessage,
        },
        { status: 400 }
      );
    }

    const clientHour =
      typeof body.clientHour === "number" && body.clientHour >= 0 && body.clientHour <= 23
        ? body.clientHour
        : new Date().getHours();
    const userName =
      typeof body.userName === "string"
        ? sanitizeDiagnosticText(body.userName, 40)
        : undefined;
    const funnyIndex =
      typeof body.funnyIndex === "number" ? Math.round(body.funnyIndex) : undefined;

    const [publishedAnnouncements, uploadedDocs] = await Promise.all([
      db
        .select({
          id: announcements.id,
          title: announcements.title,
          summary: announcements.summary,
          category: announcements.category,
        })
        .from(announcements)
        .where(eq(announcements.status, "published"))
        .orderBy(desc(announcements.publishedAt))
        .limit(8)
        .catch(() => []),
      db
        .select({
          id: companionDocuments.id,
          fileName: companionDocuments.fileName,
          mimeType: companionDocuments.mimeType,
          summary: companionDocuments.summary,
          tags: companionDocuments.tags,
        })
        .from(companionDocuments)
        .where(eq(companionDocuments.sessionId, sessionId))
        .orderBy(desc(companionDocuments.createdAt))
        .limit(12)
        .catch(() => []),
    ]);

    const dynamicItems: CompanionMatchItem[] = [
      ...uploadedDocs.map((doc) => ({
        id: `doc-${doc.id}`,
        docId: doc.id,
        title: doc.fileName,
        category: `Uploaded File · ${doc.tags.slice(0, 3).join(", ") || doc.mimeType}`,
        summary: doc.summary,
        href: `#companion-doc-${doc.id}`,
        actionType: "document" as const,
      })),
      ...publishedAnnouncements.map((item) => ({
        id: `ann-${item.id}`,
        title: item.title,
        category: `Announcement · ${item.category}`,
        summary: item.summary,
        href: "#home",
        actionType: "modal_updates" as const,
      })),
    ];

    const generated = buildCompanionReply({
      message: rawMessage,
      characterId,
      hour: clientHour,
      userName,
      extraItems: dynamicItems,
      funnyIndex,
    });

    const sanitizedUserContent = sanitizeDiagnosticText(rawMessage, 500);
    const latencyMs = Math.max(1, Date.now() - startedAt);

    const [userMessage] = await db
      .insert(companionMessages)
      .values({
        sessionId,
        userId: user?.id ?? null,
        characterId,
        sender: "user",
        intent: generated.intent,
        content: sanitizedUserContent,
        matchedItems: [],
        transferStatus: "delivered",
        latencyMs,
      })
      .returning();

    const [assistantMessage] = await db
      .insert(companionMessages)
      .values({
        sessionId,
        userId: user?.id ?? null,
        characterId,
        sender: "character",
        intent: generated.intent,
        content: generated.reply,
        matchedItems: generated.matches,
        transferStatus: latencyMs > 1200 ? "delayed" : "delivered",
        latencyMs,
      })
      .returning();

    emitZenithEvent({
      type: "companion_message",
      summary: `${character.name} handled ${generated.intent} cloud message`,
    });

    return NextResponse.json(
      {
        ok: true,
        cloudTransferred: true,
        latencyMs,
        userMessage,
        assistantMessage,
      },
      { status: 201 }
    );
  } catch (error) {
    const cleanErr = sanitizeDiagnosticText(
      error instanceof Error ? error.message : "Unknown companion cloud error",
      300
    );
    console.error("Companion cloud transfer error:", cleanErr);

    void db
      .insert(issueRecords)
      .values({
        category: "backend",
        severity: "medium",
        status: "reported",
        title: "Companion cloud transfer interruption",
        message: cleanErr,
        errorCode: "COMPANION_CLOUD_ERR",
        affectedFeature: "companion-messaging",
        route: "/api/companion/messages",
      })
      .catch(() => {});

    return NextResponse.json(
      {
        code: "CLOUD_TRANSFER_ERROR",
        reply:
          "Something went wrong reaching the cloud service right now. Please wait a moment and try sending your message again.",
      },
      { status: 503 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const sessionId = req.nextUrl.searchParams.get("sessionId");
    if (!isValidSessionId(sessionId)) {
      return NextResponse.json(
        { error: "Missing or invalid companion session identifier." },
        { status: 400 }
      );
    }

    await db
      .delete(companionMessages)
      .where(eq(companionMessages.sessionId, sessionId));

    return NextResponse.json({ cleared: true });
  } catch (error) {
    console.error("Failed to clear companion messages:", error);
    return NextResponse.json(
      { error: "Unable to clear companion cloud messages right now." },
      { status: 500 }
    );
  }
}
