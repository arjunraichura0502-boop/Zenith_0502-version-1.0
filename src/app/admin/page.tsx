"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bell,
  CheckCircle2,
  Lock,
  MessageSquare,
  RefreshCw,
  Send,
  Shield,
} from "lucide-react";
import { useZenith } from "@/components/providers/zenith-provider";
import { isStaffRole } from "@/lib/zenith-logic";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface OverviewResponse {
  role: string;
  metrics: {
    totalUsers: number;
    verifiedUsers: number;
    successfulSignIns: number;
    failedAttempts: number;
    feedbackTotal: number;
    positiveFeedback: number;
    negativeFeedback: number;
    neutralOrMixedFeedback: number;
    unresolvedFeedback: number;
    openIssues: number;
    resolvedIssues: number;
    criticalErrors: number;
    avgResolutionHours: number | null;
    deliveries: {
      sent: number;
      skippedUnverified: number;
      skippedPreference: number;
      failed: number;
    };
  };
  providerDistribution: { provider: string; count: number }[];
  recentAudit: {
    id: string;
    action: string;
    targetType: string;
    targetId: string;
    createdAt: string;
  }[];
  staffMembers: { id: string; email: string; role: string }[];
}

interface AdminFeedbackItem {
  id: string;
  sentiment: string;
  userSelectedSentiment: string;
  category: string;
  title: string;
  description: string;
  relatedFeature: string;
  rating: number | null;
  status: string;
  priority: string;
  createdAt: string;
  responses: {
    id: string;
    content: string;
    visibility: string;
    createdAt: string;
  }[];
}

interface AdminIssueItem {
  id: string;
  category: string;
  severity: string;
  status: string;
  title: string;
  message: string;
  errorCode: string;
  affectedFeature: string;
  route: string;
  createdAt: string;
  history: {
    id: string;
    previousStatus: string;
    newStatus: string;
    note: string;
    createdAt: string;
  }[];
}

interface AdminAnnouncementItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  status: string;
  targetPreferenceKey: string;
  publishedAt: string;
  deliverySummary: {
    sent: number;
    skippedUnverified: number;
    skippedPreference: number;
    failed: number;
  };
}

export default function AdminDashboardPage() {
  const { firebaseUser, authReady, role, getIdToken, signInWithProvider } =
    useZenith();

  const [activeTab, setActiveTab] = useState<
    "overview" | "feedback" | "issues" | "announcements"
  >("overview");
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [feedbackList, setFeedbackList] = useState<AdminFeedbackItem[]>([]);
  const [issueList, setIssueList] = useState<AdminIssueItem[]>([]);
  const [announcementList, setAnnouncementList] = useState<AdminAnnouncementItem[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [liveStatus, setLiveStatus] = useState<"connecting" | "live" | "offline">(
    "connecting"
  );
  const [liveEvents, setLiveEvents] = useState<
    { type: string; summary: string; timestamp: string }[]
  >([]);

  const [feedbackFilter, setFeedbackFilter] = useState({
    sentiment: "all",
    status: "all",
    q: "",
  });
  const [issueFilter, setIssueFilter] = useState({
    severity: "all",
    status: "all",
    q: "",
  });

  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [replyVisibility, setReplyVisibility] = useState<"public" | "internal">(
    "public"
  );
  const [replyStatus, setReplyStatus] = useState("under_review");

  const [issueNoteMap, setIssueNoteMap] = useState<Record<string, string>>({});

  const [annForm, setAnnForm] = useState({
    title: "",
    summary: "",
    body: "",
    category: "release",
    status: "published",
    targetPreferenceKey: "websiteUpdates",
  });
  const [annMessage, setAnnMessage] = useState<string | null>(null);

  const authorized = Boolean(firebaseUser && isStaffRole(role));

  const fetchAllData = useCallback(async () => {
    if (!authorized) return;
    setLoading(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      const headers = { Authorization: `Bearer ${token}` };

      const fbParams = new URLSearchParams(feedbackFilter);
      const isParams = new URLSearchParams(issueFilter);

      const [ovRes, fbRes, isRes, anRes] = await Promise.all([
        fetch("/api/admin/overview", { headers }),
        fetch(`/api/admin/feedback?${fbParams.toString()}`, { headers }),
        fetch(`/api/admin/issues?${isParams.toString()}`, { headers }),
        fetch("/api/admin/announcements", { headers }),
      ]);

      if (ovRes.ok) setOverview(await ovRes.json());
      if (fbRes.ok) {
        const data = await fbRes.json();
        setFeedbackList(data.items ?? []);
      }
      if (isRes.ok) {
        const data = await isRes.json();
        setIssueList(data.items ?? []);
      }
      if (anRes.ok) {
        const data = await anRes.json();
        setAnnouncementList(data.items ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [authorized, feedbackFilter, getIdToken, issueFilter]);

  useEffect(() => {
    void fetchAllData();
  }, [fetchAllData]);

  // Real-time Server-Sent Events stream with Authorization Bearer header
  useEffect(() => {
    if (!authorized) return;
    const controller = new AbortController();

    async function connectStream() {
      try {
        const token = await getIdToken();
        if (!token) return;
        const response = await fetch("/api/admin/stream", {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        if (!response.ok || !response.body) {
          setLiveStatus("offline");
          return;
        }
        setLiveStatus("live");
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n\n");
          buffer = lines.pop() ?? "";
          for (const chunk of lines) {
            const dataLine = chunk
              .split("\n")
              .find((l) => l.startsWith("data: "));
            if (!dataLine) continue;
            try {
              const parsed = JSON.parse(dataLine.slice(6));
              if (parsed.type !== "connected") {
                setLiveEvents((prev) => [parsed, ...prev].slice(0, 12));
                void fetchAllData();
              }
            } catch {
              // Ignore malformed SSE chunk
            }
          }
        }
      } catch {
        if (!controller.signal.aborted) setLiveStatus("offline");
      }
    }

    void connectStream();
    return () => controller.abort();
  }, [authorized, fetchAllData, getIdToken]);

  async function handleSubmitReply(e: FormEvent) {
    e.preventDefault();
    if (!replyTargetId || !replyContent.trim()) return;
    const token = await getIdToken();
    if (!token) return;

    const res = await fetch("/api/admin/feedback", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        id: replyTargetId,
        status: replyStatus,
        responseContent: replyContent,
        visibility: replyVisibility,
      }),
    });

    if (res.ok) {
      setReplyTargetId(null);
      setReplyContent("");
      await fetchAllData();
    }
  }

  async function handleUpdateIssueStatus(id: string, nextStatus: string) {
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch("/api/admin/issues", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        id,
        status: nextStatus,
        note: issueNoteMap[id] ?? "",
      }),
    });
    if (res.ok) {
      setIssueNoteMap((prev) => ({ ...prev, [id]: "" }));
      await fetchAllData();
    }
  }

  async function handlePublishAnnouncement(e: FormEvent) {
    e.preventDefault();
    setAnnMessage(null);
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch("/api/admin/announcements", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(annForm),
    });
    if (res.ok) {
      const data = await res.json();
      setAnnForm({
        title: "",
        summary: "",
        body: "",
        category: "release",
        status: "published",
        targetPreferenceKey: "websiteUpdates",
      });
      setAnnMessage(
        `Saved announcement. Verified deliveries sent: ${data.deliveryStats?.sent ?? 0}, skipped unverified: ${data.deliveryStats?.skippedUnverified ?? 0}, skipped opt-out: ${data.deliveryStats?.skippedPreference ?? 0}.`
      );
      await fetchAllData();
    } else {
      const err = await res.json().catch(() => ({}));
      setAnnMessage(err.error ?? "Unable to publish announcement.");
    }
  }

  if (!authReady) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background p-6">
        <p className="text-sm text-muted-foreground">Verifying session permissions...</p>
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl border border-border bg-secondary text-gold">
            <Lock className="size-5" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-semibold text-foreground">
            Restricted Operations Area
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {firebaseUser
              ? "Your current account does not have Owner or Developer clearance."
              : "Sign in with an authorized Owner or Developer account to open ZENITH operations."}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            {!firebaseUser ? (
              <Button onClick={() => void signInWithProvider("google")}>
                Sign in with Google
              </Button>
            ) : null}
            <Button variant="outline" asChild>
              <Link href="/">
                <ArrowLeft className="size-4" />
                Return to ZENITH Home
              </Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  const m = overview?.metrics;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6">
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <Link
              href="/"
              className="flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
              ZENITH
            </Link>
            <span aria-hidden="true" className="text-border">
              /
            </span>
            <div className="flex items-center gap-2">
              <Image
                src="/assets/aistudio/Zenith-logo1_5972ae20.png"
                alt="ZENITH Crest"
                width={24}
                height={24}
                className="size-6 rounded bg-white object-contain p-0.5"
                referrerPolicy="no-referrer"
              />
              <span className="font-display text-lg font-semibold">
                Operations Console
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="text-xs text-muted-foreground">
              {liveStatus === "live"
                ? "Realtime Stream Connected"
                : liveStatus === "connecting"
                  ? "Connecting..."
                  : "Manual Sync"}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void fetchAllData()}
              disabled={loading}
            >
              <RefreshCw className="size-3.5" />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        <div className="flex flex-wrap gap-2 border-b border-border pb-4" role="tablist">
          {[
            { id: "overview" as const, label: "Overview", icon: Activity },
            { id: "feedback" as const, label: "Feedback Queue", icon: MessageSquare },
            { id: "issues" as const, label: "Issues & Errors", icon: AlertTriangle },
            { id: "announcements" as const, label: "Announcements", icon: Bell },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="size-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === "overview" && m ? (
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Total Users", value: m.totalUsers, sub: `${m.verifiedUsers} verified email` },
                {
                  label: "Authentication Events",
                  value: m.successfulSignIns,
                  sub: `${m.failedAttempts} failed checks`,
                },
                {
                  label: "Feedback Submissions",
                  value: m.feedbackTotal,
                  sub: `${m.positiveFeedback} positive · ${m.negativeFeedback} negative`,
                },
                {
                  label: "Open Issues",
                  value: m.openIssues,
                  sub: `${m.criticalErrors} critical · ${m.resolvedIssues} resolved`,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-border bg-card p-5"
                >
                  <p className="text-xs font-medium text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-foreground">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{stat.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="font-display text-xl font-semibold">
                  Auth Provider Distribution
                </h2>
                <div className="mt-4 space-y-2.5">
                  {overview?.providerDistribution.length ? (
                    overview.providerDistribution.map((row) => (
                      <div
                        key={row.provider}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="capitalize text-muted-foreground">
                          {row.provider}
                        </span>
                        <span className="font-mono font-medium tabular-nums text-foreground">
                          {row.count}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No provider records recorded yet.
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="font-display text-xl font-semibold">
                  Notification Delivery Health
                </h2>
                <div className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Verified Sent</span>
                    <span className="font-mono tabular-nums">{m.deliveries.sent}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Skipped Unverified</span>
                    <span className="font-mono tabular-nums">
                      {m.deliveries.skippedUnverified}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Skipped Opt-Out</span>
                    <span className="font-mono tabular-nums">
                      {m.deliveries.skippedPreference}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Avg Issue Resolution (hrs)</span>
                    <span className="font-mono tabular-nums">
                      {m.avgResolutionHours ?? "—"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="font-display text-xl font-semibold">
                  Live Activity & Audit Trail
                </h2>
                <div className="mt-4 space-y-2.5 text-xs">
                  {liveEvents.map((ev, idx) => (
                    <div
                      key={`${ev.timestamp}-${idx}`}
                      className="rounded-md border border-border bg-secondary/50 p-2"
                    >
                      <p className="font-medium text-foreground">{ev.summary}</p>
                      <p className="text-muted-foreground tabular-nums">
                        {new Date(ev.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  ))}
                  {overview?.recentAudit.slice(0, 5).map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between border-b border-border pb-1.5 last:border-0"
                    >
                      <span className="text-muted-foreground">
                        {log.action.replace(/_/g, " ")}
                      </span>
                      <span className="font-mono tabular-nums text-muted-foreground">
                        {new Date(log.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === "feedback" ? (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-3">
              <Input
                placeholder="Search feedback title or text..."
                value={feedbackFilter.q}
                onChange={(e) =>
                  setFeedbackFilter((prev) => ({ ...prev, q: e.target.value }))
                }
                className="max-w-xs"
              />
              <select
                value={feedbackFilter.sentiment}
                onChange={(e) =>
                  setFeedbackFilter((prev) => ({ ...prev, sentiment: e.target.value }))
                }
                aria-label="Filter by sentiment"
                className="h-10 rounded-md border border-input bg-card px-3 text-sm"
              >
                <option value="all">All Sentiments</option>
                <option value="positive">Positive</option>
                <option value="negative">Negative</option>
                <option value="neutral">Neutral</option>
                <option value="mixed">Mixed</option>
              </select>
              <select
                value={feedbackFilter.status}
                onChange={(e) =>
                  setFeedbackFilter((prev) => ({ ...prev, status: e.target.value }))
                }
                aria-label="Filter by status"
                className="h-10 rounded-md border border-input bg-card px-3 text-sm"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="under_review">Under Review</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            {feedbackList.length === 0 ? (
              <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
                No feedback entries match the current filters.
              </div>
            ) : (
              <div className="space-y-4">
                {feedbackList.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-border bg-card p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="capitalize">
                        {item.sentiment} · {item.category.replace("_", " ")} ·{" "}
                        {item.relatedFeature}
                      </span>
                      <span className="font-mono tabular-nums">
                        {item.status.replace("_", " ")} ·{" "}
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      {item.description}
                    </p>

                    {item.responses.length > 0 ? (
                      <div className="mt-4 space-y-2 border-t border-border pt-3">
                        {item.responses.map((r) => (
                          <div key={r.id} className="text-xs">
                            <span className="font-semibold text-gold">
                              [{r.visibility === "internal" ? "Internal Note" : "Public Reply"}]{" "}
                            </span>
                            <span className="text-foreground">{r.content}</span>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setReplyTargetId(item.id);
                          setReplyStatus(item.status);
                        }}
                      >
                        Respond / Update Status
                      </Button>
                    </div>

                    {replyTargetId === item.id ? (
                      <form
                        onSubmit={handleSubmitReply}
                        className="mt-4 space-y-3 border-t border-border pt-4"
                      >
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <Label htmlFor={`status-${item.id}`}>Status</Label>
                            <select
                              id={`status-${item.id}`}
                              value={replyStatus}
                              onChange={(e) => setReplyStatus(e.target.value)}
                              className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-3 text-xs"
                            >
                              <option value="new">New</option>
                              <option value="under_review">Under Review</option>
                              <option value="in_progress">In Progress</option>
                              <option value="resolved">Resolved</option>
                              <option value="closed">Closed</option>
                            </select>
                          </div>
                          <div>
                            <Label htmlFor={`vis-${item.id}`}>Visibility</Label>
                            <select
                              id={`vis-${item.id}`}
                              value={replyVisibility}
                              onChange={(e) =>
                                setReplyVisibility(
                                  e.target.value as "public" | "internal"
                                )
                              }
                              className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-3 text-xs"
                            >
                              <option value="public">Public Reply (Visible to User)</option>
                              <option value="internal">Internal Staff Note (Private)</option>
                            </select>
                          </div>
                        </div>
                        <Textarea
                          rows={2}
                          value={replyContent}
                          onChange={(e) => setReplyContent(e.target.value)}
                          placeholder="Write your developer response or internal triage note..."
                        />
                        <div className="flex gap-2">
                          <Button type="submit" size="sm">
                            Save Response
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setReplyTargetId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </form>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {activeTab === "issues" ? (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-3">
              <Input
                placeholder="Search issue code, title, or error..."
                value={issueFilter.q}
                onChange={(e) =>
                  setIssueFilter((prev) => ({ ...prev, q: e.target.value }))
                }
                className="max-w-xs"
              />
              <select
                value={issueFilter.severity}
                onChange={(e) =>
                  setIssueFilter((prev) => ({ ...prev, severity: e.target.value }))
                }
                aria-label="Filter by severity"
                className="h-10 rounded-md border border-input bg-card px-3 text-sm"
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <select
                value={issueFilter.status}
                onChange={(e) =>
                  setIssueFilter((prev) => ({ ...prev, status: e.target.value }))
                }
                aria-label="Filter by issue status"
                className="h-10 rounded-md border border-input bg-card px-3 text-sm"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="reported">Reported</option>
                <option value="under_review">Under Review</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            {issueList.length === 0 ? (
              <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
                No tracked issues or error records match these filters.
              </div>
            ) : (
              <div className="space-y-4">
                {issueList.map((issue) => (
                  <div
                    key={issue.id}
                    className="rounded-xl border border-border bg-card p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="font-mono">
                        {issue.severity.toUpperCase()} · {issue.errorCode} ·{" "}
                        {issue.affectedFeature}
                      </span>
                      <span className="capitalize text-gold">
                        {issue.status.replace("_", " ")}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-semibold">
                      {issue.title}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">{issue.message}</p>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Input
                        placeholder="Investigation or fix note..."
                        value={issueNoteMap[issue.id] ?? ""}
                        onChange={(e) =>
                          setIssueNoteMap((prev) => ({
                            ...prev,
                            [issue.id]: e.target.value,
                          }))
                        }
                        className="max-w-sm"
                      />
                      {["under_review", "in_progress", "resolved", "reopened"].map(
                        (st) => (
                          <Button
                            key={st}
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void handleUpdateIssueStatus(issue.id, st)}
                          >
                            Mark {st.replace("_", " ")}
                          </Button>
                        )
                      )}
                    </div>

                    {issue.history.length > 0 ? (
                      <div className="mt-4 space-y-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
                        {issue.history.map((h) => (
                          <div key={h.id} className="flex justify-between gap-4">
                            <span>
                              {h.previousStatus} &rarr; {h.newStatus}: {h.note}
                            </span>
                            <span className="font-mono tabular-nums shrink-0">
                              {new Date(h.createdAt).toLocaleTimeString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {activeTab === "announcements" ? (
          <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
            <form
              onSubmit={handlePublishAnnouncement}
              className="space-y-4 rounded-xl border border-border bg-card p-6"
            >
              <h2 className="font-display text-2xl font-semibold">
                Publish Platform Announcement
              </h2>
              <p className="text-xs text-muted-foreground">
                Verified email and opt-in preference checks are enforced automatically
                on the server before recording deliveries.
              </p>
              <div className="space-y-1.5">
                <Label htmlFor="ann-title">Announcement Title</Label>
                <Input
                  id="ann-title"
                  value={annForm.title}
                  onChange={(e) =>
                    setAnnForm((p) => ({ ...p, title: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ann-cat">Category</Label>
                  <select
                    id="ann-cat"
                    value={annForm.category}
                    onChange={(e) =>
                      setAnnForm((p) => ({ ...p, category: e.target.value }))
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-xs"
                  >
                    <option value="release">Release</option>
                    <option value="feature">New Feature</option>
                    <option value="academy">Academy</option>
                    <option value="event">Event</option>
                    <option value="community">Community</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ann-pref">Target Preference</Label>
                  <select
                    id="ann-pref"
                    value={annForm.targetPreferenceKey}
                    onChange={(e) =>
                      setAnnForm((p) => ({
                        ...p,
                        targetPreferenceKey: e.target.value,
                      }))
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-xs"
                  >
                    <option value="websiteUpdates">Website Updates</option>
                    <option value="newFeatures">New Features</option>
                    <option value="productReleases">Product Releases</option>
                    <option value="academyUpdates">Academy Updates</option>
                    <option value="events">Events</option>
                    <option value="communityAnnouncements">Community</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ann-status">Status</Label>
                  <select
                    id="ann-status"
                    value={annForm.status}
                    onChange={(e) =>
                      setAnnForm((p) => ({ ...p, status: e.target.value }))
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-xs"
                  >
                    <option value="published">Publish Now</option>
                    <option value="scheduled">Schedule</option>
                    <option value="draft">Save Draft</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ann-summary">Summary</Label>
                <Input
                  id="ann-summary"
                  value={annForm.summary}
                  onChange={(e) =>
                    setAnnForm((p) => ({ ...p, summary: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ann-body">Body</Label>
                <Textarea
                  id="ann-body"
                  rows={4}
                  value={annForm.body}
                  onChange={(e) =>
                    setAnnForm((p) => ({ ...p, body: e.target.value }))
                  }
                  required
                />
              </div>
              <Button type="submit">
                <Send className="size-4" />
                Save & Dispatch
              </Button>
              {annMessage ? (
                <p className="flex items-center gap-2 text-xs text-foreground">
                  <CheckCircle2 className="size-4 text-gold" />
                  {annMessage}
                </p>
              ) : null}
            </form>

            <div className="space-y-4">
              {announcementList.map((ann) => (
                <div
                  key={ann.id}
                  className="rounded-xl border border-border bg-card p-5"
                >
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="capitalize">
                      {ann.category} · {ann.status}
                    </span>
                    <span className="font-mono tabular-nums">
                      {new Date(ann.publishedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-xl font-semibold">
                    {ann.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">{ann.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-4 border-t border-border pt-2.5 font-mono text-xs tabular-nums text-muted-foreground">
                    <span>Sent: {ann.deliverySummary.sent}</span>
                    <span>Unverified skipped: {ann.deliverySummary.skippedUnverified}</span>
                    <span>Opt-out skipped: {ann.deliverySummary.skippedPreference}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
