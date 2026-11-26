"use client";

import { useState } from "react";
import type { CompanionCharacterSpec } from "@/lib/companion-logic";

export function CompanionAvatar({
  character,
  sizeClass = "size-11",
  roundedClass = "rounded-full",
  decorative = false,
}: {
  character: CompanionCharacterSpec;
  sizeClass?: string;
  roundedClass?: string;
  decorative?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const widthPct = 100 / character.crop.boxFracW;
  const leftPct = 50 - character.crop.cx * widthPct;
  const topPct = 50 - character.crop.cy * widthPct * character.crop.ratioHW;

  return (
    <span
      aria-hidden={decorative || undefined}
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-border ${sizeClass} ${roundedClass}`}
      style={{ backgroundColor: character.badgeBgHex }}
    >
      {!imgFailed ? (
        <img
          src={character.imageSrc}
          alt={decorative ? "" : character.imageAlt}
          referrerPolicy="no-referrer"
          loading="eager"
          onError={() => setImgFailed(true)}
          className="pointer-events-none absolute max-w-none select-none"
          style={{
            width: `${widthPct.toFixed(2)}%`,
            height: "auto",
            left: `${leftPct.toFixed(2)}%`,
            top: `${topPct.toFixed(2)}%`,
          }}
        />
      ) : (
        <span
          className="font-display text-sm font-bold text-foreground"
          aria-hidden="true"
        >
          {character.name.slice(0, 2).toUpperCase()}
        </span>
      )}
    </span>
  );
}
