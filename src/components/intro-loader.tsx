"use client";

import { useEffect, useId, useState } from "react";
import {
  BotanicalDefs,
  WatercolorLeaf,
  WatercolorOpenLily,
} from "@/components/botanical/lily-art";
import { PROFILE } from "@/data/profile";

// Plays on every fresh load & browser refresh (F5/Cmd+R), skips during in-app SPA navigation
let hasPlayedIntro = false;

/**
 * Pure, unhurried Botanical Monograph initial loader (~2.65s total):
 * - Uses the EXACT same LilyMark composition as the top-left landing emblem
 * - Calligraphic Pencerio signature ("Nikhil Thorat") glides across like fountain ink
 * - Solid pure white full-bleed veil (zero overlays, zero borders, zero focus-box bleed)
 */
export default function IntroLoader() {
  const uid = useId().replace(/:/g, "");
  const [phase, setPhase] = useState<"playing" | "exiting" | "done">(() =>
    hasPlayedIntro ? "done" : "playing",
  );

  useEffect(() => {
    const forceReplay =
      new URLSearchParams(window.location.search).get("intro") === "1";
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion || (hasPlayedIntro && !forceReplay)) {
      setPhase("done");
      return;
    }

    hasPlayedIntro = true;
    setPhase("playing");

    // Prevent any accidental underlying <Link> focus outline from showing during intro
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    const exitTimer = window.setTimeout(() => setPhase("exiting"), 1950);
    const doneTimer = window.setTimeout(() => setPhase("done"), 2650);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  const isExiting = phase === "exiting";

  return (
    <div
      aria-hidden="true"
      data-intro-loader
      className={`fixed inset-0 z-[9999] flex select-none items-center justify-center border-0 bg-white outline-none ring-0 shadow-none transition-opacity duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isExiting
          ? "pointer-events-none opacity-0"
          : "pointer-events-auto opacity-100"
      }`}
    >
      {/* Pure Center Composition: Exact Top-Left LilyMark Bloom + Pencerio Signature */}
      <div
        className={`relative flex flex-col items-center border-0 outline-none transition-all duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isExiting
            ? "-translate-y-4 scale-[0.98] opacity-0"
            : "translate-y-0 scale-100 opacity-100"
        }`}
      >
        <div className="relative h-[168px] w-[168px] sm:h-[196px] sm:w-[196px]">
          <svg
            viewBox="-122 -112 246 230"
            fill="none"
            className="h-full w-full overflow-visible"
          >
            <BotanicalDefs prefix={uid} />

            {/* Exact same two olive-moss leaves as top-left LilyMark */}
            <g className="intro-leaf-left">
              <WatercolorLeaf prefix={uid} x={-16} y={24} rotation={155} scale={0.62} />
            </g>
            <g className="intro-leaf-right">
              <WatercolorLeaf prefix={uid} x={14} y={22} rotation={18} scale={0.6} light />
            </g>

            {/* Exact same pinkish-orange Oriental lily as top-left LilyMark */}
            <g className="intro-lily-bloom">
              <WatercolorOpenLily tone="pinkOrange" prefix={uid} scale={0.95} />
            </g>
          </svg>
        </div>

        {/* Unhurried fountain-pen ink reveal of Pencerio signature */}
        <p className="intro-ink-reveal font-signature mt-1 px-4 py-2 text-[3.1rem] font-normal leading-[1.1] text-[var(--ink-primary)] sm:text-[3.75rem]">
          {PROFILE.name}
        </p>
      </div>
    </div>
  );
}
