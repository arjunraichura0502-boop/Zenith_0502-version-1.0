export type AuthProviderId =
  | "google"
  | "github"
  | "apple"
  | "x"
  | "linkedin"
  | "email"
  | "mobile";

export type UserRole = "user" | "developer" | "owner";

export type ZenithTheme = "ivory" | "slate" | "midnight" | "emerald" | "volt" | "embers";

export const ZENITH_THEMES: {
  id: ZenithTheme;
  label: string;
  shortLabel: string;
  mode: "light" | "dark";
  swatchBg: string;
  swatchAccent: string;
  description: string;
}[] = [
  {
    id: "ivory",
    label: "Warm Ivory",
    shortLabel: "Ivory",
    mode: "light",
    swatchBg: "#FAF8F5",
    swatchAccent: "#1B365D",
    description: "Warm alabaster with deep ink charcoal, Royal Navy actions, and antique burnished bronze.",
  },
  {
    id: "slate",
    label: "Arctic Slate",
    shortLabel: "Arctic",
    mode: "light",
    swatchBg: "#F3F6FA",
    swatchAccent: "#1B4D89",
    description: "Crisp gallery porcelain with deep steel navy and cobalt blue.",
  },
  {
    id: "midnight",
    label: "Midnight Royal",
    shortLabel: "Midnight",
    mode: "dark",
    swatchBg: "#0A0F1C",
    swatchAccent: "#E5C158",
    description: "Deep midnight navy with crisp ivory typography, Cinzel headlines, and champagne gold.",
  },
  {
    id: "emerald",
    label: "Forest Nocturne",
    shortLabel: "Forest",
    mode: "dark",
    swatchBg: "#071310",
    swatchAccent: "#D4AD63",
    description: "Deep botanical pine calibrated for low-glare reading and focus.",
  },
  {
    id: "volt",
    label: "Kinetic Volt",
    shortLabel: "Volt",
    mode: "dark",
    swatchBg: "#0B0C10",
    swatchAccent: "#F5C418",
    description: "Graphic studio charcoal energized by warm marigold gold and rose highlights.",
  },
  {
    id: "embers",
    label: "Embers Foundry",
    shortLabel: "Embers",
    mode: "dark",
    swatchBg: "#121110",
    swatchAccent: "#C5794B",
    description: "Obsidian stone courtyard illuminated by molten copper glow and architectural depth.",
  },
];

export function isDarkZenithTheme(theme: ZenithTheme): boolean {
  return theme === "midnight" || theme === "emerald" || theme === "volt" || theme === "embers";
}

export function normalizeZenithTheme(value: unknown): ZenithTheme {
  if (
    typeof value === "string" &&
    (value === "ivory" ||
      value === "slate" ||
      value === "midnight" ||
      value === "emerald" ||
      value === "volt" ||
      value === "embers")
  ) {
    return value;
  }
  return "ivory";
}

export type FeedbackCategory =
  | "positive"
  | "negative"
  | "suggestion"
  | "feature_request"
  | "bug_report"
  | "general";

export type FeedbackSentiment = "positive" | "negative" | "neutral" | "mixed";

export type NotificationPreferenceKey =
  | "websiteUpdates"
  | "newFeatures"
  | "productReleases"
  | "events"
  | "academyUpdates"
  | "communityAnnouncements"
  | "feedbackResponses";

export interface NotificationPreferenceState {
  websiteUpdates: boolean;
  newFeatures: boolean;
  productReleases: boolean;
  events: boolean;
  academyUpdates: boolean;
  communityAnnouncements: boolean;
  feedbackResponses: boolean;
  securityAlerts: boolean;
}

export const AUTH_PROVIDERS: { id: AuthProviderId; label: string; kind: "oauth" | "direct" }[] = [
  { id: "google", label: "Google", kind: "oauth" },
  { id: "github", label: "GitHub", kind: "oauth" },
  { id: "apple", label: "Apple", kind: "oauth" },
  { id: "x", label: "X", kind: "oauth" },
  { id: "linkedin", label: "LinkedIn", kind: "oauth" },
  { id: "email", label: "Email Verification", kind: "direct" },
  { id: "mobile", label: "Mobile Verification", kind: "direct" },
];

const DEFAULT_OWNER_EMAIL = "zenith30060502@gmail.com";

export function resolveInitialRole(email: string, extraAdminEmails?: string): UserRole {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return "user";
  const allowlist = new Set<string>([DEFAULT_OWNER_EMAIL]);
  if (extraAdminEmails) {
    for (const entry of extraAdminEmails.split(",")) {
      const cleaned = entry.trim().toLowerCase();
      if (cleaned) allowlist.add(cleaned);
    }
  }
  return allowlist.has(normalized) ? "owner" : "user";
}

export function isStaffRole(role: string | null | undefined): boolean {
  return role === "owner" || role === "developer";
}

export function getProviderRecommendation(lastProvider?: string | null): {
  recommended: AuthProviderId;
  headline: string;
  alternatives: AuthProviderId[];
} {
  const validIds = new Set<AuthProviderId>(AUTH_PROVIDERS.map((p) => p.id));
  const recommended: AuthProviderId =
    lastProvider && validIds.has(lastProvider as AuthProviderId)
      ? (lastProvider as AuthProviderId)
      : "google";

  const providerLabel =
    AUTH_PROVIDERS.find((p) => p.id === recommended)?.label ?? "Google";

  return {
    recommended,
    headline: `Welcome back. Continue with ${providerLabel}.`,
    alternatives: AUTH_PROVIDERS.map((p) => p.id).filter((id) => id !== recommended),
  };
}

export function classifyFeedbackSentiment(params: {
  userSelectedSentiment?: FeedbackSentiment;
  category: FeedbackCategory;
  rating?: number | null;
}): { sentiment: FeedbackSentiment; userSelectedSentiment: FeedbackSentiment } {
  // Never silently overwrite an explicit user sentiment selection.
  if (params.userSelectedSentiment) {
    return {
      sentiment: params.userSelectedSentiment,
      userSelectedSentiment: params.userSelectedSentiment,
    };
  }

  let derived: FeedbackSentiment = "neutral";
  if (params.category === "positive") derived = "positive";
  else if (params.category === "negative" || params.category === "bug_report") derived = "negative";
  else if (typeof params.rating === "number") {
    if (params.rating >= 4) derived = "positive";
    else if (params.rating <= 2) derived = "negative";
    else derived = "mixed";
  }

  return {
    sentiment: derived,
    userSelectedSentiment: derived,
  };
}

export function evaluateNotificationEligibility(params: {
  email: string;
  emailVerified: boolean;
  preferences: NotificationPreferenceState;
  categoryKey: NotificationPreferenceKey | "securityAlerts";
}): { eligible: boolean; status: "queued" | "skipped_unverified" | "skipped_preference"; reason: string } {
  if (params.categoryKey === "securityAlerts") {
    // Essential security alerts cannot be silenced by promotional preference toggles.
    if (!params.email.trim()) {
      return {
        eligible: false,
        status: "skipped_unverified",
        reason: "No email address on file for security notification",
      };
    }
    return { eligible: true, status: "queued", reason: "Essential security notification" };
  }

  if (!params.email.trim() || !params.emailVerified) {
    return {
      eligible: false,
      status: "skipped_unverified",
      reason: "Email address is missing or unverified",
    };
  }

  if (!params.preferences[params.categoryKey]) {
    return {
      eligible: false,
      status: "skipped_preference",
      reason: `User opted out of ${params.categoryKey}`,
    };
  }

  return { eligible: true, status: "queued", reason: "Verified email and preference enabled" };
}

export function sanitizeDiagnosticText(input: string, maxLength = 800): string {
  const scrubbed = input
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, "Bearer [REDACTED]")
    .replace(/AIza[0-9A-Za-z\-_]{20,}/g, "[REDACTED_KEY]")
    .replace(/(password|secret|token|otp|api_key)\s*[:=]\s*[^\s,;]+/gi, "$1=[REDACTED]")
    .trim();
  return scrubbed.slice(0, maxLength);
}

export function sanitizeSafeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}
