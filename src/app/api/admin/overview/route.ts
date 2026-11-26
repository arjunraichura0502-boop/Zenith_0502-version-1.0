import { desc, eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/index.ts";
import {
  auditLogs,
  authEvents,
  authPreferences,
  feedbackResponses,
  feedbackSubmissions,
  issueRecords,
  notificationDeliveries,
  users,
} from "@/db/schema.ts";
import { requireStaffUser } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  try {
    const authResult = await requireStaffUser(req);
    if (!authResult.ok) return authResult.response;

    const [
      [userCounts],
      [feedbackCounts],
      [issueCounts],
      [authCounts],
      [deliveryCounts],
      providerRows,
      recentAudit,
      recentResponses,
      staffMembers,
      avgResolutionRow,
    ] = await Promise.all([
      db
        .select({
          totalUsers: sql<number>`count(*)::int`,
          verifiedUsers: sql<number>`count(*) filter (where ${users.emailVerified} = true)::int`,
        })
        .from(users),
      db
        .select({
          total: sql<number>`count(*)::int`,
          positive: sql<number>`count(*) filter (where ${feedbackSubmissions.sentiment} = 'positive')::int`,
          negative: sql<number>`count(*) filter (where ${feedbackSubmissions.sentiment} = 'negative')::int`,
          neutralOrMixed: sql<number>`count(*) filter (where ${feedbackSubmissions.sentiment} in ('neutral', 'mixed'))::int`,
          unresolved: sql<number>`count(*) filter (where ${feedbackSubmissions.status} not in ('resolved', 'closed'))::int`,
        })
        .from(feedbackSubmissions),
      db
        .select({
          total: sql<number>`count(*)::int`,
          openIssues: sql<number>`count(*) filter (where ${issueRecords.status} not in ('resolved', 'closed'))::int`,
          resolvedIssues: sql<number>`count(*) filter (where ${issueRecords.status} in ('resolved', 'closed'))::int`,
          criticalErrors: sql<number>`count(*) filter (where ${issueRecords.severity} = 'critical' and ${issueRecords.status} not in ('resolved', 'closed'))::int`,
        })
        .from(issueRecords),
      db
        .select({
          successfulSignIns: sql<number>`count(*) filter (where ${authEvents.outcome} = 'success')::int`,
          failedAttempts: sql<number>`count(*) filter (where ${authEvents.outcome} = 'failed')::int`,
        })
        .from(authEvents),
      db
        .select({
          sent: sql<number>`count(*) filter (where ${notificationDeliveries.status} = 'sent')::int`,
          skippedUnverified: sql<number>`count(*) filter (where ${notificationDeliveries.status} = 'skipped_unverified')::int`,
          skippedPreference: sql<number>`count(*) filter (where ${notificationDeliveries.status} = 'skipped_preference')::int`,
          failed: sql<number>`count(*) filter (where ${notificationDeliveries.status} = 'failed')::int`,
        })
        .from(notificationDeliveries),
      db
        .select({
          provider: authPreferences.lastProvider,
          count: sql<number>`count(*)::int`,
        })
        .from(authPreferences)
        .groupBy(authPreferences.lastProvider),
      db
        .select()
        .from(auditLogs)
        .orderBy(desc(auditLogs.createdAt))
        .limit(12),
      db
        .select()
        .from(feedbackResponses)
        .orderBy(desc(feedbackResponses.createdAt))
        .limit(8),
      db
        .select({
          id: users.id,
          email: users.email,
          role: users.role,
        })
        .from(users)
        .where(sql`${users.role} in ('owner', 'developer')`),
      db
        .select({
          avgHours: sql<number | null>`round(avg(extract(epoch from (${issueRecords.resolvedAt} - ${issueRecords.createdAt})) / 3600)::numeric, 1)::float`,
        })
        .from(issueRecords)
        .where(sql`${issueRecords.resolvedAt} is not null`),
    ]);

    return NextResponse.json({
      role: authResult.user.role,
      metrics: {
        totalUsers: userCounts?.totalUsers ?? 0,
        verifiedUsers: userCounts?.verifiedUsers ?? 0,
        successfulSignIns: authCounts?.successfulSignIns ?? 0,
        failedAttempts: authCounts?.failedAttempts ?? 0,
        feedbackTotal: feedbackCounts?.total ?? 0,
        positiveFeedback: feedbackCounts?.positive ?? 0,
        negativeFeedback: feedbackCounts?.negative ?? 0,
        neutralOrMixedFeedback: feedbackCounts?.neutralOrMixed ?? 0,
        unresolvedFeedback: feedbackCounts?.unresolved ?? 0,
        openIssues: issueCounts?.openIssues ?? 0,
        resolvedIssues: issueCounts?.resolvedIssues ?? 0,
        criticalErrors: issueCounts?.criticalErrors ?? 0,
        avgResolutionHours: avgResolutionRow?.[0]?.avgHours ?? null,
        deliveries: deliveryCounts ?? {
          sent: 0,
          skippedUnverified: 0,
          skippedPreference: 0,
          failed: 0,
        },
      },
      providerDistribution: providerRows,
      recentAudit,
      recentResponses,
      staffMembers,
    });
  } catch (error) {
    console.error("Failed to fetch admin overview:", error);
    return NextResponse.json(
      { error: "Unable to load operational metrics." },
      { status: 500 }
    );
  }
}
