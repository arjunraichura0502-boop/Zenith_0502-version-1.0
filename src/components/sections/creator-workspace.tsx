"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  CircleDollarSign,
  Heart,
  LayoutDashboard,
  MessageCircle,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Search,
  Share2,
  ShoppingBag,
  Sparkles,
  Target,
  Users,
  Volume2,
  VolumeX,
  WandSparkles,
} from "lucide-react";
import { CompanionAvatar } from "@/components/companion/companion-avatar";
import { COMPANION_CHARACTERS, getCompanionById, type CompanionCharacterId } from "@/lib/companion-logic";

type WorkspaceView = "overview" | "portfolio" | "learn" | "audio" | "earn";

const NAV_ITEMS: { id: WorkspaceView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "All-in-One Feed", icon: LayoutDashboard },
  { id: "portfolio", label: "Portfolio & Brand", icon: BriefcaseBusiness },
  { id: "learn", label: "Courses & Learn", icon: BookOpen },
  { id: "audio", label: "Music & Audio", icon: WandSparkles },
  { id: "earn", label: "Earn, Affiliate & Ads", icon: CircleDollarSign },
];

const POSTS = [
  { id: 1, character: "sprout" as const, name: "Sprout", role: "Craft Specialist", text: "Small details compound. Today I refined the first screen of my portfolio and the whole story became clearer.", tag: "Project update", likes: 24, comments: 6, tone: "bg-emerald-400/10" },
  { id: 2, character: "cobalt" as const, name: "Cobalt", role: "Study Companion", text: "A useful reminder for the week: progress is not measured by how much you consume, but by what you can explain and apply.", tag: "Mindset", likes: 41, comments: 9, tone: "bg-cyan-400/10" },
  { id: 3, character: "loop" as const, name: "Loop", role: "Playful Spark", text: "New creator resource drop: a compact case-study canvas for showing the thinking behind the work, not just the final screenshot.", tag: "Resource", likes: 18, comments: 3, tone: "bg-pink-400/10" },
];

const COURSES = [
  { title: "Build Your Creator System", meta: "6 lessons · 42 min", progress: 72, color: "bg-cyan-400" },
  { title: "Case Studies That Connect", meta: "4 lessons · 28 min", progress: 34, color: "bg-amber-300" },
  { title: "The Focused Creative Practice", meta: "8 lessons · 1 hr 10 min", progress: 12, color: "bg-emerald-400" },
];

const TRACKS = [
  { label: "Clicks", value: "12,840", change: "+18.4%", color: "bg-cyan-400" },
  { label: "Conversions", value: "486", change: "+9.2%", color: "bg-amber-300" },
  { label: "Commission", value: "$3,240", change: "+24.8%", color: "bg-emerald-400" },
];

function ProgressBar({ value, color = "bg-white" }: { value: number; color?: string }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
    </div>
  );
}

function AudioDock() {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(38);
  const [volume, setVolume] = useState(72);

  useEffect(() => {
    const storedPlaying = window.localStorage.getItem("zenith_audio_playing");
    const storedProgress = window.localStorage.getItem("zenith_audio_progress");
    if (storedPlaying) setPlaying(storedPlaying === "true");
    if (storedProgress) setProgress(Number(storedProgress));
  }, []);

  useEffect(() => {
    window.localStorage.setItem("zenith_audio_playing", String(playing));
    window.localStorage.setItem("zenith_audio_progress", String(progress));
  }, [playing, progress]);

  useEffect(() => {
    if (!playing) return;
    const interval = window.setInterval(() => setProgress((value) => (value >= 100 ? 0 : value + 1)), 1000);
    return () => window.clearInterval(interval);
  }, [playing]);

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0B0C10]/95 px-4 py-3 backdrop-blur-xl sm:px-6">
      <div className="mx-auto flex max-w-[1600px] items-center gap-3 sm:gap-5">
        <CompanionAvatar character={getCompanionById("loop")} sizeClass="size-10 sm:size-11" roundedClass="rounded-lg" decorative />
        <div className="hidden min-w-0 w-40 sm:block">
          <p className="truncate text-sm font-semibold text-white">Make Space for Better Work</p>
          <p className="truncate text-xs text-white/45">ZENITH Field Notes</p>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Previous track" className="hidden size-8 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white sm:flex">‹</button>
          <button type="button" onClick={() => setPlaying((value) => !value)} aria-label={playing ? "Pause track" : "Play track"} className="flex size-9 items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-105">
            {playing ? <Pause className="size-4" /> : <Play className="ml-0.5 size-4" />}
          </button>
          <button type="button" aria-label="Next track" className="hidden size-8 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white sm:flex">›</button>
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex items-center gap-1">
            {Array.from({ length: 32 }, (_, index) => (
              <span key={index} className={`h-3 flex-1 rounded-full ${index / 32 < progress / 100 ? "bg-white" : "bg-white/15"}`} style={{ height: `${8 + ((index * 7) % 12)}px` }} />
            ))}
          </div>
          <input aria-label="Seek audio" type="range" min="0" max="100" value={progress} onChange={(event) => setProgress(Number(event.target.value))} className="h-1 w-full accent-white" />
        </div>
        <span className="hidden text-xs tabular-nums text-white/45 md:block">02:18 / 05:42</span>
        <div className="hidden items-center gap-2 lg:flex">
          <button type="button" onClick={() => setMuted((value) => !value)} aria-label={muted ? "Unmute" : "Mute"} className="text-white/60 hover:text-white">{muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}</button>
          <input aria-label="Volume" type="range" min="0" max="100" value={muted ? 0 : volume} onChange={(event) => { setVolume(Number(event.target.value)); setMuted(false); }} className="w-20 accent-white" />
        </div>
      </div>
    </div>
  );
}

function WorkspaceHeader({ activeCharacter, onCharacterChange }: { activeCharacter: CompanionCharacterId; onCharacterChange: (id: CompanionCharacterId) => void }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-8">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/40">ZENITH / Creator OS</p>
        <h1 className="mt-1 font-display text-xl font-medium tracking-tight text-white sm:text-2xl">Your creative practice, in motion.</h1>
      </div>
      <div className="flex items-center gap-2">
        {COMPANION_CHARACTERS.map((character) => (
          <button key={character.id} type="button" onClick={() => onCharacterChange(character.id)} aria-label={`Set ${character.name} as workspace guide`} aria-pressed={activeCharacter === character.id} className={`rounded-full p-0.5 transition-all ${activeCharacter === character.id ? "bg-white" : "opacity-45 hover:opacity-100"}`}>
            <CompanionAvatar character={character} sizeClass="size-8" decorative />
          </button>
        ))}
        <button type="button" className="ml-2 flex size-9 items-center justify-center rounded-full border border-white/15 text-white/60 hover:border-white/40 hover:text-white" aria-label="Open creator profile"><Plus className="size-4" /></button>
      </div>
    </header>
  );
}

function Overview() {
  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#15171E] p-6 sm:p-8">
        <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-amber-300/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-amber-300">Daily mindset spark</p>
            <h2 className="mt-3 max-w-lg font-display text-3xl leading-tight text-white sm:text-5xl">Make the work visible, then make it better.</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/55">Your next step does not need to be perfect. It needs to be clear enough to begin.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-black hover:bg-white/85">Start a focus session</button>
              <button type="button" className="rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:border-white/40">Write a reflection</button>
            </div>
          </div>
          <div className="flex items-end gap-3">
            <CompanionAvatar character={getCompanionById("volt")} sizeClass="size-20 sm:size-24" roundedClass="rounded-2xl" decorative />
            <div className="rounded-xl border border-amber-300/20 bg-amber-300/10 px-3 py-2 text-xs text-amber-100">Volt says: one small win counts.</div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="space-y-4">
          <div className="flex items-center justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/35">Community feed</p><h2 className="mt-1 text-xl font-semibold text-white">All-in-One Feed</h2></div><button type="button" className="rounded-lg border border-white/10 px-3 py-2 text-xs text-white/65 hover:border-white/30 hover:text-white">Following <ChevronRight className="ml-1 inline size-3" /></button></div>
          {POSTS.map((post) => <article key={post.id} className={`rounded-2xl border border-white/10 ${post.tone} bg-[#111319] p-5`}><div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><CompanionAvatar character={getCompanionById(post.character)} sizeClass="size-10" roundedClass="rounded-xl" /><div><p className="text-sm font-semibold text-white">{post.name}</p><p className="text-xs text-white/40">{post.role} · 2h</p></div></div><button type="button" aria-label="More post options" className="text-white/35 hover:text-white"><MoreHorizontal className="size-5" /></button></div><p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75">{post.text}</p><span className="mt-4 inline-flex rounded-full border border-white/10 px-2.5 py-1 text-[10px] uppercase tracking-wider text-white/45">{post.tag}</span><div className="mt-4 flex items-center gap-5 border-t border-white/10 pt-3 text-xs text-white/45"><button type="button" className="inline-flex items-center gap-1.5 hover:text-white"><Heart className="size-4" /> {post.likes}</button><button type="button" className="inline-flex items-center gap-1.5 hover:text-white"><MessageCircle className="size-4" /> {post.comments}</button><button type="button" className="inline-flex items-center gap-1.5 hover:text-white"><Share2 className="size-4" /> Share</button></div></article>)}
        </section>
        <aside className="space-y-4"><div className="rounded-2xl border border-white/10 bg-[#111319] p-5"><div className="flex items-center justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">Today</p><h3 className="mt-1 font-semibold text-white">Your momentum</h3></div><Target className="size-5 text-amber-300" /></div><div className="mt-5 flex items-center gap-4"><div className="relative flex size-20 items-center justify-center rounded-full" style={{ background: "conic-gradient(#34d399 0deg 252deg, rgba(255,255,255,.08) 252deg)" }}><div className="flex size-14 items-center justify-center rounded-full bg-[#111319] text-lg font-semibold text-white">70%</div></div><div><p className="text-sm font-semibold text-white">On a good rhythm</p><p className="mt-1 text-xs leading-relaxed text-white/45">3 of 4 weekly goals in motion.</p></div></div></div><div className="rounded-2xl border border-white/10 bg-[#111319] p-5"><p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">Trending links</p><div className="mt-4 space-y-3"><div className="flex items-center gap-3"><CompanionAvatar character={getCompanionById("cobalt")} sizeClass="size-9" roundedClass="rounded-lg" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-white">The creator systems kit</p><p className="text-xs text-white/40">Digital product · $24</p></div><button type="button" className="text-white/40 hover:text-white" aria-label="Copy product link"><Share2 className="size-4" /></button></div><div className="flex items-center gap-3"><CompanionAvatar character={getCompanionById("sprout")} sizeClass="size-9" roundedClass="rounded-lg" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-white">Focus desk essentials</p><p className="text-xs text-white/40">Creator tools · Sponsored</p></div><ShoppingBag className="size-4 text-emerald-400" /></div></div></div></aside>
      </div>
    </div>
  );
}

function Portfolio() {
  return <div className="space-y-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/35">Public profile</p><h2 className="mt-1 font-display text-3xl text-white sm:text-4xl">A clearer story for your work.</h2></div><button type="button" className="inline-flex items-center gap-2 self-start rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-black"><WandSparkles className="size-4" /> Edit portfolio</button></div><div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111319]"><div className="h-36 bg-[linear-gradient(115deg,#20242d,#0b0c10_55%,#1f2520)]" /><div className="px-5 pb-6 sm:px-8"><div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div className="flex items-end gap-4"><CompanionAvatar character={getCompanionById("sprout")} sizeClass="size-20" roundedClass="rounded-2xl" /><div><h3 className="text-xl font-semibold text-white">Your Creator Profile</h3><p className="text-sm text-white/45">Designer, builder, lifelong learner</p></div></div><span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1.5 text-xs text-emerald-300">Profile 82% complete</span></div><p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/65">Use your profile to show how you think, what you are learning, and the work you are proud to share.</p><div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><p className="text-xs text-white/40">Featured projects</p><p className="mt-1 text-2xl font-semibold text-white">04</p></div><div className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><p className="text-xs text-white/40">Skills listed</p><p className="mt-1 text-2xl font-semibold text-white">12</p></div><div className="rounded-xl border border-white/10 bg-white/[0.03] p-4"><p className="text-xs text-white/40">Profile visits</p><p className="mt-1 text-2xl font-semibold text-white">1,284</p></div></div></div></div><div className="grid gap-4 md:grid-cols-3"><div className="rounded-2xl border border-white/10 bg-[#111319] p-5 md:col-span-2"><div className="flex items-center justify-between"><h3 className="font-semibold text-white">Featured work</h3><button type="button" className="text-xs text-white/45 hover:text-white">Manage projects</button></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-white/10 bg-cyan-400/10 p-4"><p className="text-xs text-cyan-200/70">Case study 01</p><h4 className="mt-8 text-lg font-semibold text-white">A calmer way to learn</h4><p className="mt-1 text-xs text-white/45">Product design · 2026</p></div><div className="rounded-xl border border-white/10 bg-amber-300/10 p-4"><p className="text-xs text-amber-100/70">Case study 02</p><h4 className="mt-8 text-lg font-semibold text-white">Making systems visible</h4><p className="mt-1 text-xs text-white/45">Brand strategy · 2026</p></div></div></div><div className="rounded-2xl border border-white/10 bg-[#111319] p-5"><h3 className="font-semibold text-white">Brand showcase</h3><div className="mt-4 space-y-2 text-sm text-white/60"><div className="flex items-center justify-between"><span>Bio & positioning</span><Check className="size-4 text-emerald-400" /></div><div className="flex items-center justify-between"><span>Professional links</span><Check className="size-4 text-emerald-400" /></div><div className="flex items-center justify-between"><span>Cover image</span><span className="text-amber-300">Next</span></div></div></div></div></div>;
}

function Learn() {
  return <div className="space-y-6"><div><p className="font-mono text-[10px] uppercase tracking-[0.24em] text-cyan-300/70">Education & progress</p><h2 className="mt-1 font-display text-3xl text-white sm:text-4xl">Continue learning with intention.</h2></div><div className="grid gap-4 lg:grid-cols-3">{COURSES.map((course) => <article key={course.title} className="rounded-2xl border border-white/10 bg-[#111319] p-5"><div className={`flex h-28 items-end rounded-xl ${course.color}/10 p-4`}><CompanionAvatar character={getCompanionById(course.color === "bg-cyan-400" ? "cobalt" : course.color === "bg-amber-300" ? "volt" : "sprout")} sizeClass="size-14" roundedClass="rounded-xl" /></div><p className="mt-4 text-xs text-white/40">{course.meta}</p><h3 className="mt-1 text-lg font-semibold text-white">{course.title}</h3><div className="mt-5 flex items-center justify-between text-xs text-white/45"><span>{course.progress}% complete</span><button type="button" className="font-semibold text-white hover:text-cyan-300">Continue</button></div><div className="mt-2"><ProgressBar value={course.progress} color={course.color} /></div></article>)}</div><div className="grid gap-4 lg:grid-cols-2"><div className="rounded-2xl border border-white/10 bg-[#111319] p-5"><div className="flex items-center gap-3"><BookOpen className="size-5 text-cyan-300" /><div><h3 className="font-semibold text-white">Reader Mode</h3><p className="text-xs text-white/40">A focused surface for notes and active recall.</p></div></div><div className="mt-5 rounded-xl bg-[#F2F2F0] p-5 text-[#111111]"><p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6F6F6F]">Lesson 03 / Build</p><h4 className="mt-3 font-display text-2xl">Make the next concept explainable.</h4><p className="mt-3 text-sm leading-relaxed text-[#6F6F6F]">Write one sentence in your own words, then connect it to a project you can actually make.</p><button type="button" className="mt-5 rounded-lg bg-[#111111] px-4 py-2 text-xs font-semibold text-white">Open focused reader</button></div></div><div className="rounded-2xl border border-white/10 bg-[#111319] p-5"><div className="flex items-center justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">Weekly streak</p><h3 className="mt-1 text-2xl font-semibold text-white">12 days</h3></div><Sparkles className="size-6 text-amber-300" /></div><div className="mt-6 grid grid-cols-7 gap-2">{Array.from({ length: 28 }, (_, index) => <div key={index} className={`aspect-square rounded-md ${index < 19 ? "bg-amber-300" : index === 19 ? "bg-amber-300/45" : "bg-white/10"}`} />)}</div><p className="mt-4 text-xs text-white/45">You are 3 focused sessions away from your next milestone.</p></div></div></div>;
}

function AudioView() {
  return <div className="space-y-6"><div><p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/35">Music & audio</p><h2 className="mt-1 font-display text-3xl text-white sm:text-4xl">Soundtrack the session.</h2></div><div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]"><div className="rounded-2xl border border-white/10 bg-[#111319] p-6"><div className="flex flex-col gap-6 sm:flex-row sm:items-center"><CompanionAvatar character={getCompanionById("loop")} sizeClass="size-40" roundedClass="rounded-2xl" decorative /><div><p className="font-mono text-xs uppercase tracking-[0.2em] text-pink-300/70">Now playing</p><h3 className="mt-2 font-display text-3xl text-white">Make Space for Better Work</h3><p className="mt-2 text-sm text-white/45">ZENITH Field Notes · Episode 04</p><div className="mt-6 flex items-center gap-2"><span className="h-10 w-1 rounded-full bg-pink-300" /><span className="h-16 w-1 rounded-full bg-pink-300/70" /><span className="h-7 w-1 rounded-full bg-pink-300/50" /><span className="h-12 w-1 rounded-full bg-pink-300/80" /><span className="h-20 w-1 rounded-full bg-pink-300" /><span className="h-9 w-1 rounded-full bg-pink-300/60" /><span className="h-14 w-1 rounded-full bg-pink-300/80" /></div></div></div></div><div className="rounded-2xl border border-white/10 bg-[#111319] p-6"><div className="flex items-center justify-between"><h3 className="font-semibold text-white">Your queue</h3><button type="button" className="text-xs text-white/45 hover:text-white">Clear</button></div><div className="mt-4 space-y-3">{["A slower morning", "Build notes: episode 02", "Focus without friction"].map((track, index) => <div key={track} className="flex items-center gap-3 rounded-xl border border-white/10 p-3"><span className="font-mono text-xs text-white/30">0{index + 1}</span><CompanionAvatar character={getCompanionById(index === 0 ? "cobalt" : index === 1 ? "sprout" : "volt")} sizeClass="size-9" roundedClass="rounded-lg" decorative /><div className="min-w-0 flex-1"><p className="truncate text-sm text-white">{track}</p><p className="text-xs text-white/35">ZENITH Audio</p></div><button type="button" aria-label={`Play ${track}`} className="text-white/50 hover:text-white"><Play className="size-4" /></button></div>)}</div></div></div></div>;
}

function Earn() {
  const [period, setPeriod] = useState("30 days");
  return <div className="space-y-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300/70">Creator revenue</p><h2 className="mt-1 font-display text-3xl text-white sm:text-4xl">Know what is working.</h2></div><div className="flex rounded-lg border border-white/10 p-1">{["7 days", "30 days", "90 days"].map((item) => <button key={item} type="button" onClick={() => setPeriod(item)} className={`rounded-md px-3 py-1.5 text-xs ${period === item ? "bg-white text-black" : "text-white/45 hover:text-white"}`}>{item}</button>)}</div></div><div className="grid gap-4 md:grid-cols-3">{TRACKS.map((track) => <div key={track.label} className="rounded-2xl border border-white/10 bg-[#111319] p-5"><div className={`mb-5 size-2 rounded-full ${track.color}`} /><p className="text-xs text-white/40">{track.label} · {period}</p><p className="mt-1 text-2xl font-semibold text-white">{track.value}</p><p className="mt-2 text-xs text-emerald-300">{track.change} vs previous period</p></div>)}</div><div className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]"><div className="rounded-2xl border border-white/10 bg-[#111319] p-5"><div className="flex items-center justify-between"><div><h3 className="font-semibold text-white">Earnings timeline</h3><p className="mt-1 text-xs text-white/40">Verified demonstration data</p></div><BarChart3 className="size-5 text-emerald-300" /></div><div className="mt-8 flex h-48 items-end gap-2">{[32, 48, 35, 58, 45, 72, 64, 82, 55, 76, 92, 68, 86, 100].map((height, index) => <div key={index} className="group flex flex-1 flex-col justify-end gap-2"><div className="rounded-t-md bg-emerald-400/70 transition-colors group-hover:bg-emerald-300" style={{ height: `${height}%` }} /><span className="font-mono text-[9px] text-white/25">{index + 1}</span></div>)}</div></div><div className="rounded-2xl border border-white/10 bg-[#111319] p-5"><h3 className="font-semibold text-white">Sponsored Brand Partner</h3><div className="mt-4 rounded-xl border border-amber-300/20 bg-amber-300/10 p-4"><div className="flex items-center gap-3"><CompanionAvatar character={getCompanionById("volt")} sizeClass="size-10" roundedClass="rounded-lg" decorative /><div><p className="text-sm font-semibold text-white">Studio tools collection</p><p className="text-xs text-amber-100/60">Advertisement · Active</p></div></div><p className="mt-4 text-xs leading-relaxed text-white/55">Share a transparent placement preview with your audience before publishing.</p><button type="button" className="mt-4 w-full rounded-lg border border-amber-300/25 px-3 py-2 text-xs font-semibold text-amber-100 hover:bg-amber-300/10">Review campaign</button></div></div></div></div>;
}

export function CreatorWorkspace() {
  const [view, setView] = useState<WorkspaceView>("overview");
  const [activeCharacter, setActiveCharacter] = useState<CompanionCharacterId>("volt");
  const [searchOpen, setSearchOpen] = useState(false);
  const activeNav = useMemo(() => NAV_ITEMS.find((item) => item.id === view), [view]);

  return (
    <main className="min-h-screen bg-[#0B0C10] pb-24 text-white selection:bg-white selection:text-black">
      <div className="mx-auto flex max-w-[1800px]">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-white/10 p-5 lg:flex"><div className="flex items-center gap-3 border-b border-white/10 pb-6"><span className="flex size-9 items-center justify-center rounded-lg bg-white text-sm font-bold text-black">Z</span><div><p className="font-display text-sm font-semibold tracking-[0.18em]">ZENITH</p><p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/35">Creator OS</p></div></div><div className="mt-6 flex items-center gap-3 rounded-xl bg-white/[0.05] p-3"><CompanionAvatar character={getCompanionById(activeCharacter)} sizeClass="size-9" roundedClass="rounded-lg" decorative /><div className="min-w-0"><p className="truncate text-xs font-semibold text-white">Your workspace</p><p className="truncate text-[10px] text-white/40">Ready to create</p></div></div><nav className="mt-7 flex flex-1 flex-col gap-1">{NAV_ITEMS.map((item) => { const Icon = item.icon; return <button key={item.id} type="button" onClick={() => setView(item.id)} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${view === item.id ? "bg-white text-black" : "text-white/50 hover:bg-white/[0.06] hover:text-white"}`}><Icon className="size-4" />{item.label}</button>; })}</nav><div className="border-t border-white/10 pt-4"><button type="button" onClick={() => setSearchOpen((value) => !value)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/50 hover:bg-white/[0.06] hover:text-white"><Search className="size-4" />Search workspace</button><button type="button" className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/50 hover:bg-white/[0.06] hover:text-white"><Users className="size-4" />Community settings</button></div></aside>
        <div className="min-w-0 flex-1"><WorkspaceHeader activeCharacter={activeCharacter} onCharacterChange={setActiveCharacter} /><div className="border-b border-white/10 px-5 py-3 lg:hidden"><div className="flex gap-2 overflow-x-auto">{NAV_ITEMS.map((item) => <button key={item.id} type="button" onClick={() => setView(item.id)} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs ${view === item.id ? "bg-white text-black" : "border border-white/10 text-white/55"}`}>{item.label}</button>)}</div></div>{searchOpen ? <div className="border-b border-white/10 px-5 py-3 sm:px-8"><div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2"><Search className="size-4 text-white/40" /><input autoFocus className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30" placeholder="Search your workspace..." /></div></div> : null}<div className="p-5 sm:p-8">{activeNav ? <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/25">Workspace / {activeNav.label}</p> : null}{view === "overview" ? <Overview /> : null}{view === "portfolio" ? <Portfolio /> : null}{view === "learn" ? <Learn /> : null}{view === "audio" ? <AudioView /> : null}{view === "earn" ? <Earn /> : null}</div></div>
      </div>
      <AudioDock />
    </main>
  );
}
