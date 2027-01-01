"use client";

import { useLayoutEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { getLenis, setLenis } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function splitChars(el: HTMLElement) {
  const text = el.textContent ?? "";
  el.setAttribute("aria-label", text);
  el.textContent = "";
  for (const token of text.split(/(\s+)/)) {
    if (!token) continue;
    if (/^\s+$/.test(token)) {
      el.appendChild(document.createTextNode(" "));
      continue;
    }
    const word = document.createElement("span");
    word.className = "split-word";
    word.setAttribute("aria-hidden", "true");
    for (const ch of token) {
      const char = document.createElement("span");
      char.className = "split-char";
      char.textContent = ch;
      word.appendChild(char);
    }
    el.appendChild(word);
  }
}

export default function MotionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // Smooth scroll engine — created once, lives for the whole app
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.35,
    });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Route anchor links cleanly through Lenis
    const onAnchorClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      const anchor = e.target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -28, duration: 1.15 });
    };
    document.addEventListener("click", onAnchorClick);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      document.removeEventListener("click", onAnchorClick);
      window.removeEventListener("load", onLoad);
      gsap.ticker.remove(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  useLayoutEffect(() => {
    getLenis()?.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);

  // Silky, natural directional enter & gentle exit choreography (zero abrupt reverse snapping)
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      reveals.forEach((el) => {
        // Check if already above or inside the first viewport so above-the-fold stays instant & calm
        const rect = el.getBoundingClientRect();
        const initiallyVisible = rect.top < window.innerHeight * 0.94;

        if (!initiallyVisible) {
          gsap.set(el, { y: 16, opacity: 0 });
        }

        ScrollTrigger.create({
          trigger: el,
          start: "top 92%",
          end: "bottom 2%",
          onEnter: () => {
            gsap.to(el, {
              y: 0,
              opacity: 1,
              duration: 0.78,
              ease: "power3.out",
              overwrite: "auto",
            });
          },
          onLeave: () => {
            gsap.to(el, {
              y: -8,
              opacity: 0.25,
              duration: 0.5,
              ease: "power2.out",
              overwrite: "auto",
            });
          },
          onEnterBack: () => {
            gsap.fromTo(
              el,
              { y: -10 },
              {
                y: 0,
                opacity: 1,
                duration: 0.72,
                ease: "power3.out",
                overwrite: "auto",
              },
            );
          },
          onLeaveBack: () => {
            gsap.to(el, {
              y: 12,
              opacity: 0.12,
              duration: 0.45,
              ease: "power2.out",
              overwrite: "auto",
            });
          },
        });
      });

      const heroItems = gsap.utils.toArray<HTMLElement>("[data-hero]");
      if (heroItems.length) {
        gsap.fromTo(
          heroItems,
          { y: 10, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: "power3.out",
            stagger: 0.05,
            delay: 0.06,
            clearProps: "transform",
          },
        );
      }

      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        if (!el.querySelector(".split-char")) splitChars(el);
        const chars = el.querySelectorAll(".split-char");
        if (!chars.length) return;
        gsap.set(chars, { yPercent: 108 });
        ScrollTrigger.create({
          trigger: el,
          start: "top 92%",
          once: true,
          onEnter: () =>
            gsap.to(chars, {
              yPercent: 0,
              duration: 0.82,
              ease: "power3.out",
              stagger: 0.015,
              delay: el.dataset.splitDelay ? Number(el.dataset.splitDelay) : 0,
            }),
        });
      });

      // Subtle, weightless scale breathe on showcase plates (zero conflicting vertical offset)
      gsap.utils.toArray<HTMLElement>("[data-scrub-scale]").forEach((el) => {
        gsap.fromTo(
          el,
          { scale: 0.986 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 94%",
              end: "top 46%",
              scrub: 0.9,
            },
          },
        );
      });
    });

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [pathname]);

  return <>{children}</>;
}
