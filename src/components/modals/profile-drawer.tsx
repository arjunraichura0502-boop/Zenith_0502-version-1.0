"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  CheckCircle2,
  KeyRound,
  LogOut,
  Plus,
  ShieldCheck,
  Trash2,
  User,
  X,
} from "lucide-react";
import {
  useZenith,
  type ProfileData,
  type ZenithMotion,
  type ZenithTheme,
} from "@/components/providers/zenith-provider";
import {
  AUTH_PROVIDERS,
  getProviderRecommendation,
  ZENITH_THEMES,
  type AuthProviderId,
  type NotificationPreferenceState,
} from "@/lib/zenith-logic";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const THEME_OPTIONS = ZENITH_THEMES.map((t) => ({ id: t.id, label: t.label }));

const MOTION_OPTIONS: { id: ZenithMotion; label: string }[] = [
  { id: "full", label: "Full Motion" },
  { id: "subtle", label: "Subtle" },
  { id: "reduced", label: "Reduced" },
];

const NOTIFICATION_ITEMS: {
  key: keyof Omit<NotificationPreferenceState, "securityAlerts">;
  label: string;
  description: string;
}[] = [
  {
    key: "websiteUpdates",
    label: "Website Updates",
    description: "Major platform improvements and visual releases.",
  },
  {
    key: "newFeatures",
    label: "New Features",
    description: "Announcements when new interactive capabilities launch.",
  },
  {
    key: "productReleases",
    label: "Product Releases",
    description: "Scheduled version notes and ecosystem updates.",
  },
  {
    key: "academyUpdates",
    label: "Academy Updates",
    description: "New study guides, tracks, and interactive recall modules.",
  },
  {
    key: "events",
    label: "Events",
    description: "Live showcases, workshops, and community sessions.",
  },
  {
    key: "communityAnnouncements",
    label: "Community Announcements",
    description: "Collaborative cohort openings and featured member work.",
  },
  {
    key: "feedbackResponses",
    label: "Feedback Responses",
    description: "Receive updates when a developer replies publicly to your feedback.",
  },
];

export function ProfileDrawer() {
  const {
    profileDrawerOpen,
    setProfileDrawerOpen,
    firebaseUser,
    role,
    emailVerified,
    profile,
    notifications,
    rememberedProvider,
    signInWithProvider,
    logout,
    saveProfile,
    deleteAccount,
  } = useZenith();

  const [tab, setTab] = useState<"profile" | "auth" | "notifications">("profile");
  const [draft, setDraft] = useState<ProfileData>(profile);
  const [notifDraft, setNotifDraft] = useState<NotificationPreferenceState>(notifications);
  const [preferredProvider, setPreferredProvider] =
    useState<AuthProviderId>(rememberedProvider);
  const [skillInput, setSkillInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<string | null>(null);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  useEffect(() => {
    setNotifDraft(notifications);
  }, [notifications]);

  useEffect(() => {
    setPreferredProvider(rememberedProvider);
  }, [rememberedProvider]);

  const recommendation = getProviderRecommendation(rememberedProvider);
  const recommendedMeta = AUTH_PROVIDERS.find(
    (p) => p.id === recommendation.recommended
  );

  function addSkill() {
    const cleaned = skillInput.trim().slice(0, 32);
    if (!cleaned) return;
    if (draft.skills.includes(cleaned)) {
      setSkillInput("");
      return;
    }
    setDraft((prev) => ({
      ...prev,
      skills: [...prev.skills, cleaned].slice(0, 12),
    }));
    setSkillInput("");
  }

  function removeSkill(skill: string) {
    setDraft((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    const result = await saveProfile(draft, notifDraft, preferredProvider);
    setStatusMessage(result.message);
    setSaving(false);
  }

  async function handleSignIn(providerId: AuthProviderId) {
    setAuthStatus(null);
    const res = await signInWithProvider(providerId);
    setAuthStatus(res.message ?? null);
  }

  async function handleDelete() {
    const res = await deleteAccount();
    setStatusMessage(res.message);
  }

  return (
    <AnimatePresence>
      {profileDrawerOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-drawer-title"
          className="fixed inset-0 z-50 flex justify-end bg-black/50"
          onClick={() => setProfileDrawerOpen(false)}
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xl flex-col border-l border-border bg-card text-card-foreground shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <h2
                  id="profile-drawer-title"
                  className="font-display text-2xl font-semibold text-foreground"
                >
                  Member Profile & Preferences
                </h2>
                <p className="text-xs text-muted-foreground">
                  {firebaseUser
                    ? `Signed in · ${firebaseUser.email ?? "Verified account"} · Role: ${role}`
                    : "Guest workspace · Sign in to sync across devices"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProfileDrawerOpen(false)}
                aria-label="Close profile panel"
                className="flex size-10 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex gap-2 border-b border-border px-6 py-3" role="tablist">
              {[
                { id: "profile" as const, label: "Profile Details", icon: User },
                { id: "auth" as const, label: "Sign-In Method", icon: KeyRound },
                { id: "notifications" as const, label: "Notifications", icon: Bell },
              ].map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-accent"
                    }`}
                  >
                    <Icon className="size-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSave} className="flex-1 space-y-5 overflow-y-auto p-6">
              {tab === "profile" ? (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="profile-display-name">Display Name</Label>
                      <Input
                        id="profile-display-name"
                        value={draft.displayName}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, displayName: e.target.value }))
                        }
                        placeholder="Your full or preferred name"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="profile-location">Location</Label>
                      <Input
                        id="profile-location"
                        value={draft.location}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, location: e.target.value }))
                        }
                        placeholder="City, Country"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="profile-headline">Headline / Role</Label>
                    <Input
                      id="profile-headline"
                      value={draft.headline}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, headline: e.target.value }))
                      }
                      placeholder="e.g. Systems Designer, Researcher, Student"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="profile-bio">Bio</Label>
                    <Textarea
                      id="profile-bio"
                      rows={3}
                      value={draft.bio}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, bio: e.target.value }))
                      }
                      placeholder="Share your background, craft, or interests."
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="profile-website">Website or Portfolio URL</Label>
                      <Input
                        id="profile-website"
                        value={draft.website}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, website: e.target.value }))
                        }
                        placeholder="https://example.com"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="profile-learning-goals">Learning Focus</Label>
                      <Input
                        id="profile-learning-goals"
                        value={draft.learningGoals}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, learningGoals: e.target.value }))
                        }
                        placeholder="e.g. Distributed systems, typography"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="profile-skill-input">Skills & Interests</Label>
                    <div className="flex gap-2">
                      <Input
                        id="profile-skill-input"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addSkill();
                          }
                        }}
                        placeholder="Add a skill and press Add"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={addSkill}
                        className="shrink-0"
                      >
                        <Plus className="size-4" />
                        Add
                      </Button>
                    </div>
                    {draft.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {draft.skills.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 py-1 text-xs text-foreground"
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() => removeSkill(skill)}
                              aria-label={`Remove skill ${skill}`}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <X className="size-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="profile-theme-select">Theme Palette</Label>
                      <select
                        id="profile-theme-select"
                        value={draft.themePreference}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            themePreference: e.target.value as ZenithTheme,
                          }))
                        }
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                      >
                        {THEME_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="profile-motion-select">Motion Preference</Label>
                      <select
                        id="profile-motion-select"
                        value={draft.motionPreference}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            motionPreference: e.target.value as ZenithMotion,
                          }))
                        }
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                      >
                        {MOTION_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              ) : null}

              {tab === "auth" ? (
                <div className="space-y-5">
                  <div className="rounded-lg border border-border bg-secondary/60 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                      Returning Member Recommendation
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-foreground">
                      {recommendation.headline}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Your preferred authentication method is remembered cleanly for faster
                      sign-in without exposing account details or storing credentials.
                    </p>
                    {!firebaseUser ? (
                      <Button
                        type="button"
                        onClick={() => handleSignIn(recommendation.recommended)}
                        className="mt-3"
                      >
                        Continue with {recommendedMeta?.label ?? "Google"}
                      </Button>
                    ) : (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                        <span className="text-xs text-foreground">
                          Active session: {firebaseUser.email}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={logout}
                        >
                          <LogOut className="size-3.5" />
                          Sign Out
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="preferred-provider-select">
                      Preferred Sign-In Method
                    </Label>
                    <select
                      id="preferred-provider-select"
                      value={preferredProvider}
                      onChange={(e) =>
                        setPreferredProvider(e.target.value as AuthProviderId)
                      }
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                    >
                      {AUTH_PROVIDERS.map((provider) => (
                        <option key={provider.id} value={provider.id}>
                          {provider.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-medium text-muted-foreground">
                      Alternative Authentication Methods
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {AUTH_PROVIDERS.map((provider) => (
                        <button
                          key={provider.id}
                          type="button"
                          onClick={() => handleSignIn(provider.id)}
                          className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                            provider.id === recommendation.recommended
                              ? "border-gold bg-secondary/70 text-foreground"
                              : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                          }`}
                        >
                          <span>{provider.label}</span>
                          {provider.id === recommendation.recommended ? (
                            <span className="text-[11px] text-gold">Recommended</span>
                          ) : null}
                        </button>
                      ))}
                    </div>
                  </div>

                  {authStatus ? (
                    <p className="rounded-md border border-border bg-secondary px-3 py-2 text-xs text-foreground">
                      {authStatus}
                    </p>
                  ) : null}

                  <div className="border-t border-border pt-4">
                    <p className="text-xs font-medium text-foreground">
                      Account Data & Erasure
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Erase your stored profile, notification settings, and personal
                      preferences at any time.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleDelete}
                      className="mt-2 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                      Erase My Account Data
                    </Button>
                  </div>
                </div>
              ) : null}

              {tab === "notifications" ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-3 rounded-lg border border-border bg-secondary/60 p-4">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold" />
                    <div className="text-xs">
                      <p className="font-semibold text-foreground">
                        {firebaseUser
                          ? emailVerified
                            ? "Verified Email Active"
                            : "Email Verification Required for Announcements"
                          : "Sign in with a verified email to receive email announcements"}
                      </p>
                      <p className="mt-1 text-muted-foreground">
                        Non-essential announcements are sent only when your email address is
                        verified and the specific category below is enabled.
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-border rounded-lg border border-border">
                    {NOTIFICATION_ITEMS.map((item) => (
                      <label
                        key={item.key}
                        className="flex cursor-pointer items-center justify-between gap-4 p-3.5 hover:bg-secondary/40"
                      >
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {item.label}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.description}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={notifDraft[item.key]}
                          onChange={(e) =>
                            setNotifDraft((prev) => ({
                              ...prev,
                              [item.key]: e.target.checked,
                            }))
                          }
                          className="size-4 accent-primary"
                        />
                      </label>
                    ))}
                    <div className="flex items-center justify-between gap-4 bg-secondary/30 p-3.5">
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          Essential Security Alerts
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Account verification, recovery, and security notices (always active).
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked
                        disabled
                        aria-label="Essential security alerts always active"
                        className="size-4"
                      />
                    </div>
                  </div>
                </div>
              ) : null}

              {statusMessage ? (
                <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary px-3.5 py-2.5 text-xs text-foreground">
                  <CheckCircle2 className="size-4 shrink-0 text-gold" />
                  <span>{statusMessage}</span>
                </div>
              ) : null}

              <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-border bg-card pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setProfileDrawerOpen(false)}
                >
                  Close
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Profile & Preferences"}
                </Button>
              </div>
            </form>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
