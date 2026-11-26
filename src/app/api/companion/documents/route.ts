import { and, desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/index.ts";
import { companionDocuments } from "@/db/schema.ts";
import { parseCompanionDocumentText } from "@/lib/companion-logic";
import { verifyBearerToken } from "@/lib/firebase-admin";
import { emitZenithEvent } from "@/lib/realtime-bus";
import { syncAuthenticatedUser } from "@/lib/server-users";
import { sanitizeDiagnosticText } from "@/lib/zenith-logic";

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB cap per uploaded companion file
const ALLOWED_EXTENSIONS = new Set([
  "txt",
  "md",
  "csv",
  "json",
  "pdf",
  "doc",
  "docx",
  "png",
  "jpg",
  "jpeg",
  "webp",
]);

function isValidSessionId(value: unknown): value is string {
  return typeof value === "string" && /^[a-zA-Z0-9_-]{8,64}$/.test(value);
}

function getFileExtension(name: string): string {
  const parts = name.toLowerCase().split(".");
  return parts.length > 1 ? parts[parts.length - 1] ?? "" : "";
}

function decodeUploadedBuffer(buf: Buffer, ext: string, fileName: string): string {
  if (["txt", "md", "csv", "json"].includes(ext)) {
    return buf.toString("utf-8");
  }
  if (ext === "pdf") {
    // Extract readable ASCII text runs inside PDF text objects if present
    const latin = buf.toString("latin1");
    const runs = latin.match(/[A-Za-z0-9][A-Za-z0-9 ,.;:!?'"()\-_/]{6,}/g) ?? [];
    const filtered = runs
      .filter((r) => !/^(endobj|stream|endstream|xref|trailer|startxref|FlateDecode)$/i.test(r.trim()))
      .slice(0, 120)
      .join(" ");
    return filtered || `PDF document "${fileName}" uploaded and indexed by filename.`;
  }
  if (["png", "jpg", "jpeg", "webp"].includes(ext)) {
    return `Image asset "${fileName}" (${ext.toUpperCase()}) uploaded to companion library.`;
  }
  // Fallback printable extraction for docx/doc
  const utf = buf.toString("utf-8");
  const readable = utf.match(/[A-Za-z0-9][A-Za-z0-9 ,.;:!?'"()\-_/]{5,}/g) ?? [];
  return readable.slice(0, 100).join(" ") || `Document "${fileName}" uploaded.`;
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

    const q = (req.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();

    const rows = await db
      .select({
        id: companionDocuments.id,
        fileName: companionDocuments.fileName,
        mimeType: companionDocuments.mimeType,
        sizeBytes: companionDocuments.sizeBytes,
        summary: companionDocuments.summary,
        extractedText: companionDocuments.extractedText,
        tags: companionDocuments.tags,
        createdAt: companionDocuments.createdAt,
      })
      .from(companionDocuments)
      .where(eq(companionDocuments.sessionId, sessionId))
      .orderBy(desc(companionDocuments.createdAt))
      .limit(30);

    const filtered = q
      ? rows.filter((doc) => {
          const hay = `${doc.fileName} ${doc.summary} ${doc.extractedText} ${doc.tags.join(" ")}`.toLowerCase();
          return q
            .split(/\s+/)
            .filter(Boolean)
            .every((token) => hay.includes(token));
        })
      : rows;

    return NextResponse.json({
      items: filtered.map((d) => ({
        id: d.id,
        fileName: d.fileName,
        mimeType: d.mimeType,
        sizeBytes: d.sizeBytes,
        summary: d.summary,
        extractedPreview: d.extractedText.slice(0, 1200),
        tags: d.tags,
        createdAt: d.createdAt,
      })),
    });
  } catch (error) {
    console.error("Failed to fetch companion documents:", error);
    return NextResponse.json(
      { error: "Unable to load companion documents right now." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const decoded = await verifyBearerToken(req.headers.get("authorization"));
    const user = decoded ? await syncAuthenticatedUser(decoded, "google") : null;

    const contentType = req.headers.get("content-type") ?? "";
    let sessionId = "";
    let rawName = "";
    let rawMime = "text/plain";
    let sizeBytes = 0;
    let rawText = "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const sid = formData.get("sessionId");
      sessionId = typeof sid === "string" ? sid : "";
      const file = formData.get("file");

      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "Please attach a file to upload." },
          { status: 400 }
        );
      }
      if (file.size === 0 || file.size > MAX_BYTES) {
        return NextResponse.json(
          { error: "File size must be between 1 byte and 2 MB." },
          { status: 400 }
        );
      }

      rawName = file.name;
      rawMime = file.type || "application/octet-stream";
      sizeBytes = file.size;

      const ext = getFileExtension(rawName);
      if (ext && !ALLOWED_EXTENSIONS.has(ext)) {
        return NextResponse.json(
          {
            error:
              "Unsupported file format. Upload .txt, .md, .csv, .json, .pdf, .doc, .docx, .png, .jpg, or .webp.",
          },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      rawText = decodeUploadedBuffer(buffer, ext, rawName);
    } else {
      const body = await req.json().catch(() => ({}));
      sessionId = typeof body.sessionId === "string" ? body.sessionId : "";
      rawName = typeof body.fileName === "string" ? body.fileName : "note.txt";
      rawMime = typeof body.mimeType === "string" ? body.mimeType : "text/plain";
      rawText = typeof body.content === "string" ? body.content : "";
      sizeBytes = Buffer.byteLength(rawText, "utf8");

      if (!rawText.trim() || sizeBytes > MAX_BYTES) {
        return NextResponse.json(
          { error: "Please provide document content under 2 MB." },
          { status: 400 }
        );
      }
    }

    if (!isValidSessionId(sessionId)) {
      return NextResponse.json(
        { error: "Missing or invalid companion session identifier." },
        { status: 400 }
      );
    }

    const parsed = parseCompanionDocumentText({
      fileName: rawName,
      rawText,
      mimeType: rawMime,
    });

    const [created] = await db
      .insert(companionDocuments)
      .values({
        sessionId,
        userId: user?.id ?? null,
        fileName: parsed.fileName,
        mimeType: parsed.mimeType,
        sizeBytes,
        summary: parsed.summary,
        extractedText: parsed.extractedText,
        tags: parsed.tags,
      })
      .returning();

    emitZenithEvent({
      type: "companion_message",
      summary: `Uploaded companion document "${parsed.fileName}"`,
    });

    return NextResponse.json(
      {
        item: {
          id: created.id,
          fileName: created.fileName,
          mimeType: created.mimeType,
          sizeBytes: created.sizeBytes,
          summary: created.summary,
          extractedPreview: created.extractedText.slice(0, 1200),
          tags: created.tags,
          createdAt: created.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    const cleanErr = sanitizeDiagnosticText(
      error instanceof Error ? error.message : "Upload failed",
      240
    );
    console.error("Failed to upload companion document:", cleanErr);
    return NextResponse.json(
      { error: "Unable to upload document to the cloud right now." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const sessionId = req.nextUrl.searchParams.get("sessionId");
    const id = req.nextUrl.searchParams.get("id");

    if (!isValidSessionId(sessionId) || !id) {
      return NextResponse.json(
        { error: "Missing session or document identifier." },
        { status: 400 }
      );
    }

    const deleted = await db
      .delete(companionDocuments)
      .where(
        and(
          eq(companionDocuments.id, id),
          eq(companionDocuments.sessionId, sessionId)
        )
      )
      .returning({ id: companionDocuments.id });

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }

    return NextResponse.json({ deleted: true, id: deleted[0].id });
  } catch (error) {
    console.error("Failed to delete companion document:", error);
    return NextResponse.json(
      { error: "Unable to remove document right now." },
      { status: 500 }
    );
  }
}
