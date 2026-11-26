import { sanitizeDiagnosticText } from "./zenith-logic";

export type CompanionCharacterId = "volt" | "cobalt" | "sprout" | "loop";

export type CompanionIntent =
  | "safety_block"
  | "greeting"
  | "gratitude"
  | "funny"
  | "search"
  | "conversation";

export interface CompanionMatchItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  href: string;
  actionType: "scroll" | "modal_brand" | "modal_profile" | "modal_updates" | "document";
  docId?: string;
}

export interface CompanionCharacterSpec {
  id: CompanionCharacterId;
  name: string;
  role: string;
  tagline: string;
  imageSrc: string;
  imageAlt: string;
  accentHex: string;
  badgeBgHex: string;
  // Exact 1:1 framing parameters computed from source image geometry
  crop: {
    cx: number;
    cy: number;
    boxFracW: number;
    ratioHW: number;
  };
}

export const COMPANION_CHARACTERS: CompanionCharacterSpec[] = [
  {
    id: "volt",
    name: "Volt",
    role: "Studio Navigator",
    tagline: "Sharp, cheerful, and always ready to hunt down blueprints.",
    imageSrc: "/assets/aistudio/Screenshot_2026-11-23_172233_f582fe7a.png",
    imageAlt: "Volt mascot character in yellow hoodie",
    accentHex: "#f5c418",
    badgeBgHex: "#fff3a6",
    crop: {
      cx: 0.48,
      cy: 0.41,
      boxFracW: 0.84,
      ratioHW: 460 / 307,
    },
  },
  {
    id: "cobalt",
    name: "Cobalt",
    role: "Study Companion",
    tagline: "Calm guide for deep focus, summaries, and architecture clarity.",
    imageSrc: "/assets/aistudio/Screenshot_2026-11-23_171420_6e14199c.png",
    imageAlt: "Cobalt bear mascot in blue hoodie and backwards cap",
    accentHex: "#2e6df6",
    badgeBgHex: "#dce8ff",
    crop: {
      cx: 0.571,
      cy: 0.675,
      boxFracW: 0.135,
      ratioHW: 811 / 1805,
    },
  },
  {
    id: "sprout",
    name: "Sprout",
    role: "Craft Specialist",
    tagline: "Spots system bugs, checks details, and keeps feedback clear.",
    imageSrc: "/assets/aistudio/Screenshot_2026-11-23_171437_889df430.png",
    imageAlt: "Sprout cat mascot with headphones and leaf sprout",
    accentHex: "#4ade80",
    badgeBgHex: "#181a20",
    crop: {
      cx: 0.74,
      cy: 0.38,
      boxFracW: 0.132,
      ratioHW: 817 / 1797,
    },
  },
  {
    id: "loop",
    name: "Loop",
    role: "Playful Spark",
    tagline: "Brings kinetic momentum, clean humor, and quick discoveries.",
    imageSrc: "/assets/aistudio/Screenshot_2026-11-23_171038_8aafb01d.png",
    imageAlt: "Loop sketch mascot character inside golden orbit",
    accentHex: "#ff90e8",
    badgeBgHex: "#f7cb15",
    crop: {
      cx: 0.486,
      cy: 0.525,
      boxFracW: 0.142,
      ratioHW: 912 / 1917,
    },
  },
];

export function normalizeCompanionId(value: unknown): CompanionCharacterId {
  if (
    typeof value === "string" &&
    (value === "volt" || value === "cobalt" || value === "sprout" || value === "loop")
  ) {
    return value;
  }
  return "volt";
}

export function getCompanionById(id: unknown): CompanionCharacterSpec {
  const normalized = normalizeCompanionId(id);
  return COMPANION_CHARACTERS.find((c) => c.id === normalized) ?? COMPANION_CHARACTERS[0];
}

export function getTimeOfDayGreeting(hour: number, userName?: string): {
  period: "morning" | "afternoon" | "evening";
  headline: string;
} {
  const safeHour = Number.isFinite(hour) ? Math.max(0, Math.min(23, Math.floor(hour))) : 12;
  const suffix = userName?.trim() ? `, ${userName.trim()}` : "";

  if (safeHour >= 5 && safeHour < 12) {
    return {
      period: "morning",
      headline: `Good morning${suffix}! Ready to explore fresh ideas and clean systems today?`,
    };
  }
  if (safeHour >= 12 && safeHour < 17) {
    return {
      period: "afternoon",
      headline: `Good afternoon${suffix}! Hope your session is flowing smoothly — what shall we discover?`,
    };
  }
  return {
    period: "evening",
    headline: `Good evening${suffix}! Settling into calm study or finishing a build tonight?`,
  };
}

export type SafetyCategory = "ok" | "harassment" | "sexual" | "abusive" | "self_harm";

const SAFETY_PATTERNS: { category: Exclude<SafetyCategory, "ok">; pattern: RegExp }[] = [
  {
    category: "sexual",
    pattern:
      /\b(sex|sexual|nude|nudity|porn|porno|xxx|nsfw|erotic|explicit|fetish|boobs|penis|vagina|intercourse|horny|onlyfans|stripper|masturbat\w*)\b/i,
  },
  {
    category: "self_harm",
    pattern:
      /\b(suicide|kill myself|hurt myself|self[-\s]?harm|end my life|cutting myself)\b/i,
  },
  {
    category: "harassment",
    pattern:
      /\b(kill yourself|kys|worthless piece|stalk you|doxx|harass|slur|rape|molest|threaten you|i will hurt)\b/i,
  },
  {
    category: "abusive",
    pattern:
      /\b(fuck|fucking|shit|bitch|asshole|bastard|dickhead|motherfucker|cunt|retard|idiot|moron|stupid piece of)\b/i,
  },
];

export function checkCompanionSafety(input: string): {
  safe: boolean;
  category: SafetyCategory;
  refusalMessage?: string;
} {
  const cleaned = input.trim();
  for (const rule of SAFETY_PATTERNS) {
    if (rule.pattern.test(cleaned)) {
      return {
        safe: false,
        category: rule.category,
        refusalMessage:
          "Let's keep our conversation respectful, safe, and encouraging. I can help you search ZENITH materials, share a friendly riddle, or answer questions about the platform.",
      };
    }
  }
  return { safe: true, category: "ok" };
}

export const COMPANION_FUNNY_QUESTIONS: {
  question: string;
  punchline: string;
}[] = [
  {
    question: "If rubber ducks debug backend code, what do mint hoodie frogs debug?",
    punchline: "CSS grids — because we are already experts at leaping between columns!",
  },
  {
    question: "Why did the database table break up with the unindexed query?",
    punchline: "Too much full-table scanning and not enough commitment to foreign keys.",
  },
  {
    question: "Why did the UI button bring a compass to work?",
    punchline: "It heard every layout needed a clear directional hierarchy!",
  },
  {
    question: "What is a designer's favorite kind of snack during a sprint?",
    punchline: "Clean whitespace wafers — zero clutter, 100% crisp alignment.",
  },
  {
    question: "Why do celestial astrolabes make great study partners?",
    punchline: "They never lose focus — they literally revolve around one center point!",
  },
];

export const ZENITH_SEARCH_CATALOG: CompanionMatchItem[] = [
  {
    id: "cat-arch-brief",
    title: "System Architecture Brief",
    category: "ZENITH Market · Templates",
    summary: "14-section specification covering threat modeling, PostgreSQL schema normalization, and rollback checklists.",
    href: "#market",
    actionType: "scroll",
  },
  {
    id: "cat-ui-kit",
    title: "UI Contrast & Motion Kit",
    category: "ZENITH Market · Digital Products",
    summary: "CSS design tokens across Daylight, Arctic, Midnight, Forest, and Kinetic Volt themes with WCAG AA pairs.",
    href: "#market",
    actionType: "scroll",
  },
  {
    id: "cat-study-atlas",
    title: "First-Principles Study Atlas",
    category: "ZENITH Market · Study Guides",
    summary: "6-module active recall workflow, technical design-doc reading framework, and weekly retrospectives.",
    href: "#market",
    actionType: "scroll",
  },
  {
    id: "cat-academy",
    title: "Academy Tracks & Architecture Quick Check",
    category: "Learning Hub · Academy",
    summary: "Guided Discover, Build, and Achieve pathways with live active-recall self-checks.",
    href: "#academy",
    actionType: "scroll",
  },
  {
    id: "cat-systems",
    title: "Core Systems & Craft Inspector",
    category: "Platform Studio · Architecture",
    summary: "Deep dive into the Adaptive Curriculum Engine, 3D Astrolabe Renderer, Operations Hub, and Zero-Trust Identity.",
    href: "#portfolio",
    actionType: "scroll",
  },
  {
    id: "cat-services",
    title: "Consulting, Design & Mentorship Services",
    category: "Platform Studio · Advisory",
    summary: "Architecture guidance, full-stack web engineering, and structured team mentorship.",
    href: "#services",
    actionType: "scroll",
  },
  {
    id: "cat-journal",
    title: "Journal Essays & Community Cohorts",
    category: "Learning Hub · Journal",
    summary: "Essays on disciplined study habits, visual clarity, and weekly peer project reviews.",
    href: "#journal",
    actionType: "scroll",
  },
  {
    id: "cat-brand",
    title: "ZENITH Crest & Platform Explorer",
    category: "Platform Blueprint",
    summary: "Interactive crest explorer explaining ecosystem architecture, security boundaries, and themes.",
    href: "#home",
    actionType: "modal_brand",
  },
  {
    id: "cat-profile",
    title: "Member Profile & Theme Preferences",
    category: "Account & Settings",
    summary: "Edit your profile bio, skills, learning goals, notification opt-ins, and saved theme.",
    href: "#home",
    actionType: "modal_profile",
  },
  {
    id: "cat-updates",
    title: "Release Updates & Announcements",
    category: "Cloud Announcements",
    summary: "Latest published platform releases, new theme drops, and community notes.",
    href: "#home",
    actionType: "modal_updates",
  },
  {
    id: "cat-feedback",
    title: "Feedback Intelligence Studio",
    category: "Feedback & Issue Reporting",
    summary: "Share praise, feature ideas, or bug reports with preserved sentiment and engineering issue tracking.",
    href: "#feedback",
    actionType: "scroll",
  },
  {
    id: "cat-contact",
    title: "Direct Advisory & Collaboration Form",
    category: "Contact",
    summary: "Reach the ZENITH team directly for consulting, partnerships, or mentorship inquiries.",
    href: "#contact",
    actionType: "scroll",
  },
];

export function parseCompanionDocumentText(params: {
  fileName: string;
  rawText: string;
  mimeType?: string;
}): {
  fileName: string;
  mimeType: string;
  extractedText: string;
  summary: string;
  tags: string[];
} {
  const safeName = sanitizeDiagnosticText(params.fileName || "uploaded-document.txt", 120).trim() || "uploaded-document.txt";
  const safeMime = sanitizeDiagnosticText(params.mimeType || "text/plain", 80).trim() || "text/plain";

  // Normalize printable text and strip binary control sequences
  const normalized = params.rawText
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const extractedText = sanitizeDiagnosticText(
    normalized || `Uploaded file ${safeName} (${safeMime})`,
    8000
  );

  const summary =
    extractedText.length > 180
      ? `${extractedText.slice(0, 177).trim()}...`
      : extractedText;

  const stopWords = new Set([
    "the",
    "and",
    "for",
    "with",
    "that",
    "this",
    "from",
    "into",
    "your",
    "have",
    "will",
    "about",
    "uploaded",
    "document",
    "file",
  ]);
  const words = `${safeName} ${extractedText}`
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w));

  const tags = Array.from(new Set(words)).slice(0, 10);

  return {
    fileName: safeName,
    mimeType: safeMime,
    extractedText,
    summary,
    tags,
  };
}

export function searchZenithMaterials(
  query: string,
  extraItems: CompanionMatchItem[] = []
): CompanionMatchItem[] {
  const combined = [...extraItems, ...ZENITH_SEARCH_CATALOG];
  const tokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !["the", "for", "and", "can", "you", "find", "search", "me", "any", "show", "where", "is", "are", "how", "what", "about", "with", "help", "file", "files", "document", "documents", "doc", "docs", "uploaded"].includes(t));

  if (tokens.length === 0) {
    return combined.slice(0, 4);
  }

  const scored = combined
    .map((item) => {
      const haystack = `${item.title} ${item.category} ${item.summary}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (item.title.toLowerCase().includes(tok)) score += 3;
        else if (haystack.includes(tok)) score += 1;
      }
      if (item.actionType === "document" && score > 0) {
        score += 2;
      }
      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 4).map((entry) => entry.item);
}

export function classifyCompanionIntent(message: string): CompanionIntent {
  const safety = checkCompanionSafety(message);
  if (!safety.safe) return "safety_block";

  const lower = message.toLowerCase();
  if (/\b(thank|thanks|thx|grateful|appreciate|ty)\b/.test(lower)) {
    return "gratitude";
  }
  if (/\b(joke|funny|laugh|riddle|puzzle|humor|humour|quiz me|entertain)\b/.test(lower)) {
    return "funny";
  }
  if (/\b(good\s*(morning|afternoon|evening|night)|hello|hi+|hey+|greetings)\b/.test(lower)) {
    return "greeting";
  }
  if (
    /\b(find|search|where|material|materials|resource|resources|guide|guides|template|templates|blueprint|academy|market|journal|essay|theme|themes|profile|feedback|contact|update|updates|announcement|announcements|file|files|doc|docs|document|documents|upload|uploaded)\b/.test(
      lower
    )
  ) {
    return "search";
  }
  return "conversation";
}

export function buildCompanionReply(params: {
  message: string;
  characterId: CompanionCharacterId;
  hour: number;
  userName?: string;
  extraItems?: CompanionMatchItem[];
  funnyIndex?: number;
}): {
  safe: boolean;
  intent: CompanionIntent;
  reply: string;
  matches: CompanionMatchItem[];
} {
  const cleanMessage = sanitizeDiagnosticText(params.message, 500);
  const safety = checkCompanionSafety(cleanMessage);
  if (!safety.safe) {
    return {
      safe: false,
      intent: "safety_block",
      reply: safety.refusalMessage ?? "Let's keep our chat respectful and safe.",
      matches: [],
    };
  }

  const character = getCompanionById(params.characterId);
  const intent = classifyCompanionIntent(cleanMessage);
  const greeting = getTimeOfDayGreeting(params.hour, params.userName);

  if (intent === "greeting") {
    const lower = cleanMessage.toLowerCase();
    const explicitPeriod = lower.includes("morning")
      ? getTimeOfDayGreeting(9, params.userName)
      : lower.includes("afternoon")
        ? getTimeOfDayGreeting(14, params.userName)
        : lower.includes("evening") || lower.includes("night")
          ? getTimeOfDayGreeting(19, params.userName)
          : greeting;
    return {
      safe: true,
      intent,
      reply: `${explicitPeriod.headline} I am ${character.name}, your ${character.role}. Ask me to find study materials, switch themes, or share a clean funny riddle!`,
      matches: [],
    };
  }

  if (intent === "gratitude") {
    return {
      safe: true,
      intent,
      reply: `You are very welcome${params.userName ? `, ${params.userName}` : ""}! Thank you for exploring ZENITH with me — anytime you want materials, architecture briefs, or a smile, just tap my card.`,
      matches: [],
    };
  }

  if (intent === "funny") {
    const idx =
      typeof params.funnyIndex === "number"
        ? Math.abs(params.funnyIndex) % COMPANION_FUNNY_QUESTIONS.length
        : Math.abs(cleanMessage.length + params.hour) % COMPANION_FUNNY_QUESTIONS.length;
    const item = COMPANION_FUNNY_QUESTIONS[idx];
    return {
      safe: true,
      intent,
      reply: `${item.question} ${item.punchline}`,
      matches: [],
    };
  }

  if (intent === "search") {
    const matches = searchZenithMaterials(cleanMessage, params.extraItems);
    if (matches.length > 0) {
      return {
        safe: true,
        intent,
        reply: `${character.name} found ${matches.length} matching ZENITH ${matches.length === 1 ? "material" : "materials"} synced for you below. Click any card to jump straight there:`,
        matches,
      };
    }
    return {
      safe: true,
      intent,
      reply: `I searched the entire ZENITH catalog, and here are our top curated blueprints and learning tracks to explore:`,
      matches: ZENITH_SEARCH_CATALOG.slice(0, 3),
    };
  }

  // General conversation: check if any catalog terms still match gently
  const subtleMatches = searchZenithMaterials(cleanMessage, params.extraItems);
  const hasSpecificMatch = cleanMessage.trim().split(/\s+/).length >= 1 && subtleMatches.length > 0 && !/^(ok|cool|nice|yes|no|sure)$/i.test(cleanMessage.trim());

  if (hasSpecificMatch && cleanMessage.length > 3) {
    return {
      safe: true,
      intent: "search",
      reply: `${character.name} checked our cloud index and pulled up helpful ZENITH materials related to "${cleanMessage.slice(0, 60)}":`,
      matches: subtleMatches.slice(0, 3),
    };
  }

  return {
    safe: true,
    intent: "conversation",
    reply: `${greeting.headline} You can ask me to search blueprints & Academy guides, say thank you, or tap "Funny Question" for a quick lighthearted riddle!`,
    matches: [],
  };
}
