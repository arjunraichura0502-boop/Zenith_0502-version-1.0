import test from "node:test";
import assert from "node:assert/strict";
import {
  classifyFeedbackSentiment,
  evaluateNotificationEligibility,
  getProviderRecommendation,
  isDarkZenithTheme,
  isStaffRole,
  normalizeZenithTheme,
  resolveInitialRole,
  sanitizeDiagnosticText,
  sanitizeSafeUrl,
  ZENITH_THEMES,
} from "./zenith-logic";

test("resolveInitialRole assigns owner only to allowlisted emails", () => {
  assert.equal(resolveInitialRole("Zenith30060502@gmail.com"), "owner");
  assert.equal(resolveInitialRole("zenith30060502@gmail.com"), "owner");
  assert.equal(resolveInitialRole("arjunraichura0502@gmail.com"), "user");
  assert.equal(resolveInitialRole("visitor@example.com"), "user");
  assert.equal(resolveInitialRole("dev@zenith.dev", "dev@zenith.dev"), "owner");
  assert.equal(isStaffRole("owner"), true);
  assert.equal(isStaffRole("developer"), true);
  assert.equal(isStaffRole("user"), false);
});

test("getProviderRecommendation highlights remembered provider and retains all alternatives", () => {
  const rec = getProviderRecommendation("github");
  assert.equal(rec.recommended, "github");
  assert.equal(rec.headline, "Welcome back. Continue with GitHub.");
  assert.equal(rec.alternatives.includes("google"), true);
  assert.equal(rec.alternatives.includes("github"), false);
});

test("classifyFeedbackSentiment preserves explicit user sentiment selection", () => {
  const explicit = classifyFeedbackSentiment({
    userSelectedSentiment: "mixed",
    category: "positive",
    rating: 5,
  });
  assert.equal(explicit.sentiment, "mixed");
  assert.equal(explicit.userSelectedSentiment, "mixed");

  const inferred = classifyFeedbackSentiment({
    category: "bug_report",
  });
  assert.equal(inferred.sentiment, "negative");
});

test("evaluateNotificationEligibility enforces verified email and consent preferences", () => {
  const prefs = {
    websiteUpdates: true,
    newFeatures: false,
    productReleases: true,
    events: false,
    academyUpdates: true,
    communityAnnouncements: false,
    feedbackResponses: true,
    securityAlerts: false, // Even if toggled false, essential security alerts stay active
  };

  assert.equal(
    evaluateNotificationEligibility({
      email: "user@example.com",
      emailVerified: false,
      preferences: prefs,
      categoryKey: "websiteUpdates",
    }).status,
    "skipped_unverified"
  );

  assert.equal(
    evaluateNotificationEligibility({
      email: "user@example.com",
      emailVerified: true,
      preferences: prefs,
      categoryKey: "newFeatures",
    }).status,
    "skipped_preference"
  );

  assert.equal(
    evaluateNotificationEligibility({
      email: "user@example.com",
      emailVerified: true,
      preferences: prefs,
      categoryKey: "websiteUpdates",
    }).eligible,
    true
  );

  assert.equal(
    evaluateNotificationEligibility({
      email: "user@example.com",
      emailVerified: false,
      preferences: prefs,
      categoryKey: "securityAlerts",
    }).eligible,
    true
  );
});

test("sanitizeDiagnosticText and sanitizeSafeUrl strip sensitive tokens and dangerous protocols", () => {
  const cleanLog = sanitizeDiagnosticText("Error: Bearer abc123.xyz token=secret123 AIzaSyTestKey1234567890123");
  assert.equal(cleanLog.includes("abc123.xyz"), false);
  assert.equal(cleanLog.includes("secret123"), false);
  assert.equal(cleanLog.includes("AIzaSyTestKey"), false);

  assert.equal(sanitizeSafeUrl("javascript:alert(1)"), "");
  assert.equal(sanitizeSafeUrl("https://zenith.example.com/about"), "https://zenith.example.com/about");
});

test("ZENITH_THEMES and normalizeZenithTheme enforce only the calibrated 6 themes", () => {
  assert.equal(ZENITH_THEMES.length, 6);
  assert.equal(normalizeZenithTheme("midnight"), "midnight");
  assert.equal(normalizeZenithTheme("emerald"), "emerald");
  assert.equal(normalizeZenithTheme("slate"), "slate");
  assert.equal(normalizeZenithTheme("ivory"), "ivory");
  assert.equal(normalizeZenithTheme("volt"), "volt");
  assert.equal(normalizeZenithTheme("embers"), "embers");
  assert.equal(normalizeZenithTheme("alabaster"), "ivory");
  assert.equal(normalizeZenithTheme("obsidian"), "ivory");
  assert.equal(isDarkZenithTheme("midnight"), true);
  assert.equal(isDarkZenithTheme("emerald"), true);
  assert.equal(isDarkZenithTheme("volt"), true);
  assert.equal(isDarkZenithTheme("embers"), true);
  assert.equal(isDarkZenithTheme("ivory"), false);
  assert.equal(isDarkZenithTheme("slate"), false);
});
