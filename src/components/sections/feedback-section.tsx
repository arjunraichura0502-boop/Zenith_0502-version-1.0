"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Section } from "./section";
import { Reveal } from "./reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, MessageSquarePlus, Star } from "lucide-react";
import { useZenith } from "@/components/providers/zenith-provider";
import type { FeedbackCategory, FeedbackSentiment } from "@/lib/zenith-logic";

interface UserFeedbackItem {
  id: string;
  sentiment: string;
  category: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  responses: { id: string; content: string; createdAt: string }[];
}

const SENTIMENTS: { id: FeedbackSentiment; label: string }[] = [
  { id: "positive", label: "Positive" },
  { id: "negative", label: "Negative" },
  { id: "neutral", label: "Neutral" },
  { id: "mixed", label: "Mixed" },
];

const CATEGORIES: { id: FeedbackCategory; label: string }[] = [
  { id: "positive", label: "Positive Feedback" },
  { id: "negative", label: "Negative Feedback" },
  { id: "suggestion", label: "Suggestion" },
  { id: "feature_request", label: "Feature Request" },
  { id: "bug_report", label: "Bug Report" },
  { id: "general", label: "General Comment" },
];

const FEATURES = [
  "General Platform",
  "Hero & 3D Scene",
  "Profile & Authentication",
  "Academy",
  "Market",
  "Themes & Motion",
  "Notifications",
];

export function FeedbackSection() {
  const { firebaseUser, getIdToken } = useZenith();
  const [sentiment, setSentiment] = useState<FeedbackSentiment>("positive");
  const [category, setCategory] = useState<FeedbackCategory>("suggestion");
  const [relatedFeature, setRelatedFeature] = useState("General Platform");
  const [rating, setRating] = useState<number>(5);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [myFeedback, setMyFeedback] = useState<UserFeedbackItem[]>([]);

  const loadMyFeedback = useCallback(async () => {
    if (!firebaseUser) {
      setMyFeedback([]);
      return;
    }
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch("/api/feedback", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      setMyFeedback(Array.isArray(data.items) ? data.items : []);
    } catch {
      // Ignore
    }
  }, [firebaseUser, getIdToken]);

  useEffect(() => {
    void loadMyFeedback();
  }, [loadMyFeedback]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: { title?: string; description?: string } = {};
    if (!title.trim()) nextErrors.title = "Please enter a brief title.";
    if (!description.trim()) {
      nextErrors.description = "Please describe your experience or idea.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const token = await getIdToken();
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch("/api/feedback", {
        method: "POST",
        headers,
        body: JSON.stringify({
          sentiment,
          category,
          relatedFeature,
          rating,
          title,
          description,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setSubmitError(data.error ?? "Could not submit feedback right now.");
      } else {
        const data = await res.json();
        setSubmittedId(data.id);
        setTitle("");
        setDescription("");
        void loadMyFeedback();
      }
    } catch {
      setSubmitError("Network error while submitting feedback.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Section
      id="feedback"
      eyebrow="Feedback Intelligence"
      title="Help Shape ZENITH"
      description="Share praise, report friction, or propose a capability. Your selected sentiment is always preserved."
      className="bg-[var(--surface-band)]"
    >
      <Reveal>
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 sm:p-7 lg:col-span-5">
            <div className="space-y-4">
              <h3 className="font-display text-2xl font-semibold text-foreground">
                Built on Member Input
              </h3>
              <p className="text-base leading-[1.68] text-muted-foreground">
                Every entry is stored directly in PostgreSQL with your exact sentiment
                preserved. Bug and negative reports automatically create a trackable
                engineering issue so nothing disappears.
              </p>
              <div className="space-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
                <p>
                  <span className="font-semibold text-foreground">Sentiment Preserved:</span>{" "}
                  Your positive, negative, neutral, or mixed choice is never overridden.
                </p>
                <p>
                  <span className="font-semibold text-foreground">Public Replies Only:</span>{" "}
                  Signed-in members see official responses right alongside their entries.
                </p>
              </div>
            </div>

            {firebaseUser && myFeedback.length > 0 ? (
              <div className="mt-6 border-t border-border pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-readable">
                  Your Recent Submissions
                </p>
                <div className="mt-3 max-h-56 space-y-2.5 overflow-y-auto pr-1">
                  {myFeedback.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-border bg-background p-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span className="capitalize">
                          {item.sentiment} · {item.category.replace("_", " ")}
                        </span>
                        <span className="capitalize font-semibold text-gold-readable">
                          {item.status.replace("_", " ")}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-foreground">
                        {item.title}
                      </p>
                      {item.responses.length > 0 ? (
                        <div className="mt-2 space-y-1 border-t border-border pt-2">
                          {item.responses.map((reply) => (
                            <p key={reply.id} className="text-xs text-foreground">
                              <span className="font-semibold text-gold-readable">Reply: </span>
                              {reply.content}
                            </p>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="rounded-xl border border-border bg-card p-6 sm:p-7 lg:col-span-7">
            {submittedId ? (
              <div className="flex flex-col items-center gap-3 py-10 text-center">
                <CheckCircle2 className="size-10 text-gold" />
                <p className="mx-auto font-display text-2xl font-semibold text-foreground">
                  Feedback Recorded
                </p>
                <p className="mx-auto text-base text-muted-foreground">
                  Thank you. Reference ID:{" "}
                  <span className="font-mono text-xs text-foreground">{submittedId}</span>
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSubmittedId(null)}
                  className="mt-2"
                >
                  Submit Another Entry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="space-y-2">
                  <Label>Overall Experience Sentiment</Label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Sentiment">
                    {SENTIMENTS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={sentiment === item.id}
                        onClick={() => setSentiment(item.id)}
                        className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                          sentiment === item.id
                            ? "border-gold bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="feedback-category">Feedback Category</Label>
                    <select
                      id="feedback-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="feedback-feature">Related Area</Label>
                    <select
                      id="feedback-feature"
                      value={relatedFeature}
                      onChange={(e) => setRelatedFeature(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                    >
                      {FEATURES.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="feedback-title">Summary Title</Label>
                  <Input
                    id="feedback-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Short headline for your feedback"
                    aria-invalid={Boolean(errors.title)}
                  />
                  {errors.title ? (
                    <p className="text-xs text-destructive">{errors.title}</p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="feedback-description">Details</Label>
                  <Textarea
                    id="feedback-description"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Share what worked well, what felt unclear, or steps to reproduce an issue."
                    aria-invalid={Boolean(errors.description)}
                  />
                  {errors.description ? (
                    <p className="text-xs text-destructive">{errors.description}</p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      Rating (optional):
                    </span>
                    <div className="flex items-center gap-1" role="group" aria-label="Rating">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          aria-label={`Rate ${star} out of 5`}
                          className="p-1 text-gold transition-transform hover:scale-110"
                        >
                          <Star
                            className="size-4"
                            fill={star <= rating ? "currentColor" : "none"}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button type="submit" disabled={submitting}>
                    <MessageSquarePlus className="size-4" />
                    {submitting ? "Submitting..." : "Submit Feedback"}
                  </Button>
                </div>

                {submitError ? (
                  <p className="text-xs text-destructive">{submitError}</p>
                ) : null}
              </form>
            )}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
