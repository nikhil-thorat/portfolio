"use client";

import { useEffect, useId, useRef, useState } from "react";

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};
const damp = (current: number, target: number, lambda: number, dt: number) =>
  lerp(current, target, 1 - Math.exp(-lambda * dt));
const shortestAngleDelta = (from: number, to: number) =>
  ((to - from + 540) % 360) - 180;
const DEG2RAD = Math.PI / 180;

function springStep(
  x: number,
  v: number,
  target: number,
  omega: number,
  dt: number,
): [number, number] {
  const f = 1 + 2 * dt * omega;
  const oo = omega * omega;
  const hoo = dt * oo;
  const hhoo = dt * hoo;
  const detInv = 1 / (f + hhoo);
  const detX = f * x + dt * v + hhoo * target;
  const detV = v + hoo * (target - x);
  return [detX * detInv, detV * detInv];
}

interface AnchorCoords {
  topX: number;
  topY: number;
  botX: number;
  botY: number;
  maxScroll: number;
  vw: number;
  vh: number;
}

interface BankedTurn {
  centerX: number;
  centerY: number;
  radius: number;
  dir: 1 | -1; // +1 = clockwise angle increase, -1 = counter-clockwise
  startAngle: number;
  endAngle: number;
  progress: number;
  duration: number;
  kind: "to-up" | "to-down";
}

interface HoverArc {
  target: HTMLElement;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  destX: number;
  destY: number;
  restAngle: number;
  progress: number;
  duration: number;
}

interface ReturnArc {
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  progress: number;
  duration: number;
}

/**
 * Pure vector 3D-articulated metallic iridescent pink-blue swallowtail butterfly.
 * Clean, realistic biological flight:
 * - Simple, natural flight path straight down the right corridor from top lily to bottom lily
 * - Real kinematic banked U-turns (never spins in place!):
 *     • Scrolling down -> flies smoothly nose-down toward the bottom lilies
 *     • Stop scrolling (~0.85s) -> banks around a real curved U-turn arc to face UP, then
 *       hovers gently in place with slow buoyant wingbeats
 *     • Resume scrolling down -> banks around a matching curved U-turn back to nose-down
 *       and continues flying downward seamlessly
 * - Wing-downstroke lift pulses & 3D turn-bank roll so it visibly flies rather than floats
 */
export default function MetallicButterfly() {
  const uid = useId().replace(/:/g, "");
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const leftWingRef = useRef<HTMLDivElement | null>(null);
  const rightWingRef = useRef<HTMLDivElement | null>(null);
  const sheenLeftRef = useRef<SVGGElement | null>(null);
  const sheenRightRef = useRef<SVGGElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const body = bodyRef.current;
    if (!wrapper || !body) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const anchors: AnchorCoords = {
      topX: window.innerWidth - 140,
      topY: 155,
      botX: window.innerWidth * 0.72,
      botY: document.documentElement.scrollHeight - 240,
      maxScroll: Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      ),
      vw: window.innerWidth,
      vh: window.innerHeight,
    };

    const measure = () => {
      const sy = window.scrollY;
      const sx = window.scrollX;
      anchors.vw = window.innerWidth;
      anchors.vh = window.innerHeight;
      anchors.maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );

      const topEl = document.querySelector<Element>(
        '[data-butterfly-perch="top"]',
      );
      const botDesktopEl = document.querySelector<Element>(
        '[data-butterfly-perch="bottom"]',
      );
      const botMobileEl = document.querySelector<Element>(
        '[data-butterfly-perch="bottom-mobile"]',
      );

      if (topEl) {
        const r = topEl.getBoundingClientRect();
        anchors.topX = r.left + r.width / 2 + sx;
        anchors.topY = r.top + r.height / 2 + sy;
      } else {
        anchors.topX = anchors.vw - 140;
        anchors.topY = 155;
      }

      const dRect = botDesktopEl?.getBoundingClientRect();
      const desktopVisible =
        dRect &&
        dRect.left + dRect.width / 2 >= 48 &&
        dRect.left + dRect.width / 2 <= anchors.vw - 48;

      if (desktopVisible && dRect) {
        anchors.botX = dRect.left + dRect.width / 2 + sx;
        anchors.botY = dRect.top + dRect.height / 2 + sy;
      } else if (botMobileEl) {
        const mr = botMobileEl.getBoundingClientRect();
        anchors.botX = clamp(mr.left + mr.width / 2 + sx, 54, anchors.vw - 54);
        anchors.botY = mr.top + mr.height / 2 + sy;
      } else {
        anchors.botX = anchors.vw * 0.72;
        anchors.botY = document.documentElement.scrollHeight - 220;
      }
    };

    measure();
    setReady(true);

    const ro = new ResizeObserver(measure);
    ro.observe(document.documentElement);
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("load", measure, { passive: true });
    document.fonts?.ready.then(measure);

    if (reduceMotion) {
      const placeStatic = () => {
        measure();
        const vy = anchors.topY - window.scrollY;
        wrapper.style.transform = `translate3d(${anchors.topX.toFixed(1)}px, ${vy.toFixed(1)}px, 0)`;
        body.style.transform = `rotate(-22deg) scale(1)`;
      };
      placeStatic();
      window.addEventListener("scroll", placeStatic, { passive: true });
      return () => {
        ro.disconnect();
        window.removeEventListener("resize", measure);
        window.removeEventListener("load", measure);
        window.removeEventListener("scroll", placeStatic);
      };
    }

    const computeTargetDest = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      const placement = el.dataset.butterflyTarget || "top-right";
      let dx = r.right - 14;
      let dy = r.top + 10;
      let restAngle = -20;

      if (placement === "cta") {
        dx = r.right - 10;
        dy = r.top - 18;
        restAngle = -18;
      } else if (placement === "right") {
        dx = r.right + 18;
        dy = r.top + r.height * 0.44;
        restAngle = -16;
      } else if (placement === "top-left") {
        dx = r.left + 14;
        dy = r.top + 4;
        restAngle = 18;
      } else if (placement === "email") {
        dx = Math.min(r.right + 16, anchors.vw - 74);
        dy = r.top + r.height * 0.34;
        restAngle = -18;
      }

      return {
        visible: r.bottom > 10 && r.top < anchors.vh - 10,
        x: clamp(dx, 58, anchors.vw - 58),
        y: clamp(dy, 54, anchors.vh - 54),
        restAngle,
      };
    };

    // Gentle right-corridor path with subtle breeze-carried curves from top lily -> bottom lily
    const sampleSimplePath = (p: number, rawP: number, sy: number) => {
      const isDesktop = anchors.vw >= 1200;
      const isTablet = anchors.vw >= 768 && anchors.vw < 1200;

      const takeOff = smoothstep(0.008, 0.095, Math.max(p, rawP * 0.85));
      const landing = smoothstep(0.992, 0.905, Math.min(p, 1 - (1 - rawP) * 0.85));
      const inFlight = takeOff * landing;

      // Subtle, organic S-drift curves down the right side (gentle meander, no loops)
      const baseLaneX = lerp(anchors.topX - 42, anchors.botX + 38, p);
      const subtleCurve =
        Math.sin(p * Math.PI * 2.5) * 32 + Math.sin(p * Math.PI) * 14;
      const laneX = isDesktop
        ? clamp(baseLaneX + subtleCurve, anchors.vw * 0.72, anchors.vw - 68)
        : isTablet
          ? anchors.vw - 82 + Math.sin(p * Math.PI * 2) * 16
          : anchors.vw - 52 + Math.sin(p * Math.PI * 2) * 8;
      const laneY = lerp(anchors.vh * 0.22, anchors.vh * 0.72, p);

      const topWeight = 1 - takeOff;
      const botWeight = 1 - landing;
      const midWeight = Math.max(0, 1 - topWeight - botWeight);

      const topScreenY = Math.max(64, anchors.topY - sy);
      const botScreenY = Math.min(anchors.vh - 64, anchors.botY - sy);

      return {
        x: anchors.topX * topWeight + laneX * midWeight + anchors.botX * botWeight,
        y: topScreenY * topWeight + laneY * midWeight + botScreenY * botWeight,
        inFlight,
      };
    };

    // Live flight state
    let posX = anchors.topX;
    let posY = anchors.topY - window.scrollY;
    let velX = 0;
    let velY = 0;
    let headingDeg = -22;
    let angVel = 0;
    let bankRollDeg = 0;

    let wingPhase = 0;
    let wingHz = 0.35;
    let wingAmp = 0.16;
    let scaleCurr = anchors.vw >= 1200 ? 1 : anchors.vw >= 768 ? 0.76 : 0.52;

    let flightP = clamp(window.scrollY / anchors.maxScroll, 0, 1);
    let flightPVel = 0;
    let lastScrollY = window.scrollY;
    let lastScrollAt = performance.now();
    let scrollSpeedPx = 0;

    // Posture state in mid-page flight: "down" (flying down), "up" (hovering/flying up)
    let facingState: "down" | "up" = "up";
    let hoverAnchorX = posX;
    let hoverAnchorY = posY;
    let bankedTurn: BankedTurn | null = null;

    // Helper: initiate a real forward-moving circular banked U-turn (NEVER spins in place!)
    const startBankedTurn = (kind: "to-up" | "to-down") => {
      const isDesktop = anchors.vw >= 1200;
      const radius = isDesktop ? 38 : 22;
      const startAngle = headingDeg;
      const targetAngle = kind === "to-up" ? -8 : 180;

      // Choose turn side so butterfly always curves gracefully inward inside the viewport!
      // Turning Down -> Up: curve left (clockwise 180° -> 270° -> 352°) if room on left
      // Turning Up -> Down: curve right back onto lane (clockwise -8° -> 90° -> 180°),
      // EXCEPT near right edge / top-right lily perch where curving inward left looks much cleaner!
      let dir: 1 | -1 = 1;
      if (kind === "to-up" && posX < 140) dir = -1;
      if (kind === "to-down" && posX > anchors.vw - 175) dir = -1;

      // Compute exact continuous end angle in chosen direction `dir`
      let delta = shortestAngleDelta(startAngle, targetAngle);
      if (dir === 1 && delta < 15) delta += 360;
      if (dir === -1 && delta > -15) delta -= 360;
      if (Math.abs(delta) > 230) {
        dir = dir === 1 ? -1 : 1;
        delta = shortestAngleDelta(startAngle, targetAngle);
      }

      const endAngle = startAngle + delta;
      const rad0 = startAngle * DEG2RAD;
      // Normal perpendicular to nose (sin θ, -cos θ) on turn side `dir` is (dir*cos θ, dir*sin θ)
      const centerX = posX + dir * radius * Math.cos(rad0);
      const centerY = posY + dir * radius * Math.sin(rad0);

      bankedTurn = {
        centerX,
        centerY,
        radius,
        dir,
        startAngle,
        endAngle,
        progress: 0,
        duration: kind === "to-up" ? 0.95 : 0.72,
        kind,
      };
    };

    // Hover visit & smooth return arc state
    let hoverArc: HoverArc | null = null;
    let returnArc: ReturnArc | null = null;
    let hoverStartScrollY = window.scrollY;
    let leaveTimer: number | null = null;

    const beginReturnFlight = () => {
      const sy = window.scrollY;
      const rawP = clamp(sy / anchors.maxScroll, 0, 1);
      const dest = sampleSimplePath(flightP, rawP, sy);
      const chordX = dest.x - posX;
      const chordY = dest.y - posY;
      const dist = Math.hypot(chordX, chordY);

      bankedTurn = null;
      if (dist <= 38) {
        returnArc = null;
        return;
      }

      const midX = (posX + dest.x) * 0.5;
      const midY = (posY + dest.y) * 0.5;
      const len = Math.max(1, dist);
      let nx = -chordY / len;
      let ny = chordX / len;
      if (ny > 0) {
        nx = -nx;
        ny = -ny;
      }
      const arcLift = clamp(dist * 0.22, 34, 120);
      const ctrlX = clamp(midX + nx * arcLift * 0.45, 64, anchors.vw - 64);
      const ctrlY = clamp(midY + ny * arcLift - 22, 52, anchors.vh - 64);

      returnArc = {
        startX: posX,
        startY: posY,
        ctrlX,
        ctrlY,
        progress: 0,
        duration: clamp((dist * 1.15) / 360, 0.62, 1.85),
      };
    };

    const startHoverFlight = (el: HTMLElement) => {
      if (leaveTimer) {
        window.clearTimeout(leaveTimer);
        leaveTimer = null;
      }
      if (hoverArc?.target === el) return;

      const dest = computeTargetDest(el);
      if (!dest.visible) return;

      bankedTurn = null;
      returnArc = null;
      const chordX = dest.x - posX;
      const chordY = dest.y - posY;
      const dist = Math.hypot(chordX, chordY);

      const midX = (posX + dest.x) * 0.5;
      const midY = (posY + dest.y) * 0.5;
      const len = Math.max(1, dist);
      let nx = -chordY / len;
      let ny = chordX / len;
      if (ny > 0) {
        nx = -nx;
        ny = -ny;
      }
      const arcLift = clamp(dist * 0.25, 36, 130);
      const ctrlX = clamp(midX + nx * arcLift * 0.5, 64, anchors.vw - 64);
      const ctrlY = clamp(midY + ny * arcLift - 24, 52, anchors.vh - 64);

      const duration = clamp((dist * 1.12) / 390, 0.68, 1.9);

      hoverArc = {
        target: el,
        startX: posX,
        startY: posY,
        ctrlX,
        ctrlY,
        destX: dest.x,
        destY: dest.y,
        restAngle: dest.restAngle,
        progress: 0,
        duration,
      };
      hoverStartScrollY = window.scrollY;
    };

    const scheduleReleaseHover = () => {
      if (leaveTimer) window.clearTimeout(leaveTimer);
      leaveTimer = window.setTimeout(() => {
        if (hoverArc) {
          hoverArc = null;
          beginReturnFlight();
        }
        leaveTimer = null;
      }, 180);
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const el = (e.target as Element | null)?.closest<HTMLElement>(
        "[data-butterfly-target]",
      );
      if (el) startHoverFlight(el);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const el = (e.target as Element | null)?.closest<HTMLElement>(
        "[data-butterfly-target]",
      );
      if (el) {
        startHoverFlight(el);
      } else if (hoverArc && !leaveTimer) {
        scheduleReleaseHover();
      }
    };

    const onMouseOver = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>(
        "[data-butterfly-target]",
      );
      if (el) startHoverFlight(el);
    };

    const onPointerOut = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !hoverArc) return;
      const related = e.relatedTarget as Element | null;
      if (related && hoverArc.target.contains(related)) return;
      const nextEl = related?.closest<HTMLElement>("[data-butterfly-target]");
      if (nextEl) {
        startHoverFlight(nextEl);
        return;
      }
      scheduleReleaseHover();
    };

    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerout", onPointerOut, { passive: true });
    document.addEventListener("mouseover", onMouseOver, { passive: true });

    let raf = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.036, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const timeSec = now / 1000;

      const sy = window.scrollY;
      const rawP = clamp(sy / anchors.maxScroll, 0, 1);
      const scrollDelta = sy - lastScrollY;
      lastScrollY = sy;

      // Track smoothed real scroll speed so fast scrolling drives brisker wingbeats
      const instantScrollPx = Math.abs(scrollDelta) / dt;
      scrollSpeedPx = damp(
        scrollSpeedPx,
        Math.min(instantScrollPx, 4200),
        instantScrollPx > scrollSpeedPx ? 9.0 : 3.2,
        dt,
      );
      const fastScrollNorm = smoothstep(240, 2400, scrollSpeedPx);

      const scrollingDownNow = scrollDelta > 0.45;
      const scrollingUpNow = scrollDelta < -0.45;
      const isScrollingNow = scrollingDownNow || scrollingUpNow;
      if (isScrollingNow) {
        lastScrollAt = now;
      }
      const stillSec = (now - lastScrollAt) / 1000;

      if (hoverArc && Math.abs(sy - hoverStartScrollY) > 48) {
        hoverArc = null;
        beginReturnFlight();
      }

      // Smoothly advance journey progress along the curved right corridor
      [flightP, flightPVel] = springStep(flightP, flightPVel, rawP, 6.0, dt);
      flightPVel = clamp(flightPVel, -0.95, 0.95);
      flightP = clamp(flightP, 0, 1);

      const isDesktop = anchors.vw >= 1200;
      const isTablet = anchors.vw >= 768 && anchors.vw < 1200;

      let targetHz = 0.35;
      let targetAmp = 0.16;
      let liftStrength = 0;
      let desiredRoll = 0;
      let desiredScale = isDesktop ? 1 : isTablet ? 0.76 : 0.52;

      // ─────────────────────────────────────────────────────────────────────
      // MODE A: Visiting a hovered interactive element (Projects / CTA / Writing / Email)
      // ─────────────────────────────────────────────────────────────────────
      if (hoverArc) {
        const latest = hoverArc.target.isConnected
          ? computeTargetDest(hoverArc.target)
          : null;
        if (!latest || !latest.visible) {
          hoverArc = null;
          beginReturnFlight();
        } else {
          hoverArc.destX = damp(hoverArc.destX, latest.x, 9, dt);
          hoverArc.destY = damp(hoverArc.destY, latest.y, 9, dt);
          hoverArc.restAngle = latest.restAngle;

          hoverArc.progress = Math.min(
            1,
            hoverArc.progress + dt / hoverArc.duration,
          );
          const t = 0.5 - 0.5 * Math.cos(Math.PI * hoverArc.progress);
          const u = 1 - t;
          const bx =
            u * u * hoverArc.startX +
            2 * u * t * hoverArc.ctrlX +
            t * t * hoverArc.destX;
          const by =
            u * u * hoverArc.startY +
            2 * u * t * hoverArc.ctrlY +
            t * t * hoverArc.destY;

          const distFinal = Math.hypot(
            hoverArc.destX - posX,
            hoverArc.destY - posY,
          );
          const arrived = hoverArc.progress >= 0.99 && distFinal < 20;

          const gx = arrived ? hoverArc.destX : hoverArc.progress < 0.99 ? bx : hoverArc.destX;
          const gy = arrived ? hoverArc.destY : hoverArc.progress < 0.99 ? by : hoverArc.destY;
          [posX, velX] = springStep(posX, velX, gx, arrived ? 5.2 : 8.0, dt);
          [posY, velY] = springStep(posY, velY, gy, arrived ? 5.2 : 8.0, dt);

          const speed = Math.hypot(velX, velY);
          let desiredAngle = hoverArc.restAngle;
          if (!arrived && speed > 28) {
            const velAngle = (Math.atan2(velY, velX) * 180) / Math.PI + 90;
            const flare = smoothstep(0.75, 0.99, hoverArc.progress);
            desiredAngle =
              velAngle + shortestAngleDelta(velAngle, hoverArc.restAngle) * flare;
          }

          const angErr = shortestAngleDelta(headingDeg, desiredAngle);
          [headingDeg, angVel] = springStep(headingDeg, angVel, headingDeg + angErr, 6.0, dt);

          desiredRoll = clamp(angVel * 0.08, -16, 16) * smoothstep(25, 110, speed);
          targetHz = arrived ? 1.65 : lerp(2.5, 3.8, smoothstep(30, 320, speed));
          targetAmp = arrived ? 0.38 : lerp(0.52, 0.84, smoothstep(30, 320, speed));
          liftStrength = arrived ? 1.4 : 1.7;
          desiredScale *= arrived ? 0.88 : 1.0;
          lastScrollAt = now;
        }
      }

      // ─────────────────────────────────────────────────────────────────────
      // MODE A2: Smooth Return Flight back to corridor / perch after leaving target
      // ─────────────────────────────────────────────────────────────────────
      if (!hoverArc && returnArc) {
        const path = sampleSimplePath(flightP, rawP, sy);
        returnArc.progress = Math.min(
          1,
          returnArc.progress + dt / returnArc.duration,
        );
        const t = 0.5 - 0.5 * Math.cos(Math.PI * returnArc.progress);
        const u = 1 - t;
        const bx =
          u * u * returnArc.startX +
          2 * u * t * returnArc.ctrlX +
          t * t * path.x;
        const by =
          u * u * returnArc.startY +
          2 * u * t * returnArc.ctrlY +
          t * t * path.y;

        [posX, velX] = springStep(posX, velX, bx, 7.6, dt);
        [posY, velY] = springStep(posY, velY, by, 7.6, dt);

        const speed = Math.hypot(velX, velY);
        const wantDownNow = scrollingDownNow || rawP - flightP > 0.02;
        const endAngle =
          path.inFlight < 0.08
            ? rawP < 0.5
              ? -22
              : 14
            : wantDownNow
              ? 180
              : -8;

        let desiredAngle = endAngle;
        if (speed > 26) {
          const velAngle = (Math.atan2(velY, velX) * 180) / Math.PI + 90;
          const flare = smoothstep(0.76, 1.0, returnArc.progress);
          desiredAngle =
            velAngle + shortestAngleDelta(velAngle, endAngle) * flare;
        }

        const angErr = shortestAngleDelta(headingDeg, desiredAngle);
        [headingDeg, angVel] = springStep(headingDeg, angVel, headingDeg + angErr, 6.0, dt);

        desiredRoll = clamp(angVel * 0.08, -16, 16) * smoothstep(25, 110, speed);
        const effort = Math.max(smoothstep(30, 340, speed), fastScrollNorm);
        targetHz = lerp(2.5, 4.8, effort);
        targetAmp = lerp(0.56, 0.88, effort);
        liftStrength = 1.7;

        const distLeft = Math.hypot(path.x - posX, path.y - posY);
        if (returnArc.progress >= 1 || distLeft < 28) {
          const facingDownNow = Math.abs(shortestAngleDelta(headingDeg, 180)) < 75;
          facingState = facingDownNow ? "down" : "up";
          hoverAnchorX = posX;
          hoverAnchorY = posY;
          returnArc = null;
        }
      }

      // ─────────────────────────────────────────────────────────────────────
      // MODE B: Subtle Curved Corridor Flight + Banked U-Turns + Calm Hover
      // ─────────────────────────────────────────────────────────────────────
      if (!hoverArc && !returnArc) {
        const path = sampleSimplePath(flightP, rawP, sy);
        const inFlight = path.inFlight;
        const perched = inFlight < 0.08;

        // If perched at top or bottom lily, clear any mid-air turn and alight smoothly
        if (perched) {
          bankedTurn = null;
          facingState = "up";

          [posX, velX] = springStep(posX, velX, path.x, 7.2, dt);
          [posY, velY] = springStep(posY, velY, path.y, 7.2, dt);

          const speed = Math.hypot(velX, velY);
          const perchAngle = rawP < 0.5 ? -22 : 14;
          const desiredAngle =
            speed > 45
              ? (Math.atan2(velY, velX) * 180) / Math.PI + 90
              : perchAngle + Math.sin(timeSec * 0.85) * 1.4;
          const angErr = shortestAngleDelta(headingDeg, desiredAngle);
          [headingDeg, angVel] = springStep(headingDeg, angVel, headingDeg + angErr, 5.8, dt);

          targetHz = speed > 35 ? 2.8 : 0.34;
          targetAmp = speed > 35 ? 0.58 : 0.2;
          liftStrength = speed > 35 ? 1.4 : 0.15;
          desiredRoll = clamp(angVel * 0.06, -12, 12);
        } else {
          // Decide when to trigger a real physical banked U-turn!
          const wantDown = scrollingDownNow || (rawP - flightP > 0.025 && stillSec < 0.4);
          const wantUpScroll = scrollingUpNow || (flightP - rawP > 0.025 && stillSec < 0.4);
          const shouldTurnUpAfterStop = stillSec >= 0.82 && !wantDown && !wantUpScroll;

          // 1) Scrolling DOWN while facing UP -> execute banked U-turn back to DOWN!
          if (wantDown && facingState === "up" && (!bankedTurn || bankedTurn.kind === "to-up")) {
            startBankedTurn("to-down");
          }
          // 2) Stopped scrolling for ~0.82s (or scrolling UP) while facing DOWN -> banked U-turn to UP!
          else if (
            (shouldTurnUpAfterStop || wantUpScroll) &&
            facingState === "down" &&
            (!bankedTurn || bankedTurn.kind === "to-down")
          ) {
            startBankedTurn("to-up");
          }

          if (bankedTurn) {
            // Execute REAL forward-moving banked circular U-turn (position strictly follows nose!)
            bankedTurn.progress = Math.min(
              1,
              bankedTurn.progress + dt / bankedTurn.duration,
            );
            const s = 0.5 - 0.5 * Math.cos(Math.PI * bankedTurn.progress);
            const theta = lerp(bankedTurn.startAngle, bankedTurn.endAngle, s);
            const rad = theta * DEG2RAD;

            const arcX = bankedTurn.centerX - bankedTurn.dir * bankedTurn.radius * Math.cos(rad);
            const arcY = bankedTurn.centerY - bankedTurn.dir * bankedTurn.radius * Math.sin(rad);

            // Keep the first half of a down-turn a pure upward-arching bank;
            // only blend downward into the corridor once the nose pitches past horizontal!
            const downBlend = smoothstep(0.48, 1.0, bankedTurn.progress) * 0.45;
            const blendedY =
              bankedTurn.kind === "to-down"
                ? lerp(arcY, path.y, downBlend)
                : arcY;

            const prevX = posX;
            const prevY = posY;
            posX = clamp(arcX, isDesktop ? anchors.vw * 0.68 : 36, anchors.vw - 36);
            posY = clamp(blendedY, 52, anchors.vh - 60);
            velX = (posX - prevX) / dt;
            velY = (posY - prevY) / dt;

            // Exact nose-first orientation along the turn arc + realistic banking roll!
            const prevH = headingDeg;
            headingDeg = theta;
            angVel = shortestAngleDelta(prevH, headingDeg) / dt;
            desiredRoll = bankedTurn.dir * Math.sin(Math.PI * bankedTurn.progress) * 16;

            // Purposeful buoyant flapping powering through the U-turn
            targetHz = lerp(3.1, 4.8, fastScrollNorm);
            targetAmp = lerp(0.76, 0.9, fastScrollNorm);
            liftStrength = 1.6;

            if (bankedTurn.progress >= 1) {
              facingState = bankedTurn.kind === "to-up" ? "up" : "down";
              hoverAnchorX = posX;
              hoverAnchorY = posY;
              bankedTurn = null;
            }
          } else if (facingState === "up" && !wantUpScroll && stillSec >= 0.75) {
            // CALM HOVER LOOKING UP: stays gently aloft with slow organic wingbeats!
            const hoverX = hoverAnchorX + Math.sin(timeSec * 0.8) * 3.5;
            const hoverY = hoverAnchorY + Math.cos(timeSec * 1.0) * 2.0;
            [posX, velX] = springStep(posX, velX, hoverX, 4.0, dt);
            [posY, velY] = springStep(posY, velY, hoverY, 4.0, dt);

            const desiredAngle = -8 + Math.sin(timeSec * 0.9) * 2.4;
            const angErr = shortestAngleDelta(headingDeg, desiredAngle);
            [headingDeg, angVel] = springStep(headingDeg, angVel, headingDeg + angErr, 5.0, dt);

            // Calm, unhurried hover wingbeats with subtle vertical breath
            targetHz = 1.75;
            targetAmp = 0.62;
            liftStrength = 1.8;
            desiredRoll = Math.sin(timeSec * 0.85) * 2.8;
          } else {
            // SUBTLE CURVED CORRIDOR FLIGHT (flying cleanly DOWN toward bottom lilies, or UP on scroll-up)
            const targetX = path.x;
            const targetY = path.y;
            [posX, velX] = springStep(posX, velX, targetX, 6.2, dt);
            [posY, velY] = springStep(posY, velY, targetY, 6.2, dt);

            const speed = Math.hypot(velX, velY);
            // Smooth nose-first orientation gently tracking the subtle S-curve tangent
            const baseDirAngle = facingState === "down" ? 180 : -6;
            let desiredAngle = baseDirAngle;
            if (speed > 24) {
              const velAngle = (Math.atan2(velY, velX) * 180) / Math.PI + 90;
              const diff = clamp(shortestAngleDelta(baseDirAngle, velAngle), -32, 32);
              desiredAngle = baseDirAngle + diff;
            }

            const angErr = shortestAngleDelta(headingDeg, desiredAngle);
            [headingDeg, angVel] = springStep(headingDeg, angVel, headingDeg + angErr, 6.2, dt);

            hoverAnchorX = posX;
            hoverAnchorY = posY;

            const speedNorm = smoothstep(25, 340, speed);
            const effort = Math.max(speedNorm, fastScrollNorm);
            targetHz = lerp(2.5, 5.6, effort);
            targetAmp = lerp(0.58, 0.94, effort);
            liftStrength = lerp(1.4, 2.1, effort);
            desiredRoll = clamp(angVel * 0.08, -14, 14);
          }
        }
      }

      // Smoothly damp wing cadence, stroke amplitude, 3D bank roll & scale (zero jerky snaps)
      wingHz = damp(wingHz, targetHz, 4.4, dt);
      wingAmp = damp(wingAmp, targetAmp, 4.0, dt);
      bankRollDeg = damp(bankRollDeg, desiredRoll, 6.5, dt);
      scaleCurr = damp(scaleCurr, desiredScale, 5.0, dt);

      // Subtle organic tempo breathing so wingbeats feel alive rather than metronomic
      const tempoBreath =
        1 + Math.sin(timeSec * 1.5) * lerp(0.09, 0.02, fastScrollNorm);
      wingPhase += dt * wingHz * tempoBreath * Math.PI * 2;

      // Natural swallowtail stroke: wings linger gently open on downstroke, fold softly upward
      const shapedPhase = wingPhase - 0.34 * Math.sin(wingPhase);
      const rawWave = 0.5 - 0.5 * Math.cos(shapedPhase);
      const wave = Math.pow(rawWave, 1.32);
      const minFold = lerp(12, 5, wingAmp);
      const maxFold = lerp(34, 61, wingAmp);
      const wingAngle = lerp(minFold, maxFold, wave);

      // Subtle flight lift synchronized to wing downstroke (refined & restrained, never bouncy!)
      const radH = headingDeg * DEG2RAD;
      const strokeLift = (0.5 - wave) * 2; // +1 at open downstroke, -1 at folded upstroke
      const liftUp = -strokeLift * liftStrength;
      const pulseForward = Math.sin(wingPhase) * liftStrength * 0.25;
      const renderX = posX + Math.sin(radH) * pulseForward;
      const renderY = posY + liftUp - Math.cos(radH) * pulseForward * 0.35;

      wrapper.style.transform = `translate3d(${renderX.toFixed(1)}px, ${renderY.toFixed(1)}px, 0)`;
      body.style.transform = `rotate(${headingDeg.toFixed(1)}deg) rotateY(${bankRollDeg.toFixed(1)}deg) scale(${scaleCurr.toFixed(3)})`;

      if (leftWingRef.current && rightWingRef.current) {
        leftWingRef.current.style.transform = `rotateY(${(-wingAngle).toFixed(1)}deg)`;
        rightWingRef.current.style.transform = `rotateY(${wingAngle.toFixed(1)}deg)`;
      }

      const sheenOp = clamp(0.18 + Math.pow(1 - wave, 1.8) * 0.56, 0.14, 0.82);
      if (sheenLeftRef.current && sheenRightRef.current) {
        sheenLeftRef.current.style.opacity = sheenOp.toFixed(2);
        sheenRightRef.current.style.opacity = sheenOp.toFixed(2);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      if (leaveTimer) window.clearTimeout(leaveTimer);
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("mouseover", onMouseOver);
    };
  }, []);

  const id = (n: string) => `${uid}-${n}`;

  const forewingOuter =
    "M2,-8 C16,-26 42,-58 68,-64 C78,-66 84,-56 80,-42 C75,-28 69,-16 64,-4 C58,4 44,6 28,4 C16,3 8,1 2,-1 Z";
  const forewingInner =
    "M5,-6 C18,-22 40,-48 61,-53 C67,-54 70,-46 66,-36 C61,-24 57,-15 53,-6 C46,0 32,2 18,1 C11,0 7,-1 5,-6 Z";
  const hindwingOuter =
    "M2,1 C18,3 44,4 54,14 C58,20 53,27 56,34 C59,40 53,46 54,53 C56,62 62,74 58,78 C53,82 47,68 43,59 C38,54 32,59 25,53 C18,47 11,34 5,18 C3,12 2,6 2,1 Z";
  const hindwingInner =
    "M5,4 C19,6 39,8 46,16 C49,21 46,28 48,34 C49,40 43,45 38,48 C31,49 24,43 17,33 C11,24 7,14 5,4 Z";

  const renderHalfWing = (
    sheenRef: React.RefObject<SVGGElement | null>,
    mirror = false,
  ) => (
    <svg
      viewBox="-92 -82 184 176"
      fill="none"
      className="h-full w-full overflow-visible"
    >
      <g transform={mirror ? "scale(-1 1)" : undefined}>
        <path
          d={forewingOuter}
          fill={`url(#${id("velvet")})`}
          stroke="#191416"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d={hindwingOuter}
          fill={`url(#${id("velvet")})`}
          stroke="#191416"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        <path d={forewingInner} fill={`url(#${id("metal-fore")})`} />
        <path d={hindwingInner} fill={`url(#${id("metal-hind")})`} />

        <path
          d="M16,-14 C28,-24 44,-34 56,-28 C58,-20 50,-10 38,-6 C26,-4 18,-8 16,-14 Z"
          fill={`url(#${id("rose-glow")})`}
        />
        <path
          d="M14,12 C25,14 38,20 42,32 C38,42 28,42 20,32 C14,24 12,17 14,12 Z"
          fill={`url(#${id("rose-glow")})`}
        />

        <g ref={sheenRef} style={{ opacity: 0.48 }}>
          <path
            d="M18,-18 C32,-34 50,-46 62,-44 C64,-38 54,-26 42,-18 C30,-12 20,-12 18,-18 Z"
            fill={`url(#${id("pearl-sheen")})`}
          />
          <path
            d="M14,10 C24,11 36,16 40,25 C34,28 24,24 16,17 Z"
            fill={`url(#${id("pearl-sheen")})`}
          />
        </g>

        <path
          d="M4,-5 C20,-16 44,-34 72,-54 M4,-4 C24,-14 48,-24 72,-32 M4,-2 C24,-6 46,-10 66,-14 M5,0 C22,0 42,0 59,-1 M5,4 C20,8 36,14 50,24 M5,7 C18,16 32,28 44,44 M4,10 C14,22 24,36 33,52"
          stroke="#1E1719"
          strokeWidth="1.15"
          strokeOpacity="0.72"
          strokeLinecap="round"
        />
        <path
          d="M34,-24 C38,-18 40,-10 38,-2 M26,12 C32,18 35,26 33,34"
          stroke="#1E1719"
          strokeWidth="1"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />

        <circle cx="72" cy="-51" r="2.2" fill="#F8B4D9" opacity="0.88" />
        <circle cx="71" cy="-38" r="1.8" fill="#BAE6FD" opacity="0.85" />
        <circle cx="67" cy="-24" r="1.7" fill="#FBCFE8" opacity="0.85" />
        <circle cx="62" cy="-12" r="1.5" fill="#E0F2FE" opacity="0.82" />
        <circle cx="51" cy="24" r="2.0" fill="#F472B6" opacity="0.86" />
        <circle cx="51" cy="36" r="2.1" fill="#7DD3FC" opacity="0.88" />
        <circle cx="48" cy="48" r="2.0" fill="#F9A8D4" opacity="0.88" />
        <circle cx="38" cy="53" r="1.8" fill="#93C5FD" opacity="0.86" />
      </g>
    </svg>
  );

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-50 will-change-transform transition-opacity duration-500 ${
        ready ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        ref={bodyRef}
        className="bf-stage relative -translate-x-1/2 -translate-y-1/2 select-none will-change-transform"
        style={{ width: 148, height: 144 }}
      >
        <svg className="absolute h-0 w-0" aria-hidden="true">
          <defs>
            <linearGradient
              id={id("velvet")}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#2A2024" />
              <stop offset="55%" stopColor="#3D2E34" />
              <stop offset="100%" stopColor="#1B1517" />
            </linearGradient>
            <linearGradient
              id={id("metal-fore")}
              x1="0%"
              y1="15%"
              x2="100%"
              y2="85%"
            >
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="28%" stopColor="#38BDF8" />
              <stop offset="54%" stopColor="#A5F3FC" />
              <stop offset="78%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
            <linearGradient
              id={id("metal-hind")}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="38%" stopColor="#60A5FA" />
              <stop offset="70%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
            <radialGradient id={id("rose-glow")} cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#FBCFE8" stopOpacity="0.92" />
              <stop offset="48%" stopColor="#EC4899" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </radialGradient>
            <linearGradient
              id={id("pearl-sheen")}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
              <stop offset="50%" stopColor="#E0F2FE" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#FCE7F3" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        <div ref={leftWingRef} className="bf-wing-left absolute inset-0">
          {renderHalfWing(sheenLeftRef, true)}
        </div>

        <div ref={rightWingRef} className="bf-wing-right absolute inset-0">
          {renderHalfWing(sheenRightRef, false)}
        </div>

        <svg
          viewBox="-92 -82 184 176"
          fill="none"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
        >
          <ellipse cx="0" cy="-6" rx="4.2" ry="12" fill="#1C1719" />
          <ellipse cx="0" cy="17" rx="3.1" ry="17" fill="#241E21" />
          <path
            d="M-2.6,8 H2.6 M-2.8,14 H2.8 M-2.6,20 H2.6 M-2.1,26 H2.1"
            stroke="#52484E"
            strokeWidth="0.75"
            opacity="0.65"
          />
          <circle cx="0" cy="-19" r="4.1" fill="#1C1719" />
          <ellipse
            cx="-1"
            cy="-8"
            rx="1.2"
            ry="5.5"
            fill="#93C5FD"
            opacity="0.5"
          />
          <path
            d="M-1.5,-21 C-7,-36 -15,-48 -23,-52 M1.5,-21 C7,-36 15,-48 23,-52"
            stroke="#1E1719"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <ellipse
            cx="-23.5"
            cy="-52.5"
            rx="2.1"
            ry="1.3"
            transform="rotate(-35 -23.5 -52.5)"
            fill="#1E1719"
          />
          <ellipse
            cx="23.5"
            cy="-52.5"
            rx="2.1"
            ry="1.3"
            transform="rotate(35 23.5 -52.5)"
            fill="#1E1719"
          />
        </svg>
      </div>
    </div>
  );
}
