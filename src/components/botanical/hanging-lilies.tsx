"use client";

import { useEffect, useId, useMemo, useRef, type CSSProperties } from "react";
import {
  BabysBreathSprig,
  BotanicalDefs,
  WatercolorHalfOpenLily,
  WatercolorLeaf,
  WatercolorLilyBud,
  WatercolorOpenLily,
  type LilyTone,
} from "@/components/botanical/lily-art";

interface CornerStem {
  id: string;
  originX: number;
  originY: number;
  cx1: number;
  cy1: number;
  cx2: number;
  cy2: number;
  bx: number;
  by: number;
  stemWidth: number;
  tone: LilyTone;
  kind: "open" | "half" | "bud";
  variant?: 0 | 1;
  rot?: number;
  nod?: number;
  scale: number;
  flip?: boolean;
  swayAmp: number;
  swayDur: number;
  swayDelay: number;
  layer: "back" | "front";
  leaves: Array<{
    t: number;
    side: -1 | 1;
    scale: number;
    light?: boolean;
  }>;
  isPerch?: boolean;
}

// Exact SVG rotation (0° = straight UP) matching the cubic Bezier stem's end tangent
function stemEndAngle(cx2: number, cy2: number, bx: number, by: number) {
  return (Math.atan2(bx - cx2, -(by - cy2)) * 180) / Math.PI;
}

function cubicPointAndAngle(b: CornerStem, t: number) {
  const u = 1 - t;
  const x =
    u * u * u * b.originX +
    3 * u * u * t * b.cx1 +
    3 * u * t * t * b.cx2 +
    t * t * t * b.bx;
  const y =
    u * u * u * b.originY +
    3 * u * u * t * b.cy1 +
    3 * u * t * t * b.cy2 +
    t * t * t * b.by;
  const dx =
    3 * u * u * (b.cx1 - b.originX) +
    6 * u * t * (b.cx2 - b.cx1) +
    3 * t * t * (b.bx - b.cx2);
  const dy =
    3 * u * u * (b.cy1 - b.originY) +
    6 * u * t * (b.cy2 - b.cy1) +
    3 * t * t * (b.by - b.cy2);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x: Math.round(x), y: Math.round(y), angle };
}

/**
 * Lush Oriental lily bough sweeping organically IN from the right edge & arching
 * gracefully UPWARD-LEFT into the top-right corner — matching the exact natural upright
 * botanical posture, overlapping density, curved stems, and meadow grass of the bottom garden!
 * Every single stem starts strictly off-screen (`originX >= 604`) so zero stems look cut or floating.
 */
const CORNER_STEMS: CornerStem[] = [
  // BACK DEPTH LAYER — graceful arching buds & upward-opening half-blooms framing the bouquet
  {
    id: "bud-yellow-top",
    originX: 608,
    originY: 162,
    cx1: 526,
    cy1: 158,
    cx2: 438,
    cy2: 112,
    bx: 392,
    by: 56,
    stemWidth: 2.6,
    tone: "yellowOrange",
    kind: "bud",
    nod: -4,
    scale: 0.72,
    swayAmp: 2.1,
    swayDur: 7.0,
    swayDelay: -1.1,
    layer: "back",
    leaves: [{ t: 0.48, side: -1, scale: 0.78 }],
  },
  {
    id: "bud-blue-left",
    originX: 606,
    originY: 224,
    cx1: 458,
    cy1: 236,
    cx2: 318,
    cy2: 174,
    bx: 214,
    by: 112,
    stemWidth: 2.7,
    tone: "blueWhite",
    kind: "bud",
    nod: -3,
    scale: 0.76,
    swayAmp: 2.3,
    swayDur: 6.7,
    swayDelay: -2.4,
    layer: "back",
    leaves: [{ t: 0.54, side: 1, scale: 0.74, light: true }],
  },
  {
    id: "half-yellow-top",
    originX: 612,
    originY: 226,
    cx1: 548,
    cy1: 196,
    cx2: 526,
    cy2: 138,
    bx: 496,
    by: 82,
    stemWidth: 3.4,
    tone: "yellowOrange",
    kind: "half",
    nod: 4,
    scale: 0.84,
    swayAmp: 1.9,
    swayDur: 7.3,
    swayDelay: -0.7,
    layer: "back",
    leaves: [{ t: 0.42, side: 1, scale: 0.82, light: true }],
  },
  {
    id: "half-pink-left",
    originX: 610,
    originY: 348,
    cx1: 472,
    cy1: 356,
    cx2: 346,
    cy2: 294,
    bx: 256,
    by: 224,
    stemWidth: 3.6,
    tone: "pinkOrange",
    kind: "half",
    nod: 5,
    flip: true,
    scale: 0.88,
    swayAmp: 2.0,
    swayDur: 7.5,
    swayDelay: -2.9,
    layer: "back",
    leaves: [
      { t: 0.36, side: 1, scale: 0.9 },
      { t: 0.62, side: -1, scale: 0.8, light: true },
    ],
  },
  {
    id: "bud-pink-low",
    originX: 614,
    originY: 454,
    cx1: 506,
    cy1: 468,
    cx2: 416,
    cy2: 424,
    bx: 344,
    by: 368,
    stemWidth: 2.7,
    tone: "pinkOrange",
    kind: "bud",
    nod: 4,
    scale: 0.72,
    swayAmp: 2.2,
    swayDur: 6.5,
    swayDelay: -3.5,
    layer: "back",
    leaves: [{ t: 0.52, side: -1, scale: 0.76 }],
  },

  // FOREGROUND HERO BOUQUET — tightly nestled, warmly overlapping tri-color open lilies
  {
    id: "front-blue",
    originX: 608,
    originY: 258,
    cx1: 492,
    cy1: 248,
    cx2: 398,
    cy2: 192,
    bx: 314,
    by: 136,
    stemWidth: 4.1,
    tone: "blueWhite",
    kind: "open",
    variant: 1,
    rot: -18,
    scale: 0.92,
    swayAmp: 1.5,
    swayDur: 6.9,
    swayDelay: -1.4,
    layer: "front",
    leaves: [
      { t: 0.35, side: -1, scale: 0.95 },
      { t: 0.62, side: 1, scale: 0.84, light: true },
    ],
  },
  {
    id: "front-yellow",
    originX: 614,
    originY: 426,
    cx1: 534,
    cy1: 412,
    cx2: 478,
    cy2: 364,
    bx: 428,
    by: 306,
    stemWidth: 4.3,
    tone: "yellowOrange",
    kind: "open",
    variant: 0,
    rot: 12,
    scale: 0.96,
    swayAmp: 1.6,
    swayDur: 7.2,
    swayDelay: -3.1,
    layer: "front",
    leaves: [
      { t: 0.34, side: 1, scale: 0.96 },
      { t: 0.62, side: -1, scale: 0.84, light: true },
    ],
  },
  // Hero foreground pinkish-orange open lily (butterfly perch!)
  {
    id: "hero-pink",
    originX: 612,
    originY: 326,
    cx1: 528,
    cy1: 308,
    cx2: 474,
    cy2: 242,
    bx: 426,
    by: 184,
    stemWidth: 4.8,
    tone: "pinkOrange",
    kind: "open",
    variant: 0,
    rot: -12,
    scale: 1.06,
    swayAmp: 1.1,
    swayDur: 6.2,
    swayDelay: -0.4,
    layer: "front",
    isPerch: true,
    leaves: [
      { t: 0.36, side: -1, scale: 1.02 },
      { t: 0.64, side: 1, scale: 0.88, light: true },
    ],
  },
];

/**
 * Generates clean, airy, understated curved botanical reeds & grass leaves emerging
 * strictly OFF-SCREEN from the right border (`x >= 602`) so the lilies remain the focal star.
 */
function buildCornerMeadow() {
  let backReeds = "";
  let midBlades = "";
  let frontTufts = "";

  // 10 slender arching reeds for gentle botanical rhythm (clean, never messy)
  const reedYs = [72, 118, 168, 212, 258, 296, 338, 376, 412, 448];
  reedYs.forEach((y0, i) => {
    const x0 = 602;
    const reachX = 95 + ((i * 37) % 95);
    const liftY = 48 + ((i * 29) % 68);
    const cx = x0 - reachX * 0.48;
    const cy = y0 - liftY * 0.24;
    backReeds += `M${x0},${y0} Q${cx.toFixed(1)},${cy.toFixed(1)} ${(x0 - reachX).toFixed(1)},${(y0 - liftY).toFixed(1)} `;
  });

  // 8 clean tapered olive-moss grass leaves framing the base of the stems
  const midYs = [96, 152, 206, 254, 304, 352, 396, 438];
  midYs.forEach((y0, i) => {
    const x0 = 606;
    const reachX = 76 + ((i * 31) % 72);
    const liftY = 38 + ((i * 23) % 52);
    const w = 3.2 + (i % 2) * 0.9;
    const cx = x0 - reachX * 0.5;
    const cy = y0 - liftY * 0.26;
    midBlades += `M${x0},${(y0 - w).toFixed(1)} Q${cx.toFixed(1)},${(cy - w * 0.45).toFixed(1)} ${(x0 - reachX).toFixed(1)},${(y0 - liftY).toFixed(1)} Q${(cx + w * 0.4).toFixed(1)},${(cy + w * 0.5).toFixed(1)} ${x0},${(y0 + w).toFixed(1)} Z `;
  });

  // 6 soft dark-olive accent blades hugging the far-right viewport edge
  const frontYs = [128, 192, 248, 314, 372, 424];
  frontYs.forEach((y0, i) => {
    const x0 = 610;
    const reachX = 56 + ((i * 29) % 50);
    const liftY = 28 + ((i * 19) % 42);
    const w = 3.6 + (i % 2) * 0.8;
    const cx = x0 - reachX * 0.46;
    const cy = y0 - liftY * 0.24;
    frontTufts += `M${x0},${(y0 - w).toFixed(1)} Q${cx.toFixed(1)},${(cy - w * 0.4).toFixed(1)} ${(x0 - reachX).toFixed(1)},${(y0 - liftY).toFixed(1)} Q${(cx + w * 0.45).toFixed(1)},${(cy + w * 0.45).toFixed(1)} ${x0},${(y0 + w).toFixed(1)} Z `;
  });

  return { backReeds, midBlades, frontTufts };
}

/**
 * Interactive top-right ink-and-watercolor Oriental lily bough:
 * Sweeps organically in from the right viewport edge curving upward-left so every
 * blossom, half-open trumpet, bud, and meadow grass blade matches the exact upright
 * watercolor feel of the bottom garden with zero floating ends and zero droop.
 */
export default function HangingLilies({
  compact = false,
  withPerch = true,
}: {
  compact?: boolean;
  withPerch?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement | null>(null);
  const branchRefs = useRef<(SVGGElement | null)[]>([]);
  const meadow = useMemo(() => buildCornerMeadow(), []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let visible = true;
    let io: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
          el.classList.toggle("botanical-paused", !visible);
        },
        { rootMargin: "140px 0px" },
      );
      io.observe(el);
    }

    if (reduceMotion) {
      return () => io?.disconnect();
    }

    const states = CORNER_STEMS.map(() => ({ angle: 0, vel: 0, target: 0 }));
    let lastMouseY = 0;
    let raf = 0;
    let lastT = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      if (!visible) return;
      const rect = el.getBoundingClientRect();
      if (e.clientX < rect.left - 80 || e.clientY > rect.bottom + 80) {
        states.forEach((s) => {
          s.target = 0;
        });
        return;
      }

      const mouseVy = e.clientY - lastMouseY;
      lastMouseY = e.clientY;
      const mx = ((e.clientX - rect.left) * 560) / rect.width;
      const my = ((e.clientY - rect.top) * 520) / rect.height;

      CORNER_STEMS.forEach((b, i) => {
        const dx = b.bx - mx;
        const dy = b.by - my;
        const dist = Math.hypot(dx, dy);
        if (dist < 175) {
          const force = Math.pow(1 - dist / 175, 1.4);
          const push = Math.max(
            -8,
            Math.min(8, (dy >= 0 ? -1 : 1) * 4.2 + mouseVy * 0.24),
          );
          states[i].target = push * force;
        } else {
          states[i].target = 0;
        }
      });
    };

    const onClick = (e: MouseEvent) => {
      if (!visible) return;
      const rect = el.getBoundingClientRect();
      if (e.clientX < rect.left - 40 || e.clientY > rect.bottom + 40) return;
      const mx = ((e.clientX - rect.left) * 560) / rect.width;
      const my = ((e.clientY - rect.top) * 520) / rect.height;
      CORNER_STEMS.forEach((b, i) => {
        const dist = Math.hypot(b.bx - mx, b.by - my);
        if (dist < 180) {
          const impulse = (1 - dist / 180) * 58;
          states[i].vel += (b.by >= my ? -1 : 1) * impulse;
        }
      });
    };

    const onPointerLeave = () => {
      states.forEach((s) => {
        s.target = 0;
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;

      if (visible) {
        for (let i = 0; i < states.length; i++) {
          const s = states[i];
          const acc = (s.target - s.angle) * 24 - s.vel * 4.8;
          s.vel += acc * dt;
          s.angle += s.vel * dt;
          const g = branchRefs.current[i];
          if (g) {
            if (Math.abs(s.angle) > 0.02 || Math.abs(s.vel) > 0.02) {
              g.style.transform = `rotate(${s.angle.toFixed(2)}deg)`;
            } else if (g.style.transform) {
              g.style.transform = "";
            }
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("click", onClick, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("click", onClick);
      io?.disconnect();
    };
  }, []);

  const renderBranch = (b: CornerStem, idx: number) => {
    const stemD = `M${b.originX},${b.originY} C${b.cx1},${b.cy1} ${b.cx2},${b.cy2} ${b.bx},${b.by}`;
    const autoRot = stemEndAngle(b.cx2, b.cy2, b.bx, b.by) + (b.nod ?? 0);

    return (
      <g
        key={b.id}
        ref={(el) => {
          branchRefs.current[idx] = el;
        }}
        style={{ transformOrigin: `${b.originX}px ${b.originY}px` }}
      >
        <g
          className="lily-sway"
          style={
            {
              transformOrigin: `${b.originX}px ${b.originY}px`,
              "--sway": `${b.swayAmp}deg`,
              "--dur": `${b.swayDur}s`,
              "--delay": `${b.swayDelay}s`,
            } as CSSProperties
          }
        >
          <path
            d={stemD}
            stroke="#3A3128"
            strokeWidth={b.stemWidth + 1.6}
            strokeLinecap="round"
          />
          <path
            d={stemD}
            stroke={`url(#${uid}-stem)`}
            strokeWidth={b.stemWidth}
            strokeLinecap="round"
          />

          {b.leaves.map((lf, li) => {
            const pt = cubicPointAndAngle(b, lf.t);
            const leafRot = pt.angle + lf.side * 34;
            return (
              <WatercolorLeaf
                key={li}
                prefix={uid}
                x={pt.x}
                y={pt.y}
                rotation={leafRot}
                scale={lf.scale}
                light={lf.light}
              />
            );
          })}

          {b.kind === "open" && (
            <WatercolorOpenLily
              tone={b.tone}
              prefix={uid}
              variant={b.variant ?? 0}
              x={b.bx}
              y={b.by}
              rotation={b.rot ?? 0}
              scale={b.scale}
            />
          )}
          {b.kind === "half" && (
            <WatercolorHalfOpenLily
              tone={b.tone}
              prefix={uid}
              x={b.bx}
              y={b.by}
              rotation={autoRot}
              scale={b.scale}
              flip={b.flip}
            />
          )}
          {b.kind === "bud" && (
            <WatercolorLilyBud
              tone={b.tone}
              prefix={uid}
              x={b.bx}
              y={b.by}
              rotation={autoRot}
              scale={b.scale}
            />
          )}

          {withPerch && b.isPerch && (
            <circle
              data-butterfly-perch="top"
              cx={b.bx - 6}
              cy={b.by + 2}
              r="4"
              fill="transparent"
            />
          )}
        </g>
      </g>
    );
  };

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 right-0 z-20 select-none ${
        compact
          ? "w-[170px] sm:w-[235px] lg:w-[295px]"
          : "w-[195px] sm:w-[295px] md:w-[345px] lg:w-[395px] xl:w-[465px] 2xl:w-[515px]"
      }`}
    >
      <svg
        viewBox="0 0 560 520"
        fill="none"
        className="block h-auto w-full overflow-visible"
      >
        <BotanicalDefs prefix={uid} />
        <defs>
          {/* Soft olive-sage watercolor atmospheric wash anchoring the right garden edge */}
          <radialGradient id={`${uid}-right-wash`} cx="100%" cy="44%" r="60%">
            <stop offset="0%" stopColor="#C8D7B2" stopOpacity="0.54" />
            <stop offset="48%" stopColor="#E4ECD6" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect
          x="160"
          y="-20"
          width="440"
          height="500"
          fill={`url(#${uid}-right-wash)`}
        />

        {/* Sparse airy arching reeds + baby's-breath wildflower sprigs (1 GPU layer) */}
        <g
          className="lily-sway"
          style={
            {
              transformOrigin: "600px 240px",
              "--sway": "1.5deg",
              "--dur": "7.2s",
              "--delay": "-0.9s",
            } as CSSProperties
          }
          opacity="0.44"
        >
          <path
            d={meadow.backReeds}
            stroke="#7A8A54"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <BabysBreathSprig x={476} y={128} rotation={-38} scale={1.04} />
          <BabysBreathSprig x={368} y={248} rotation={-52} scale={1.02} />
        </g>

        {/* Back buds & upright-curving half-open trumpets */}
        <g opacity="0.93">
          {CORNER_STEMS.map((b, idx) =>
            b.layer === "back" ? renderBranch(b, idx) : null,
          )}
        </g>

        {/* Subtle tapered curved olive-moss grass framing the stem bases */}
        <g
          className="lily-sway"
          style={
            {
              transformOrigin: "606px 250px",
              "--sway": "1.4deg",
              "--dur": "6.5s",
              "--delay": "-2.2s",
            } as CSSProperties
          }
          opacity="0.54"
        >
          <path
            d={meadow.midBlades}
            fill="#7A8B50"
            stroke="#46522C"
            strokeWidth="0.8"
            strokeOpacity="0.4"
          />
        </g>

        {/* Foreground nestled tri-color hero lilies */}
        <g>
          {CORNER_STEMS.map((b, idx) =>
            b.layer === "front" ? renderBranch(b, idx) : null,
          )}
        </g>

        {/* Clean dark-olive accent grass blades hugging the far-right edge */}
        <g
          className="lily-sway"
          style={
            {
              transformOrigin: "610px 260px",
              "--sway": "1.7deg",
              "--dur": "5.7s",
              "--delay": "-1.4s",
            } as CSSProperties
          }
          opacity="0.65"
        >
          <path
            d={meadow.frontTufts}
            fill="#5D6E3B"
            stroke="#3B4625"
            strokeWidth="0.95"
            strokeOpacity="0.48"
          />
        </g>
      </svg>
    </div>
  );
}
