"use client";

import { useEffect, useState } from "react";
import { ArrowUp02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/icon";
import { getLenis } from "@/lib/scroll";

const RING_RADIUS = 20;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function ScrollUp() {
  const [isVisible, setIsVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const scrollY = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(
        docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0,
      );
      setIsVisible(scrollY > 420);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const scrollToTop = () => {
    if (!isVisible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo({ top: 0 });
      return;
    }
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.2 });
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll back to top"
      aria-hidden={!isVisible}
      tabIndex={isVisible ? 0 : -1}
      className={`
        group fixed right-5 bottom-5 z-50 flex h-11 w-11 cursor-pointer items-center justify-center
        rounded-full bg-white/92 text-[var(--ink-body)] shadow-[0_8px_22px_-8px_rgba(10,10,10,0.22)]
        ring-1 ring-[var(--border-subtle)] backdrop-blur-sm
        transition-all duration-300 ease-out hover:text-[var(--ink-primary)] active:scale-95
        sm:right-7 sm:bottom-7
        ${
          isVisible
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0"
        }
      `}
    >
      <svg
        viewBox="0 0 46 46"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
      >
        <circle
          cx="23"
          cy="23"
          r={RING_RADIUS}
          fill="none"
          stroke="rgba(10,10,10,0.08)"
          strokeWidth="1.5"
        />
        <circle
          cx="23"
          cy="23"
          r={RING_RADIUS}
          fill="none"
          stroke="var(--ink-primary)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-100 ease-out"
        />
      </svg>

      <Icon
        icon={ArrowUp02Icon}
        size={16}
        className="relative transition-transform duration-200 ease-out group-hover:-translate-y-0.5"
      />
    </button>
  );
}
