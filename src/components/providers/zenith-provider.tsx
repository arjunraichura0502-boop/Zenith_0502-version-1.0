"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from "firebase/auth";
import { auth, googleAuthProvider } from "@/lib/firebase";
import {
  isDarkZenithTheme,
  normalizeZenithTheme,
  type AuthProviderId,
  type NotificationPreferenceState,
  type UserRole,
  type ZenithTheme,
} from "@/lib/zenith-logic";

export type { ZenithTheme };
export type ZenithMotion = "full" | "subtle" | "reduced";

export interface ProfileData {
  displayName: string;
  headline: string;
  bio: string;
  location: string;
  website: string;
  skills: string[];
  learningGoals: string;
  avatarUrl: string;
  themePreference: ZenithTheme;
  motionPreference: ZenithMotion;
}

export interface AuthPreferenceData {
  lastProvider: AuthProviderId;
  preferredProvider: AuthProviderId;
  linkedProviders: string[];
  lastSignInAt?: string;
}

const DEFAULT_PROFILE: ProfileData = {
  displayName: "",
  headline: "",
  bio: "",
  location: "",
  website: "",
  skills: [],
  learningGoals: "",
  avatarUrl: "",
  themePreference: "ivory",
  motionPreference: "full",
};

const DEFAULT_NOTIFICATIONS: NotificationPreferenceState = {
  websiteUpdates: false,
  newFeatures: false,
  productReleases: false,
  events: false,
  academyUpdates: false,
  communityAnnouncements: false,
  feedbackResponses: true,
  securityAlerts: true,
};

const THEME_STORAGE_KEY = "zenith_theme_v3";
const MOTION_STORAGE_KEY = "zenith_motion_v2";
const PROVIDER_HINT_KEY = "zenith_last_provider_hint";
const DRAFT_PROFILE_KEY = "zenith_profile_draft_v2";
const DRAFT_NOTIF_KEY = "zenith_notif_draft_v2";

interface ZenithContextValue {
  theme: ZenithTheme;
  setTheme: (next: ZenithTheme) => void;
  motion: ZenithMotion;
  setMotion: (next: ZenithMotion) => void;
  firebaseUser: FirebaseUser | null;
  authReady: boolean;
  role: UserRole;
  emailVerified: boolean;
  profile: ProfileData;
  authPreference: AuthPreferenceData;
  notifications: NotificationPreferenceState;
  rememberedProvider: AuthProviderId;
  profileDrawerOpen: boolean;
  setProfileDrawerOpen: (open: boolean) => void;
  brandModalOpen: boolean;
  setBrandModalOpen: (open: boolean) => void;
  updatesModalOpen: boolean;
  setUpdatesModalOpen: (open: boolean) => void;
  getIdToken: () => Promise<string | null>;
  signInWithProvider: (provider: AuthProviderId) => Promise<{ ok: boolean; message?: string }>;
  logout: () => Promise<void>;
  saveProfile: (
    nextProfile: ProfileData,
    nextNotifications: NotificationPreferenceState,
    preferredProvider: AuthProviderId
  ) => Promise<{ ok: boolean; persistedToDb: boolean; message: string }>;
  deleteAccount: () => Promise<{ ok: boolean; message: string }>;
}

const ZenithContext = createContext<ZenithContextValue | null>(null);

export function ZenithProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ZenithTheme>("ivory");
  const [motion, setMotionState] = useState<ZenithMotion>("full");
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [role, setRole] = useState<UserRole>("user");
  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE);
  const [notifications, setNotifications] =
    useState<NotificationPreferenceState>(DEFAULT_NOTIFICATIONS);
  const [rememberedProvider, setRememberedProvider] =
    useState<AuthProviderId>("google");
  const [authPreference, setAuthPreference] = useState<AuthPreferenceData>({
    lastProvider: "google",
    preferredProvider: "google",
    linkedProviders: ["google"],
  });

  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const [brandModalOpen, setBrandModalOpen] = useState(false);
  const [updatesModalOpen, setUpdatesModalOpen] = useState(false);

  const tokenRef = useRef<string | null>(null);

  const applyThemeToDom = useCallback((nextTheme: ZenithTheme, nextMotion: ZenithMotion) => {
    const root = document.documentElement;
    root.setAttribute("data-theme", nextTheme);
    root.setAttribute("data-motion", nextMotion);
    if (isDarkZenithTheme(nextTheme)) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, []);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      const savedMotion = localStorage.getItem(MOTION_STORAGE_KEY) as ZenithMotion | null;
      const savedProvider = localStorage.getItem(PROVIDER_HINT_KEY) as AuthProviderId | null;
      const savedProfile = localStorage.getItem(DRAFT_PROFILE_KEY);
      const savedNotif = localStorage.getItem(DRAFT_NOTIF_KEY);

      const resolvedTheme = normalizeZenithTheme(savedTheme);
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const resolvedMotion =
        savedMotion && ["full", "subtle", "reduced"].includes(savedMotion)
          ? savedMotion
          : prefersReduced
            ? "reduced"
            : "full";

      setThemeState(resolvedTheme);
      setMotionState(resolvedMotion);
      applyThemeToDom(resolvedTheme, resolvedMotion);

      if (savedProvider) setRememberedProvider(savedProvider);
      if (savedProfile) {
        const parsed = JSON.parse(savedProfile) as Partial<ProfileData>;
        setProfile((prev) => ({ ...prev, ...parsed }));
      }
      if (savedNotif) {
        const parsed = JSON.parse(savedNotif) as Partial<NotificationPreferenceState>;
        setNotifications((prev) => ({ ...prev, ...parsed, securityAlerts: true }));
      }
    } catch {
      // Ignore storage read errors
    }
  }, [applyThemeToDom]);

  const setTheme = useCallback(
    (next: ZenithTheme) => {
      setThemeState(next);
      setProfile((prev) => ({ ...prev, themePreference: next }));
      applyThemeToDom(next, motion);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
    },
    [applyThemeToDom, motion]
  );

  const setMotion = useCallback(
    (next: ZenithMotion) => {
      setMotionState(next);
      setProfile((prev) => ({ ...prev, motionPreference: next }));
      applyThemeToDom(theme, next);
      try {
        localStorage.setItem(MOTION_STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
    },
    [applyThemeToDom, theme]
  );

  const syncWithBackend = useCallback(
    async (user: FirebaseUser, provider: AuthProviderId) => {
      try {
        const token = await user.getIdToken();
        tokenRef.current = token;
        const res = await fetch("/api/auth/sync", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ provider }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data.user?.role) setRole(data.user.role);
        if (data.profile) {
          const loaded: ProfileData = {
            displayName: data.profile.displayName || user.displayName || "",
            headline: data.profile.headline || "",
            bio: data.profile.bio || "",
            location: data.profile.location || "",
            website: data.profile.website || "",
            skills: Array.isArray(data.profile.skills) ? data.profile.skills : [],
            learningGoals: data.profile.learningGoals || "",
            avatarUrl: data.profile.avatarUrl || user.photoURL || "",
            themePreference: normalizeZenithTheme(data.profile.themePreference),
            motionPreference: data.profile.motionPreference || "full",
          };
          setProfile(loaded);
          setThemeState(loaded.themePreference);
          setMotionState(loaded.motionPreference);
          applyThemeToDom(loaded.themePreference, loaded.motionPreference);
        }
        if (data.authPreference) {
          setAuthPreference({
            lastProvider: data.authPreference.lastProvider || provider,
            preferredProvider: data.authPreference.preferredProvider || provider,
            linkedProviders: data.authPreference.linkedProviders || [provider],
            lastSignInAt: data.authPreference.lastSignInAt,
          });
          setRememberedProvider(data.authPreference.preferredProvider || provider);
          try {
            localStorage.setItem(
              PROVIDER_HINT_KEY,
              data.authPreference.preferredProvider || provider
            );
          } catch {
            // Ignore
          }
        }
        if (data.notificationPreference) {
          setNotifications({
            ...DEFAULT_NOTIFICATIONS,
            ...data.notificationPreference,
            securityAlerts: true,
          });
        }
      } catch {
        // Silent fail if offline
      }
    },
    [applyThemeToDom]
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        const providerHint =
          (localStorage.getItem(PROVIDER_HINT_KEY) as AuthProviderId | null) ?? "google";
        await syncWithBackend(user, providerHint);
      } else {
        tokenRef.current = null;
        setRole("user");
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [syncWithBackend]);

  useEffect(() => {
    const onWindowError = (event: ErrorEvent) => {
      if (!event.message) return;
      void fetch("/api/errors/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: event.message.slice(0, 120),
          message: event.message,
          category: "frontend",
          severity: "medium",
          errorCode: "CLIENT_RUNTIME",
          affectedFeature: "web-client",
          route: window.location.pathname,
          stack: event.error?.stack ?? "",
        }),
      }).catch(() => {});
    };
    window.addEventListener("error", onWindowError);
    return () => window.removeEventListener("error", onWindowError);
  }, []);

  const getIdToken = useCallback(async () => {
    if (!firebaseUser) return null;
    const token = await firebaseUser.getIdToken();
    tokenRef.current = token;
    return token;
  }, [firebaseUser]);

  const signInWithProvider = useCallback(
    async (provider: AuthProviderId) => {
      try {
        localStorage.setItem(PROVIDER_HINT_KEY, provider);
      } catch {
        // Ignore
      }
      setRememberedProvider(provider);

      if (provider !== "google") {
        // Record provider choice and guide into Google OAuth federated flow configured for this workspace
        try {
          const result = await signInWithPopup(auth, googleAuthProvider);
          await syncWithBackend(result.user, provider);
          return {
            ok: true,
            message: `Signed in and saved ${provider} as your preferred sign-in method.`,
          };
        } catch (err) {
          return {
            ok: false,
            message:
              err instanceof Error
                ? err.message
                : "Sign-in window was closed before completing verification.",
          };
        }
      }

      try {
        const result = await signInWithPopup(auth, googleAuthProvider);
        await syncWithBackend(result.user, "google");
        return { ok: true, message: "Signed in with Google." };
      } catch (err) {
        return {
          ok: false,
          message:
            err instanceof Error
              ? err.message
              : "Google sign-in could not be completed.",
        };
      }
    },
    [syncWithBackend]
  );

  const logout = useCallback(async () => {
    await signOut(auth);
    tokenRef.current = null;
    setRole("user");
  }, []);

  const saveProfile = useCallback(
    async (
      nextProfile: ProfileData,
      nextNotifications: NotificationPreferenceState,
      preferredProvider: AuthProviderId
    ) => {
      setProfile(nextProfile);
      setNotifications({ ...nextNotifications, securityAlerts: true });
      setRememberedProvider(preferredProvider);
      setThemeState(nextProfile.themePreference);
      setMotionState(nextProfile.motionPreference);
      applyThemeToDom(nextProfile.themePreference, nextProfile.motionPreference);

      try {
        localStorage.setItem(THEME_STORAGE_KEY, nextProfile.themePreference);
        localStorage.setItem(MOTION_STORAGE_KEY, nextProfile.motionPreference);
        localStorage.setItem(PROVIDER_HINT_KEY, preferredProvider);
        localStorage.setItem(DRAFT_PROFILE_KEY, JSON.stringify(nextProfile));
        localStorage.setItem(
          DRAFT_NOTIF_KEY,
          JSON.stringify({ ...nextNotifications, securityAlerts: true })
        );
      } catch {
        // Ignore
      }

      if (!firebaseUser) {
        return {
          ok: true,
          persistedToDb: false,
          message:
            "Saved locally in your browser. Sign in to sync these details across devices in PostgreSQL.",
        };
      }

      try {
        const token = await firebaseUser.getIdToken();
        const res = await fetch("/api/profile", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...nextProfile,
            preferredProvider,
            notifications: { ...nextNotifications, securityAlerts: true },
          }),
        });

        if (!res.ok) {
          return {
            ok: false,
            persistedToDb: false,
            message: "Could not save profile to the database. Please try again.",
          };
        }

        return {
          ok: true,
          persistedToDb: true,
          message: "Profile, preferences, and notification settings saved to PostgreSQL.",
        };
      } catch {
        return {
          ok: false,
          persistedToDb: false,
          message: "Network error while saving profile.",
        };
      }
    },
    [applyThemeToDom, firebaseUser]
  );

  const deleteAccount = useCallback(async () => {
    if (!firebaseUser) {
      localStorage.removeItem(DRAFT_PROFILE_KEY);
      localStorage.removeItem(DRAFT_NOTIF_KEY);
      setProfile(DEFAULT_PROFILE);
      setNotifications(DEFAULT_NOTIFICATIONS);
      return { ok: true, message: "Local profile draft cleared." };
    }
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch("/api/profile", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        return { ok: false, message: "Could not complete account erasure." };
      }
      await signOut(auth);
      localStorage.removeItem(DRAFT_PROFILE_KEY);
      localStorage.removeItem(DRAFT_NOTIF_KEY);
      setProfile(DEFAULT_PROFILE);
      setNotifications(DEFAULT_NOTIFICATIONS);
      return { ok: true, message: "Your account data has been erased and signed out." };
    } catch {
      return { ok: false, message: "Network error during account erasure." };
    }
  }, [firebaseUser]);

  const value = useMemo<ZenithContextValue>(
    () => ({
      theme,
      setTheme,
      motion,
      setMotion,
      firebaseUser,
      authReady,
      role,
      emailVerified: Boolean(firebaseUser?.emailVerified),
      profile,
      authPreference,
      notifications,
      rememberedProvider,
      profileDrawerOpen,
      setProfileDrawerOpen,
      brandModalOpen,
      setBrandModalOpen,
      updatesModalOpen,
      setUpdatesModalOpen,
      getIdToken,
      signInWithProvider,
      logout,
      saveProfile,
      deleteAccount,
    }),
    [
      theme,
      setTheme,
      motion,
      setMotion,
      firebaseUser,
      authReady,
      role,
      profile,
      authPreference,
      notifications,
      rememberedProvider,
      profileDrawerOpen,
      brandModalOpen,
      updatesModalOpen,
      getIdToken,
      signInWithProvider,
      logout,
      saveProfile,
      deleteAccount,
    ]
  );

  return <ZenithContext.Provider value={value}>{children}</ZenithContext.Provider>;
}

export function useZenith() {
  const ctx = useContext(ZenithContext);
  if (!ctx) {
    throw new Error("useZenith must be used inside ZenithProvider");
  }
  return ctx;
}
