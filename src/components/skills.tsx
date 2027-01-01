"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import StackIcon from "tech-stack-icons";
import { getLenis } from "@/lib/scroll";

function KafkaMark() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-full w-full text-current"
    >
      <circle cx="8" cy="12" r="2.7" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="8" cy="4.2" r="2.1" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="8" cy="19.8" r="2.1" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="16.4" cy="7.5" r="2.1" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="16.4" cy="16.5" r="2.1" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M8 6.3v3m0 5.4v3m2.4-7 4-1.5m-4 5.1 4 1.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface SkillDef {
  name: string;
  role: string;
  icon: ReactNode;
}

const CORE_ROW: SkillDef[] = [
  { name: "C / C++", role: "Storage engines, custom allocators & VMs", icon: <StackIcon name="c++" /> },
  { name: "Go", role: "Distributed services, proxies & CLIs", icon: <StackIcon name="go" /> },
  { name: "PostgreSQL", role: "Relational modeling & query tuning", icon: <StackIcon name="postgresql" /> },
  { name: "Redis", role: "Low-latency hot-path caching", icon: <StackIcon name="redis" /> },
  { name: "Kafka", role: "Async event streaming pipelines", icon: <KafkaMark /> },
  { name: "TypeScript", role: "End-to-end strict type safety", icon: <StackIcon name="typescript" /> },
  { name: "Python", role: "Automation, tooling & prototyping", icon: <StackIcon name="python" /> },
  { name: "Docker", role: "Reproducible container builds", icon: <StackIcon name="docker" /> },
  { name: "Kubernetes", role: "Declarative cluster orchestration", icon: <StackIcon name="kubernetes" /> },
  { name: "Linux", role: "Fedora daily driver & systems tooling", icon: <StackIcon name="linux" /> },
];

const CRAFT_ROW: SkillDef[] = [
  { name: "Prometheus", role: "Metrics & service observability", icon: <StackIcon name="prometheus" /> },
  { name: "Neovim", role: "Modal terminal-first editor", icon: <StackIcon name="neovim" /> },
  { name: "Next.js", role: "Full-stack React architecture", icon: <StackIcon name="nextjs2" /> },
  { name: "React", role: "Interactive component systems", icon: <StackIcon name="react" /> },
  { name: "Tailwind CSS", role: "Token-driven responsive styling", icon: <StackIcon name="tailwindcss" /> },
  { name: "MongoDB", role: "Document persistence", icon: <StackIcon name="mongodb" /> },
  { name: "Supabase", role: "Managed Postgres & auth", icon: <StackIcon name="supabase" /> },
  { name: "Prisma", role: "Typed schema migrations", icon: <StackIcon name="prisma" /> },
  { name: "Bash", role: "Shell scripting & automation", icon: <StackIcon name="bash" /> },
  { name: "Git", role: "Clean commit & release hygiene", icon: <StackIcon name="git" /> },
  { name: "JavaScript", role: "Browser runtime & DOM physics", icon: <StackIcon name="js" /> },
];

/**
 * Kinetic monochrome-to-color infinite scrolling skills marquee:
 * - Lenis scroll velocity boosts both counter-scrolling tracks smoothly
 * - Hovering any skill slows its track to a whisper, reveals vivid icon color,
 *   softly dims neighbors, and updates the live role readout above!
 * - Pure GPU transforms, offscreen IntersectionObserver paused, reduced-motion safe.
 */
export default function Skills() {
  const rootRef = useRef<HTMLElement | null>(null);
  const [hovered, setHovered] = useState<SkillDef | null>(null);

  useLayoutEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rows = Array.from(
      rootEl.querySelectorAll<HTMLElement>("[data-marquee-row]"),
    );
    const items = rows
      .map((row) => {
        const track = row.querySelector<HTMLElement>("[data-marquee-track]");
        return track ? { row, track, hovered: false, factor: 1 } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const anims = new Map<HTMLElement, Animation>();
    const ac = new AbortController();
    let visible = true;
    let raf = 0;
    let lastY = window.scrollY;

    items.forEach((item) => {
      item.row.addEventListener(
        "pointerenter",
        () => {
          item.hovered = true;
        },
        { signal: ac.signal },
      );
      item.row.addEventListener(
        "pointerleave",
        () => {
          item.hovered = false;
        },
        { signal: ac.signal },
      );
    });

    const animOf = (track: HTMLElement) => {
      let anim = anims.get(track);
      if (!anim) {
        anim = track.getAnimations()[0];
        if (!anim) return null;
        anims.set(track, anim);
      }
      return anim;
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) lastY = window.scrollY;
        items.forEach(({ track }) => {
          const anim = animOf(track);
          if (!anim) return;
          if (visible) anim.play();
          else anim.pause();
        });
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(rootEl);

    const tick = () => {
      if (visible) {
        const lenis = getLenis();
        const y = window.scrollY;
        const velocity = lenis ? Math.abs(lenis.velocity) : Math.abs(y - lastY);
        lastY = y;
        const scrollBoost = 1 + Math.min(velocity * 0.085, 3.0);

        items.forEach((item) => {
          const target = item.hovered ? 0.14 : scrollBoost;
          item.factor += (target - item.factor) * 0.08;
          const anim = animOf(item.track);
          if (anim) anim.playbackRate = item.factor;
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      ac.abort();
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="skills"
      data-chapter
      aria-label="Technical skills"
      className="scroll-mt-16 py-16 sm:py-24"
    >
      <div
        data-reveal
        className="flex flex-col gap-2 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-baseline sm:justify-between"
      >
        <h2 className="font-display text-[clamp(2.1rem,3.1vw,2.75rem)] font-normal leading-[1.08] text-[var(--ink-primary)]">
          Stack I Use
        </h2>

        <p
          aria-live="polite"
          className={`min-h-[1.35rem] text-[0.8125rem] font-normal text-[var(--ink-muted)] transition-opacity duration-200 ${
            hovered ? "opacity-100" : "opacity-0"
          }`}
        >
          {hovered ? (
            <>
              <span className="text-[var(--ink-primary)]">{hovered.name}</span>
              <span className="mx-1.5 text-black/25">/</span>
              <span>{hovered.role}</span>
            </>
          ) : null}
        </p>
      </div>

      {/* Dual counter-scrolling kinetic marquee stage */}
      <div
        data-reveal
        className="mt-8 space-y-3.5 sm:mt-10 sm:space-y-4"
        onPointerLeave={() => setHovered(null)}
      >
        {/* Row 1: Sculpted monochrome-to-color elevated primary pills */}
        <div
          data-marquee-row
          className="marquee-mask group/row overflow-hidden py-1.5"
        >
          <div
            data-marquee-track
            className="marquee-track"
            style={{ animationDuration: "44s" }}
          >
            {[0, 1].map((copy) => (
              <div
                key={copy}
                aria-hidden={copy === 1}
                className="flex items-center gap-3 pr-3 sm:gap-3.5 sm:pr-3.5"
              >
                {CORE_ROW.map((skill) => {
                  const isThis = hovered?.name === skill.name;
                  const dimOther = hovered !== null && !isThis;
                  return (
                    <div
                      key={skill.name}
                      onPointerEnter={() => setHovered(skill)}
                      className={`group/pill inline-flex cursor-default items-center gap-3 rounded-full border px-5 py-2.5 transition-all duration-250 ease-out sm:px-6 sm:py-3 ${
                        isThis
                          ? "-translate-y-0.5 border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white shadow-[0_10px_24px_-12px_rgba(10,10,10,0.45)]"
                          : dimOther
                            ? "border-black/8 bg-white text-[var(--ink-body)] opacity-45"
                            : "border-black/12 bg-white text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
                      }`}
                    >
                      <span
                        className={`h-5 w-5 shrink-0 transition-transform duration-250 [&>svg]:h-full [&>svg]:w-full sm:h-5.5 sm:w-5.5 ${
                          isThis ? "scale-110" : "scale-100"
                        }`}
                      >
                        {skill.icon}
                      </span>
                      <span className="whitespace-nowrap text-[0.95rem] font-normal tracking-[-0.01em] sm:text-[1.03125rem]">
                        {skill.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Row 2: Contrasting reverse-scroll tonal pills */}
        <div
          data-marquee-row
          className="marquee-mask group/row overflow-hidden py-1.5"
        >
          <div
            data-marquee-track
            className="marquee-track marquee-track-reverse"
            style={{ animationDuration: "56s" }}
          >
            {[0, 1].map((copy) => (
              <div
                key={copy}
                aria-hidden={copy === 1}
                className="flex items-center gap-2.5 pr-2.5 sm:gap-3 sm:pr-3"
              >
                {CRAFT_ROW.map((skill) => {
                  const isThis = hovered?.name === skill.name;
                  const dimOther = hovered !== null && !isThis;
                  return (
                    <div
                      key={skill.name}
                      onPointerEnter={() => setHovered(skill)}
                      className={`group/pill inline-flex cursor-default items-center gap-2.5 rounded-full border px-4 py-2 transition-all duration-250 ease-out sm:px-5 sm:py-2.5 ${
                        isThis
                          ? "-translate-y-0.5 border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white shadow-[0_10px_24px_-12px_rgba(10,10,10,0.45)]"
                          : dimOther
                            ? "border-transparent bg-[var(--surface-subtle)] text-[var(--ink-body)] opacity-45"
                            : "border-black/8 bg-[var(--surface-subtle)] text-[var(--ink-body)] hover:border-black/25 hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      <span
                        className={`h-4 w-4 shrink-0 transition-transform duration-250 [&>svg]:h-full [&>svg]:w-full sm:h-[1.125rem] sm:w-[1.125rem] ${
                          isThis ? "scale-110" : "scale-100"
                        }`}
                      >
                        {skill.icon}
                      </span>
                      <span className="whitespace-nowrap text-[0.875rem] font-normal sm:text-[0.9375rem]">
                        {skill.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
