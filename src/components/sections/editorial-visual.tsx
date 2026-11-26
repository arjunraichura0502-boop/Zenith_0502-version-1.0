import {
  BookOpen,
  Brain,
  Code2,
  GraduationCap,
  Lightbulb,
  Users,
} from "lucide-react";

const visualData = {
  reading: {
    label: "Knowledge begins with curiosity",
    className: "bg-[#e9f0ea]",
    Icon: BookOpen,
    accent: "bg-[#b7cdbc]",
    detail: "READ · REFLECT · DISCOVER",
  },
  digital: {
    label: "Technology makes ideas tangible",
    className: "bg-[#e8eff7]",
    Icon: Code2,
    accent: "bg-[#b6cada]",
    detail: "BUILD · TEST · ITERATE",
  },
  collaboration: {
    label: "Better ideas grow together",
    className: "bg-[#dce8e2]",
    Icon: Users,
    accent: "bg-[#b4cfc1]",
    detail: "SHARE · SUPPORT · GROW",
  },
  achievement: {
    label: "Progress deserves to be celebrated",
    className: "bg-[#f0eadf]",
    Icon: GraduationCap,
    accent: "bg-[#d8cbb4]",
    detail: "PRACTICE · PERSIST · ACHIEVE",
  },
  intelligence: {
    label: "Curiosity, supported by intelligence",
    className: "bg-[#e5edf2]",
    Icon: Brain,
    accent: "bg-[#b7cad6]",
    detail: "ASK · UNDERSTAND · APPLY",
  },
  creativity: {
    label: "Make space for the unexpected",
    className: "bg-[#f1eee5]",
    Icon: Lightbulb,
    accent: "bg-[#d8c9a5]",
    detail: "IMAGINE · CREATE · SHARE",
  },
} as const;

type VisualVariant = keyof typeof visualData;

export function EditorialVisual({ variant }: { variant: VisualVariant }) {
  const visual = visualData[variant];
  const Icon = visual.Icon;

  return (
    <div
      role="img"
      aria-label={visual.label}
      className={`group relative min-h-72 overflow-hidden rounded-2xl border border-white/70 p-8 shadow-sm ${visual.className}`}
    >
      <div className="absolute -right-10 -top-10 size-48 rounded-full border-[24px] border-white/40 transition-transform duration-700 group-hover:scale-110" />
      <div className="absolute -bottom-16 -left-12 size-48 rounded-full border border-white/60" />
      <div className={`absolute right-10 top-12 flex size-20 items-center justify-center rounded-full ${visual.accent} text-foreground shadow-sm transition-transform duration-500 group-hover:-translate-y-2`}>
        <Icon className="size-9" strokeWidth={1.4} />
      </div>
      <div className="relative flex h-full min-h-56 flex-col justify-between">
        <p className="max-w-[12rem] font-display text-3xl leading-tight text-foreground/85">
          {visual.label}
        </p>
        <div>
          <div className="mb-3 h-px w-16 bg-foreground/25" />
          <p className="text-[10px] font-semibold tracking-[0.28em] text-foreground/60">
            {visual.detail}
          </p>
        </div>
      </div>
    </div>
  );
}
