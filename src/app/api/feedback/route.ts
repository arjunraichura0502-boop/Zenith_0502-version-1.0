import { and, desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/index.ts";
import {
  feedbackResponses,
  feedbackSubmissions,
  issueHistory,
  issueRecords,
} from "@/db/schema.ts";
import { verifyBearerToken } from "@/lib/firebase-admin";
import { emitZenithEvent } from "@/lib/realtime-bus";
import { syncAuthenticatedUser } from "@/lib/server-users";
import {
  classifyFeedbackSentiment,
  type FeedbackCategory,
  type FeedbackSentiment,
} from "@/lib/zenith-logic";

const validCategories = new Set<FeedbackCategory>([
  "positive",
  "negative",
  "suggestion",
  "feature_request",
  "bug_report",
  "general",
]);

const validSentiments = new Set<FeedbackSentiment>([
  "positive",
  "negative",
  "neutral",
  "mixed",
]);

export async function GET(req: NextRequest) {
  try {
    const decoded = await verifyBearerToken(req.headers.get("authorization"));
    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await syncAuthenticatedUser(decoded, "google");
    const items = await db
      .select()
      .from(feedbackSubmissions)
      .where(eq(feedbackSubmissions.userId, user.id))
      .orderBy(desc(feedbackSubmissions.createdAt))
      .limit(25);

    const enriched = await Promise.all(
      items.map(async (item) => {
        // Strictly return ONLY public responses to regular users; internal notes stay hidden.
        const publicReplies = await db
          .select({
            id: feedbackResponses.id,
            content: feedbackResponses.content,
            createdAt: feedbackResponses.createdAt,
          })
          .from(feedbackResponses)
          .where(
            and(
              eq(feedbackResponses.feedbackId, item.id),
              eq(feedbackResponses.visibility, "public")
            )
          )
          .orderBy(desc(feedbackResponses.createdAt));

        return {
          ...item,
          responses: publicReplies,
        };
      })
    );

    return NextResponse.json({ items: enriched });
  } catch (error) {
    console.error("Failed to fetch user feedback:", error);
    return NextResponse.json(
      { error: "Unable to load feedback history right now." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const decoded = await verifyBearerToken(req.headers.get("authorization"));
    const user = decoded ? await syncAuthenticatedUser(decoded, "google") : null;

    const body = await req.json().catch(() => ({}));
    const rawCategory =
      typeof body.category === "string" && validCategories.has(body.category as FeedbackCategory)
        ? (body.category as FeedbackCategory)
        : "general";
    const rawSentiment =
      typeof body.sentiment === "string" && validSentiments.has(body.sentiment as FeedbackSentiment)
        ? (body.sentiment as FeedbackSentiment)
        : undefined;

    const title = typeof body.title === "string" ? body.title.trim().slice(0, 140) : "";
    const description =
      typeof body.description === "string" ? body.description.trim().slice(0, 2000) : "";
    const relatedFeature =
      typeof body.relatedFeature === "string"
        ? body.relatedFeature.trim().slice(0, 60) || "general"
        : "general";
    const rating =
      typeof body.rating === "number" && body.rating >= 1 && body.rating <= 5
        ? Math.round(body.rating)
        : null;

    if (!title || !description) {
      return NextResponse.json(
        { error: "Please provide both a title and description." },
        { status: 400 }
      );
    }

    const classified = classifyFeedbackSentiment({
      userSelectedSentiment: rawSentiment,
      category: rawCategory,
      rating,
    });

    const priority =
      rawCategory === "bug_report"
        ? "high"
        : classified.sentiment === "negative"
          ? "medium"
          : "low";

    const [created] = await db
      .insert(feedbackSubmissions)
      .values({
        userId: user?.id ?? null,
        sentiment: classified.sentiment,
        userSelectedSentiment: classified.userSelectedSentiment,
        category: rawCategory,
        title,
        description,
        relatedFeature,
        rating,
        priority,
      })
      .returning();

    if (rawCategory === "bug_report" || classified.sentiment === "negative") {
      const [issue] = await db
        .insert(issueRecords)
        .values({
          feedbackId: created.id,
          category: rawCategory === "bug_report" ? "user_bug" : "frontend",
          severity: rawCategory === "bug_report" ? "high" : "medium",
          status: "reported",
          title,
          message: description.slice(0, 500),
          errorCode: rawCategory === "bug_report" ? "USER_BUG_REPORT" : "USER_NEGATIVE_EXPERIENCE",
          affectedFeature: relatedFeature,
          route: "/",
        })
        .returning();

      await db.insert(issueHistory).values({
        issueId: issue.id,
        actorId: user?.id ?? null,
        previousStatus: "new",
        newStatus: "reported",
        note: "Automatically created from user feedback submission.",
      });
    }

    emitZenithEvent({
      type: "feedback_created",
      summary: `New ${classified.sentiment} feedback: ${title}`,
    });

    return NextResponse.json(
      {
        id: created.id,
        sentiment: created.sentiment,
        category: created.category,
        status: created.status,
        createdAt: created.createdAt,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to save feedback:", error);
    return NextResponse.json(
      { error: "Unable to submit feedback right now." },
      { status: 500 }
    );
  }
}
