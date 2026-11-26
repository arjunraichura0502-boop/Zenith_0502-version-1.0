"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  Cloud,
  FileText,
  FolderSearch,
  Hand,
  HeartHandshake,
  Laugh,
  MousePointer2,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sun,
  Trash2,
  Upload,
  WifiOff,
  X,
} from "lucide-react";
import { useZenith } from "@/components/providers/zenith-provider";
import {
  COMPANION_CHARACTERS,
  getCompanionById,
  getTimeOfDayGreeting,
  normalizeCompanionId,
  type CompanionCharacterId,
  type CompanionMatchItem,
} from "@/lib/companion-logic";
import { CompanionAvatar } from "./companion-avatar";

interface CloudMessage {
  id: string;
  characterId: string;
  sender: "user" | "character" | "system";
  intent: string;
  content: string;
  matchedItems: CompanionMatchItem[];
  transferStatus: string;
  latencyMs: number;
  createdAt: string;
}

interface CloudDocumentItem {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  summary: string;
  extractedPreview: string;
  tags: string[];
  createdAt: string;
}

const CHAR_STORAGE_KEY = "zenith_companion_character_v1";
const TRACK_STORAGE_KEY = "zenith_companion_tracking_v1";
const SESSION_STORAGE_KEY = "zenith_companion_session_v1";

function getOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated = `zen_${crypto.randomUUID().replace(/-/g, "").slice(0, 24)}`;
    localStorage.setItem(SESSION_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `zen_session_fallback_01`;
  }
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 1024) return `${Math.max(0, bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function CompanionSystem() {
  const {
    motion: motionMode,
    profile,
    firebaseUser,
    getIdToken,
    setBrandModalOpen,
    setProfileDrawerOpen,
    setUpdatesModalOpen,
  } = useZenith();

  const [characterId, setCharacterId] = useState<CompanionCharacterId>("volt");
  const [trackingEnabled, setTrackingEnabled] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");
  const [messages, setMessages] = useState<CloudMessage[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [takingLonger, setTakingLonger] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [failedRetryText, setFailedRetryText] = useState<string | null>(null);
  const [pointerActive, setPointerActive] = useState(false);
  const [interactionType, setInteractionType] = useState<"cursor" | "touch">("cursor");
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [funnyStep, setFunnyStep] = useState(0);

  // Plus (+) Document Upload & Finder state
  const [docsPanelOpen, setDocsPanelOpen] = useState(false);
  const [documents, setDocuments] = useState<CloudDocumentItem[]>([]);
  const [docSearchQuery, setDocSearchQuery] = useState("");
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<CloudDocumentItem | null>(null);

  const rawX = useMotionValue(-200);
  const rawY = useMotionValue(-200);
  const rawTilt = useMotionValue(0);
  const springConfig = useMemo(
    () =>
      motionMode === "subtle"
        ? { stiffness: 160, damping: 28, mass: 0.9 }
        : { stiffness: 260, damping: 24, mass: 0.6 },
    [motionMode]
  );
  const followX = useSpring(rawX, springConfig);
  const followY = useSpring(rawY, springConfig);
  const followTilt = useSpring(rawTilt, { stiffness: 220, damping: 20 });

  const lastPointerRef = useRef<{ x: number; y: number; ts: number }>({
    x: 0,
    y: 0,
    ts: 0,
  });
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeCharacter = getCompanionById(characterId);
  const displayName =
    profile.displayName.trim() || firebaseUser?.displayName?.split(" ")[0] || "";

  useEffect(() => {
    setSessionId(getOrCreateSessionId());
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    try {
      const savedChar = localStorage.getItem(CHAR_STORAGE_KEY);
      if (savedChar) setCharacterId(normalizeCompanionId(savedChar));
      const savedTrack = localStorage.getItem(TRACK_STORAGE_KEY);
      if (savedTrack === "false") setTrackingEnabled(false);
    } catch {
      // Ignore storage read issues
    }

    const hour = new Date().getHours();
    const greeting = getTimeOfDayGreeting(hour);
    setBubbleText(
      `${greeting.period === "morning" ? "Good morning!" : greeting.period === "afternoon" ? "Good afternoon!" : "Good evening!"} Need help finding materials?`
    );
    const hideTimer = window.setTimeout(() => setBubbleText(null), 5500);
    return () => window.clearTimeout(hideTimer);
  }, []);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      setBubbleText("Back online! Cloud messaging is ready.");
      window.setTimeout(() => setBubbleText(null), 3500);
    };
    const onOffline = () => {
      setIsOnline(false);
      setBubbleText("Network connection dropped — I will stay right here.");
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  // Cursor & Touch/Finger Tracking
  useEffect(() => {
    if (!trackingEnabled || motionMode === "reduced" || drawerOpen) {
      setPointerActive(false);
      return;
    }

    const updateFollower = (clientX: number, clientY: number, kind: "cursor" | "touch") => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const clampedX = Math.max(12, Math.min(vw - 72, clientX + (kind === "touch" ? 28 : 22)));
      const clampedY = Math.max(72, Math.min(vh - 72, clientY + (kind === "touch" ? -44 : 22)));

      const dx = clientX - lastPointerRef.current.x;
      const tilt = Math.max(-14, Math.min(14, dx * 0.45));
      lastPointerRef.current = { x: clientX, y: clientY, ts: performance.now() };

      rawX.set(clampedX);
      rawY.set(clampedY);
      rawTilt.set(tilt);
      setInteractionType(kind);
      setPointerActive(true);
    };

    const onPointerMove = (e: PointerEvent) => {
      const kind = e.pointerType === "touch" ? "touch" : "cursor";
      updateFollower(e.clientX, e.clientY, kind);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updateFollower(e.touches[0].clientX, e.touches[0].clientY, "touch");
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updateFollower(e.touches[0].clientX, e.touches[0].clientY, "touch");
      }
    };

    const onPointerLeave = () => {
      setPointerActive(false);
      rawTilt.set(0);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [trackingEnabled, motionMode, drawerOpen, rawX, rawY, rawTilt]);

  const loadCloudMessages = useCallback(async (sid: string) => {
    if (!sid) return;
    setLoadingHistory(true);
    try {
      let res = await fetch(
        `/api/companion/messages?sessionId=${encodeURIComponent(sid)}`
      );
      if (!res.ok) {
        await new Promise((resolve) => window.setTimeout(resolve, 350));
        res = await fetch(
          `/api/companion/messages?sessionId=${encodeURIComponent(sid)}`
        );
      }
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items)) {
          setMessages(data.items);
        }
      }
    } catch {
      // Handled silently on initial open; offline state surfaces cleanly
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  const loadCloudDocuments = useCallback(async (sid: string, query = "") => {
    if (!sid) return;
    setLoadingDocs(true);
    try {
      const qs = new URLSearchParams({ sessionId: sid });
      if (query.trim()) qs.set("q", query.trim());
      const res = await fetch(`/api/companion/documents?${qs.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items)) {
          setDocuments(data.items);
        }
      }
    } catch {
      // Offline handled via network status
    } finally {
      setLoadingDocs(false);
    }
  }, []);

  useEffect(() => {
    if (drawerOpen && sessionId) {
      void loadCloudMessages(sessionId);
      void loadCloudDocuments(sessionId);
    }
  }, [drawerOpen, sessionId, loadCloudMessages, loadCloudDocuments]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sending, takingLonger]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  function selectCharacter(id: CompanionCharacterId) {
    setCharacterId(id);
    try {
      localStorage.setItem(CHAR_STORAGE_KEY, id);
    } catch {
      // Ignore
    }
    const spec = getCompanionById(id);
    setBubbleText(`${spec.name} is now active and tracking with you!`);
    window.setTimeout(() => setBubbleText(null), 3200);
  }

  function toggleTracking() {
    const next = !trackingEnabled;
    setTrackingEnabled(next);
    try {
      localStorage.setItem(TRACK_STORAGE_KEY, String(next));
    } catch {
      // Ignore
    }
  }

  function appendLocalNotice(
    content: string,
    transferStatus: "error" | "busy" | "delayed"
  ) {
    setMessages((prev) => [
      ...prev,
      {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        characterId,
        sender: "character",
        intent: "status",
        content,
        matchedItems: [],
        transferStatus,
        latencyMs: 0,
        createdAt: new Date().toISOString(),
      },
    ]);
  }

  async function sendCloudMessage(textToSend: string) {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setIsOnline(false);
      setFailedRetryText(trimmed);
      appendLocalNotice(
        `${activeCharacter.name}: Oops — your network connection appears to be offline right now. Reconnect and tap Retry so I can deliver this to the cloud.`,
        "error"
      );
      return;
    }

    setSending(true);
    setTakingLonger(false);
    setFailedRetryText(null);
    setInputText("");

    const slowTimer = window.setTimeout(() => {
      setTakingLonger(true);
    }, 1400);

    try {
      const token = await getIdToken().catch(() => null);
      const res = await fetch("/api/companion/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          sessionId: sessionId || getOrCreateSessionId(),
          characterId,
          message: trimmed,
          clientHour: new Date().getHours(),
          userName: displayName || undefined,
          funnyIndex: funnyStep,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 429) {
        appendLocalNotice(
          data.reply ||
            `${activeCharacter.name} is busy right now handling several cloud messages — wait a moment and try again!`,
          "busy"
        );
        return;
      }

      if (res.status === 400 && data.safe === false) {
        appendLocalNotice(
          data.reply ||
            "Let's keep our messages respectful, safe, and encouraging. Ask me to search materials or share a clean funny riddle!",
          "error"
        );
        return;
      }

      if (!res.ok) {
        setFailedRetryText(trimmed);
        appendLocalNotice(
          data.reply ||
            "Cloud transfer hit a temporary snag. Please wait a minute and tap Retry.",
          "error"
        );
        return;
      }

      setFunnyStep((s) => s + 1);
      if (data.userMessage && data.assistantMessage) {
        setMessages((prev) => [...prev, data.userMessage, data.assistantMessage]);
      }
    } catch {
      setFailedRetryText(trimmed);
      appendLocalNotice(
        `${activeCharacter.name}: Network connection interrupted while sending to the cloud. Please check your connection and tap Retry.`,
        "error"
      );
    } finally {
      window.clearTimeout(slowTimer);
      setSending(false);
      setTakingLonger(false);
    }
  }

  async function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    await sendCloudMessage(inputText);
  }

  async function handleFileSelected(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const sid = sessionId || getOrCreateSessionId();
    setUploadingDoc(true);
    setDocError(null);

    try {
      const token = await getIdToken().catch(() => null);
      const fd = new FormData();
      fd.set("sessionId", sid);
      fd.set("file", file);

      const res = await fetch("/api/companion/documents", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: fd,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDocError(data.error ?? "Unable to upload document right now.");
        return;
      }

      if (data.item) {
        setDocuments((prev) => [data.item, ...prev.filter((d) => d.id !== data.item.id)]);
        setPreviewDoc(data.item);
        await sendCloudMessage(`Find my uploaded document ${data.item.fileName}`);
      }
    } catch {
      setDocError("Network connection interrupted while uploading file.");
    } finally {
      setUploadingDoc(false);
    }
  }

  async function handleDeleteDocument(docId: string) {
    const sid = sessionId || getOrCreateSessionId();
    try {
      const res = await fetch(
        `/api/companion/documents?sessionId=${encodeURIComponent(sid)}&id=${encodeURIComponent(docId)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setDocuments((prev) => prev.filter((d) => d.id !== docId));
        if (previewDoc?.id === docId) setPreviewDoc(null);
      }
    } catch {
      setDocError("Unable to remove document right now.");
    }
  }

  async function handleClearHistory() {
    if (!sessionId) return;
    try {
      const res = await fetch(
        `/api/companion/messages?sessionId=${encodeURIComponent(sessionId)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setMessages([]);
      }
    } catch {
      appendLocalNotice(
        "Unable to clear cloud history while offline. Please check your connection.",
        "error"
      );
    }
  }

  function handleMatchAction(item: CompanionMatchItem) {
    if (item.actionType === "document") {
      const found = documents.find((d) => d.id === item.docId || d.fileName === item.title);
      if (found) {
        setPreviewDoc(found);
        setDocsPanelOpen(true);
        return;
      }
      setDocsPanelOpen(true);
      void loadCloudDocuments(sessionId, item.title);
      return;
    }

    setDrawerOpen(false);
    if (item.actionType === "modal_brand") {
      setBrandModalOpen(true);
      return;
    }
    if (item.actionType === "modal_profile") {
      setProfileDrawerOpen(true);
      return;
    }
    if (item.actionType === "modal_updates") {
      setUpdatesModalOpen(true);
      return;
    }
    if (item.href.startsWith("#")) {
      window.location.hash = item.href;
      const target = document.querySelector(item.href);
      target?.scrollIntoView({ behavior: motionMode === "reduced" ? "auto" : "smooth" });
    }
  }

  const filteredDocuments = useMemo(() => {
    const q = docSearchQuery.trim().toLowerCase();
    if (!q) return documents;
    return documents.filter((d) =>
      `${d.fileName} ${d.summary} ${d.extractedPreview} ${d.tags.join(" ")}`
        .toLowerCase()
        .includes(q)
    );
  }, [documents, docSearchQuery]);

  const currentGreeting = getTimeOfDayGreeting(new Date().getHours(), displayName);
  const greetingLabel =
    currentGreeting.period === "morning"
      ? "Good Morning"
      : currentGreeting.period === "afternoon"
        ? "Good Afternoon"
        : "Good Evening";

  return (
    <>
      {/* Cursor & Touch Finger Follower */}
      {trackingEnabled && motionMode !== "reduced" && !drawerOpen && pointerActive ? (
        <motion.div
          aria-hidden="true"
          data-testid="companion-pointer-tracker"
          data-character={characterId}
          data-interaction={interactionType}
          style={{
            x: followX,
            y: followY,
            rotate: followTilt,
          }}
          className="pointer-events-none fixed left-0 top-0 z-30 flex items-center gap-2"
        >
          <div className="relative rounded-full bg-card p-0.5 shadow-lg ring-1 ring-border">
            <CompanionAvatar character={activeCharacter} sizeClass="size-10" />
          </div>
          {bubbleText ? (
            <div className="max-w-[210px] rounded-xl border border-border bg-card/95 px-3 py-1.5 text-xs font-medium leading-snug text-foreground shadow-md">
              {bubbleText}
            </div>
          ) : null}
        </motion.div>
      ) : null}

      {/* Docked Companion Trigger (compact, single control in bottom-right) */}
      <div className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-2">
        {!drawerOpen && bubbleText && (!pointerActive || motionMode === "reduced" || !trackingEnabled) ? (
          <div className="max-w-[240px] rounded-xl border border-border bg-card px-3.5 py-2 text-xs leading-snug text-foreground shadow-lg">
            {bubbleText}
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => setDrawerOpen((v) => !v)}
          aria-label={`Open ${activeCharacter.name} companion chat and material finder`}
          aria-expanded={drawerOpen}
          className="group inline-flex h-12 items-center gap-2.5 rounded-full border border-border bg-card pr-4 pl-1.5 text-xs font-semibold text-foreground shadow-lg transition-transform duration-150 hover:-translate-y-0.5 hover:border-gold"
        >
          <CompanionAvatar character={activeCharacter} sizeClass="size-9" decorative />
          <span className="whitespace-nowrap">{activeCharacter.name} · Guide</span>
        </button>
      </div>

      {/* Companion Cloud Workspace Drawer */}
      <AnimatePresence>
        {drawerOpen ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${activeCharacter.name} cloud companion`}
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-4 bottom-20 left-4 z-50 flex max-h-[82vh] flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl sm:right-5 sm:left-auto sm:w-[440px]"
          >
            {/* Header & Character Switcher */}
            <div className="border-b border-border bg-secondary/50 px-4 py-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <CompanionAvatar character={activeCharacter} sizeClass="size-11" />
                  <div className="min-w-0">
                    <h2 className="truncate font-sans text-lg font-semibold text-foreground">
                      {activeCharacter.name} · {activeCharacter.role}
                    </h2>
                    <p className="flex items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground">
                      {isOnline ? (
                        <>
                          <Cloud className="size-3.5 shrink-0 text-gold" />
                          <span>Cloud Active</span>
                        </>
                      ) : (
                        <>
                          <WifiOff className="size-3.5 shrink-0 text-destructive" />
                          <span>Network Offline</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleTracking}
                    aria-pressed={trackingEnabled}
                    title="Toggle cursor & finger tracking"
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      trackingEnabled
                        ? "border-gold bg-background text-foreground"
                        : "border-border bg-background text-muted-foreground"
                    }`}
                  >
                    {interactionType === "touch" ? (
                      <Hand className="size-3.5 text-gold" />
                    ) : (
                      <MousePointer2 className="size-3.5 text-gold" />
                    )}
                    {trackingEnabled ? "Tracking On" : "Tracking Off"}
                  </button>
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    aria-label="Clear cloud conversation"
                    title="Clear cloud messages"
                    className="flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close companion panel"
                    className="flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>

              {/* Selectable Characters from Uploaded Screenshots */}
              <div
                className="mt-3 grid grid-cols-4 gap-1.5"
                role="group"
                aria-label="Choose companion character"
              >
                {COMPANION_CHARACTERS.map((char) => {
                  const selected = char.id === characterId;
                  return (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() => selectCharacter(char.id)}
                      aria-pressed={selected}
                      aria-label={char.name}
                      className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left text-xs font-semibold transition-colors ${
                        selected
                          ? "border-gold bg-card text-foreground shadow-xs"
                          : "border-border/70 bg-background/70 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <CompanionAvatar character={char} sizeClass="size-6" decorative />
                      <span className="truncate">{char.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Action Prompts */}
            <div className="flex flex-wrap gap-1.5 border-b border-border bg-background/60 px-4 py-2.5">
              <button
                type="button"
                onClick={() => void sendCloudMessage(`${greetingLabel} ${activeCharacter.name}!`)}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground whitespace-nowrap transition-colors hover:border-gold"
              >
                <Sun className="size-3.5 text-gold" />
                {greetingLabel}
              </button>
              <button
                type="button"
                onClick={() => void sendCloudMessage("Thank you so much for your help!")}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground whitespace-nowrap transition-colors hover:border-gold"
              >
                <HeartHandshake className="size-3.5 text-gold" />
                Say Thanks
              </button>
              <button
                type="button"
                onClick={() => void sendCloudMessage("Ask me a funny question!")}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground whitespace-nowrap transition-colors hover:border-gold"
              >
                <Laugh className="size-3.5 text-gold" />
                Funny Question
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputText("Find ");
                  inputRef.current?.focus();
                }}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground whitespace-nowrap transition-colors hover:border-gold"
              >
                <Search className="size-3.5 text-gold" />
                Find Materials
              </button>
            </div>

            {/* Message Feed */}
            <div
              className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
              aria-live="polite"
            >
              {loadingHistory ? (
                <p className="text-sm text-muted-foreground">
                  Syncing your cloud conversation...
                </p>
              ) : null}

              {!loadingHistory && messages.length === 0 ? (
                <div className="rounded-xl border border-border bg-secondary/40 p-4 text-sm leading-relaxed text-foreground">
                  <p className="font-semibold text-foreground">
                    {currentGreeting.headline}
                  </p>
                  <p className="mt-1.5 text-muted-foreground">
                    I am {activeCharacter.name}. Tap{" "}
                    <span className="font-semibold text-foreground">+</span> beside the chat box to upload files or documents and ask me to search them anytime.
                  </p>
                </div>
              ) : null}

              {messages.map((msg) => {
                const isUser = msg.sender === "user";
                const msgChar = getCompanionById(msg.characterId);
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col gap-1.5 ${
                      isUser ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`flex max-w-[88%] items-start gap-2 ${
                        isUser ? "flex-row-reverse" : "flex-row"
                      }`}
                    >
                      {!isUser ? (
                        <CompanionAvatar character={msgChar} sizeClass="size-7" />
                      ) : null}
                      <div
                        className={`rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                          isUser
                            ? "bg-primary text-primary-foreground"
                            : msg.transferStatus === "error" || msg.transferStatus === "busy"
                              ? "border border-destructive/40 bg-destructive/10 text-foreground"
                              : "border border-border bg-secondary/60 text-foreground"
                        }`}
                      >
                        <p>{msg.content}</p>

                        {msg.matchedItems && msg.matchedItems.length > 0 ? (
                          <div className="mt-2.5 space-y-1.5 border-t border-border pt-2">
                            {msg.matchedItems.map((match) => (
                              <button
                                key={match.id}
                                type="button"
                                onClick={() => handleMatchAction(match)}
                                className="flex w-full items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2 text-left transition-colors hover:border-gold"
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-semibold text-foreground">
                                    {match.title}
                                  </p>
                                  <p className="truncate text-xs text-muted-foreground">
                                    {match.category}
                                  </p>
                                </div>
                                {match.actionType === "document" ? (
                                  <FileText className="size-4 shrink-0 text-gold" />
                                ) : (
                                  <ArrowUpRight className="size-4 shrink-0 text-gold" />
                                )}
                              </button>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </div>

                    {!isUser && msg.latencyMs > 0 ? (
                      <span className="pl-9 tabular-nums text-xs text-muted-foreground">
                        Cloud synced · {msg.latencyMs}ms
                      </span>
                    ) : null}
                  </div>
                );
              })}

              {sending ? (
                <div className="flex items-center gap-2 rounded-xl border border-border bg-secondary/50 px-3 py-2 text-xs text-muted-foreground">
                  <CompanionAvatar character={activeCharacter} sizeClass="size-6" />
                  <span>
                    {takingLonger
                      ? "Wait a minute — this cloud request is taking a little longer than usual..."
                      : `${activeCharacter.name} is syncing via cloud...`}
                  </span>
                </div>
              ) : null}

              {failedRetryText ? (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-foreground">
                  <span className="flex items-center gap-1.5">
                    <AlertTriangle className="size-3.5 shrink-0 text-destructive" />
                    Message could not be transferred
                  </span>
                  <button
                    type="button"
                    onClick={() => void sendCloudMessage(failedRetryText)}
                    className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-semibold hover:border-gold"
                  >
                    <RefreshCw className="size-3" />
                    Retry
                  </button>
                </div>
              ) : null}

              <div ref={scrollEndRef} />
            </div>

            {/* Expandable Document Upload & Search Panel triggered by (+) */}
            <AnimatePresence>
              {docsPanelOpen ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.16 }}
                  className="overflow-hidden border-t border-border bg-secondary/50"
                >
                  <div className="space-y-2.5 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <FolderSearch className="size-4 text-gold" />
                        <span className="text-xs font-semibold text-foreground">
                          Documents &amp; Files ({documents.length})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDocsPanelOpen(false)}
                        aria-label="Close documents panel"
                        className="text-xs font-semibold text-muted-foreground underline underline-offset-4 hover:text-foreground"
                      >
                        Done
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        aria-label="Choose file or document to upload"
                        accept=".txt,.md,.csv,.json,.pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                        onChange={handleFileSelected}
                        className="sr-only"
                      />
                      <button
                        type="button"
                        disabled={uploadingDoc}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                      >
                        <Upload className="size-3.5" />
                        {uploadingDoc ? "Uploading..." : "Upload File or Document"}
                      </button>

                      <input
                        type="search"
                        value={docSearchQuery}
                        onChange={(e) => setDocSearchQuery(e.target.value)}
                        aria-label="Filter uploaded files and documents"
                        placeholder="Find uploaded file..."
                        className="h-9 min-w-[140px] flex-1 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </div>

                    {docError ? (
                      <p className="text-xs font-medium text-destructive">{docError}</p>
                    ) : null}

                    {previewDoc ? (
                      <div className="rounded-lg border border-gold/60 bg-card p-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-semibold text-foreground">
                            {previewDoc.fileName} · {formatBytes(previewDoc.sizeBytes)}
                          </p>
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(null)}
                            aria-label="Close document preview"
                            className="text-xs font-semibold text-muted-foreground hover:text-foreground"
                          >
                            Close
                          </button>
                        </div>
                        <p className="mt-1 max-h-16 overflow-y-auto text-xs leading-relaxed text-muted-foreground">
                          {previewDoc.extractedPreview}
                        </p>
                      </div>
                    ) : null}

                    {loadingDocs ? (
                      <p className="text-xs text-muted-foreground">Loading cloud files...</p>
                    ) : filteredDocuments.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        {documents.length === 0
                          ? "No files uploaded yet. Upload .txt, .md, .pdf, .csv, or images so your companion can index and find them."
                          : "No uploaded files matched your filter."}
                      </p>
                    ) : (
                      <div className="max-h-24 space-y-1.5 overflow-y-auto pr-1">
                        {filteredDocuments.map((doc) => (
                          <div
                            key={doc.id}
                            className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5"
                          >
                            <button
                              type="button"
                              onClick={() => setPreviewDoc(doc)}
                              className="flex min-w-0 flex-1 items-center gap-2 text-left"
                            >
                              <FileText className="size-3.5 shrink-0 text-gold" />
                              <span className="truncate text-xs font-semibold text-foreground">
                                {doc.fileName}
                              </span>
                            </button>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  void sendCloudMessage(`Find details in ${doc.fileName}`)
                                }
                                title={`Ask ${activeCharacter.name} to search ${doc.fileName}`}
                                aria-label={`Ask ${activeCharacter.name} to search ${doc.fileName}`}
                                className="rounded px-1.5 py-0.5 text-xs font-semibold text-gold-readable underline underline-offset-2"
                              >
                                Find
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteDocument(doc.id)}
                                aria-label={`Delete ${doc.fileName}`}
                                className="p-1 text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 className="size-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Composer with Plus (+) Upload / Find Document button */}
            <form
              onSubmit={handleFormSubmit}
              className="border-t border-border bg-background/80 p-3"
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDocsPanelOpen((v) => !v)}
                  aria-label="Upload or find file or document"
                  aria-expanded={docsPanelOpen}
                  title="Upload or find documents & files"
                  className={`flex size-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                    docsPanelOpen
                      ? "border-gold bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:border-gold"
                  }`}
                >
                  <Plus className="size-4" />
                </button>
                <input
                  ref={inputRef}
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  maxLength={500}
                  aria-label="Message companion or search ZENITH materials"
                  placeholder={`Ask ${activeCharacter.name} to search files, materials, or chat...`}
                  className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  type="submit"
                  disabled={sending || !inputText.trim()}
                  aria-label="Send message to cloud companion"
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  <Send className="size-3.5" />
                  Send
                </button>
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Protected by respectful-chat moderation · Synced over Cloud SQL messaging
              </p>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
