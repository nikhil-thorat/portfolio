"use client";

import { memo, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight01Icon,
  Copy01Icon,
  Mail01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/icon";
import { PROFILE } from "@/data/profile";

const EMAIL = PROFILE.email;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const SplitEmailText = memo(function SplitEmailText() {
  return (
    <span
      data-split
      className="font-display block w-full whitespace-nowrap text-[8.05cqw] font-normal leading-[1.08] tracking-[-0.022em] text-[var(--ink-primary)]"
    >
      {EMAIL}
    </span>
  );
});

function RollingDigit({ value }: { value: number }) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-block h-[1.18em] w-[0.62em] overflow-hidden align-bottom"
    >
      <span
        style={{ transform: `translate3d(0, -${value * 10}%, 0)` }}
        className="flex flex-col transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none"
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            className="flex h-[1.18em] items-center justify-center leading-none"
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

function getPuneTimeString() {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());
}

function RollingPuneClock() {
  const [timeStr, setTimeStr] = useState<string>("");

  useEffect(() => {
    setTimeStr(getPuneTimeString());
    const id = window.setInterval(() => setTimeStr(getPuneTimeString()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!timeStr) {
    return (
      <span className="text-[0.8125rem] font-normal text-[var(--ink-muted)]">
        {PROFILE.location}
      </span>
    );
  }

  return (
    <p
      aria-label={`${PROFILE.location}, ${timeStr} IST`}
      className="inline-flex items-center gap-1.5 text-[0.8125rem] font-normal tabular-nums text-[var(--ink-muted)]"
    >
      <span>{PROFILE.location}</span>
      <span aria-hidden="true" className="text-black/25">
        —
      </span>
      <span className="inline-flex items-center text-[var(--ink-body)]">
        {timeStr.split("").map((ch, idx) =>
          ch >= "0" && ch <= "9" ? (
            <RollingDigit key={idx} value={Number(ch)} />
          ) : (
            <span key={idx} aria-hidden="true" className="px-[0.5px] opacity-55">
              {ch}
            </span>
          ),
        )}
        <span className="ml-1 text-[0.75rem] text-[var(--ink-muted)]">IST</span>
      </span>
    </p>
  );
}

function copyWithFallback(text: string): boolean {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [hovered, setHovered] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerCopied = () => {
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2400);
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(EMAIL);
        triggerCopied();
        return;
      }
    } catch {
      // Fallback
    }
    if (copyWithFallback(EMAIL)) {
      triggerCopied();
    } else {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const showActions = hovered || copied;

  return (
    <section
      id="contact"
      data-chapter
      className="scroll-mt-16 pt-16 pb-6 sm:pt-24 sm:pb-10"
    >
      <div
        data-reveal
        className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-5"
      >
        <h2 className="font-display text-[clamp(2.1rem,3.1vw,2.75rem)] font-normal leading-[1.08] text-[var(--ink-primary)]">
          Let&apos;s Connect
        </h2>

        <RollingPuneClock />
      </div>

      <div className="mt-8 space-y-5 sm:mt-10">
        <p
          data-reveal
          className="max-w-[46ch] text-[1.0625rem] font-light leading-[1.68] text-[var(--ink-body)]"
        >
          Open to backend roles, systems collaborations, and building things
          worth benchmarking.
        </p>

        {/* Clean full-width interactive hover-email block — quiet at rest, crisp actions on hover/copy */}
        <div
          data-butterfly-target="email"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setHovered(false);
            }
          }}
          className="group/email relative w-full pt-2 [container-type:inline-size]"
        >
          <div className="relative inline-block w-full">
            <button
              type="button"
              onClick={handleCopy}
              aria-label={
                copied
                  ? "Email address copied to clipboard"
                  : `Click to copy ${EMAIL}`
              }
              className="relative block w-full cursor-pointer pb-2.5 text-left focus-visible:rounded-lg"
            >
              <SplitEmailText />

              <span
                aria-hidden="true"
                className="relative mt-1 block h-[2px] w-full overflow-hidden"
              >
                <span className="absolute inset-0 border-b border-dashed border-black/22" />
                <span
                  className={`absolute inset-0 origin-left bg-[var(--ink-primary)] transition-transform duration-300 ease-out ${
                    showActions ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </span>
            </button>

            {/* Quiet at rest — illuminates cleanly on hover, focus, or copy */}
            <div
              className={`mt-2.5 flex min-h-[1.35rem] flex-wrap items-center justify-between gap-3 text-[0.8125rem] font-normal transition-all duration-250 ease-out ${
                showActions
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none -translate-y-1 opacity-0"
              }`}
            >
              <button
                type="button"
                onClick={handleCopy}
                aria-live="polite"
                tabIndex={showActions ? 0 : -1}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[var(--ink-primary)]"
              >
                <Icon icon={copied ? Tick02Icon : Copy01Icon} size={14} />
                <span>
                  {copied ? "Copied to clipboard" : "Click to copy"}
                </span>
              </button>

              <a
                href={`mailto:${EMAIL}`}
                tabIndex={showActions ? 0 : -1}
                className="link-editorial inline-flex items-center gap-1.5 text-[var(--ink-primary)]"
              >
                <Icon icon={Mail01Icon} size={14} />
                <span>Open in mail app</span>
                <Icon icon={ArrowUpRight01Icon} size={13} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
