"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight02Icon,
  File02Icon,
  GithubIcon,
  Linkedin01Icon,
  NewTwitterIcon,
  UniversityIcon,
} from "@hugeicons/core-free-icons";
import { LilyMark } from "@/components/botanical/lily-mark";
import { Icon } from "@/components/icon";
import { NAV_ITEMS, PROFILE, SOCIALS, type SocialLink } from "@/data/profile";

const SOCIAL_ICON: Record<SocialLink["name"], typeof GithubIcon> = {
  GitHub: GithubIcon,
  LinkedIn: Linkedin01Icon,
  X: NewTwitterIcon,
};

export default function StickyRail() {
  const [activeId, setActiveId] = useState<string>(NAV_ITEMS[0].id);
  const [dotY, setDotY] = useState<number>(0);
  const [dotReady, setDotReady] = useState(false);
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});

  // Smooth scroll-linked active section detection (no jarring IO threshold jumps)
  useEffect(() => {
    let raf = 0;

    const updateActive = () => {
      raf = 0;
      const triggerY = window.innerHeight * 0.36;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 60;

      if (atBottom) {
        setActiveId(NAV_ITEMS[NAV_ITEMS.length - 1].id);
        return;
      }

      let current = NAV_ITEMS[0].id;
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Measure active list item center so the indicator dot glides smoothly along the rail
  useLayoutEffect(() => {
    const measureDot = () => {
      const li = itemRefs.current[activeId];
      if (!li) return;
      setDotY(li.offsetTop + li.offsetHeight / 2);
      setDotReady(true);
    };

    measureDot();
    window.addEventListener("resize", measureDot, { passive: true });
    return () => window.removeEventListener("resize", measureDot);
  }, [activeId]);

  return (
    <aside
      aria-label="Profile and navigation"
      className="relative z-30 pt-10 pb-8 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:max-h-[840px] lg:self-start lg:flex-col lg:justify-between lg:py-14 xl:py-16"
    >
      {/* Clean, uncluttered identity block */}
      <div className="pr-36 sm:pr-56 lg:pr-2">
        <Link
          href="/"
          aria-label={`${PROFILE.name} Home`}
          className="mb-5 inline-flex items-center rounded-full focus-visible:outline-offset-4 lg:mb-7"
        >
          <LilyMark className="h-12 w-12 transition-transform duration-500 ease-out hover:rotate-12" />
        </Link>

        <h1
          data-hero
          className="font-signature text-[3.1rem] font-normal leading-[1.06] tracking-normal text-[var(--ink-primary)] sm:text-[3.5rem] lg:text-[clamp(2.95rem,3.45vw,3.65rem)]"
        >
          {PROFILE.name}
        </h1>

        <p
          data-hero
          className="mt-2.5 inline-flex items-center gap-1.5 text-[0.875rem] font-normal leading-snug text-[var(--ink-body)]"
        >
          <Icon
            icon={UniversityIcon}
            size={15}
            className="shrink-0 text-[var(--ink-muted)]"
          />
          <span>{PROFILE.studentLine}</span>
        </p>

        <p
          data-hero
          className="mt-4 max-w-[30ch] text-[0.9375rem] font-light leading-[1.68] text-[var(--ink-body)]"
        >
          {PROFILE.intro}
        </p>
      </div>

      {/* Smooth gliding dot progress navigation */}
      <nav
        aria-label="Page sections"
        data-hero
        className="my-6 hidden lg:block"
      >
        <ul className="relative space-y-3">
          {/* Gliding active dot that smoothly travels between sections */}
          <span
            aria-hidden="true"
            style={{
              transform: `translate3d(0, ${dotY - 5}px, 0)`,
              opacity: dotReady ? 1 : 0,
            }}
            className="pointer-events-none absolute top-0 left-[1px] z-10 h-2.5 w-2.5 rounded-full bg-[var(--ink-primary)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          />

          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li
                key={item.id}
                ref={(el) => {
                  itemRefs.current[item.id] = el;
                }}
              >
                <a
                  href={`#${item.id}`}
                  onClick={() => setActiveId(item.id)}
                  className={`group inline-flex items-center gap-3.5 py-0.5 text-[0.875rem] font-normal transition-[color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isActive
                      ? "translate-x-0.5 text-[var(--ink-primary)]"
                      : "text-[var(--ink-muted)] hover:translate-x-0.5 hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <span className="flex h-3 w-3 items-center justify-center">
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full transition-[background-color,transform,opacity] duration-300 ease-out ${
                        isActive
                          ? "scale-75 bg-transparent opacity-0"
                          : "bg-black/22 group-hover:scale-125 group-hover:bg-black/60"
                      }`}
                    />
                  </span>
                  <span>{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom CTAs ("Let's talk" summons butterfly on hover!) + highlighted social buttons */}
      <div data-hero className="mt-8 space-y-4 lg:mt-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="#contact"
            data-butterfly-target="cta"
            className="btn-primary group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[0.875rem] font-normal"
          >
            <span>{"Let's talk"}</span>
            <Icon
              icon={ArrowRight02Icon}
              size={15}
              className="transition-transform duration-200 ease-out group-hover:translate-x-0.5"
            />
          </a>

          <a
            href={PROFILE.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary group inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[0.875rem] font-normal"
          >
            <Icon
              icon={File02Icon}
              size={15}
              className="text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink-primary)]"
            />
            <span>Resume</span>
          </a>
        </div>

        {/* Highlighted monochrome social pills */}
        <ul className="flex flex-wrap items-center gap-2 pt-1">
          {SOCIALS.map((social) => (
            <li key={social.name}>
              <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/14 bg-[var(--surface-subtle)] px-3.5 py-1.5 text-[0.8125rem] font-normal text-[var(--ink-primary)] transition-all duration-200 hover:border-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-white"
              >
                <Icon icon={SOCIAL_ICON[social.name]} size={14} />
                <span>{social.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
