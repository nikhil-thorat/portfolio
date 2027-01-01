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

interface GardenStem {
  id: string;
  x: number;
  baseY: number;
  cx1: number;
  cy1: number;
  cx2: number;
  cy2: number;
  hx: number;
  hy: number;
  tone: LilyTone;
  kind: "open" | "half" | "bud";
  variant?: 0 | 1;
  flip?: boolean;
  scale: number;
  rot: number;
  swayAmp: number;
  swayDur: number;
  swayDelay: number;
  layer: "far" | "mid" | "front";
  isLanding?: boolean;
  isMobileLanding?: boolean;
}

// Exact SVG angle (0° = straight UP) matching the cubic Bezier stem's end tangent
function stemEndAngle(cx2: number, cy2: number, hx: number, hy: number) {
  return (Math.atan2(hx - cx2, -(hy - cy2)) * 180) / Math.PI;
}

// 29 richly varied, gracefully S-curved stems across 3 depth layers (1800 x 490)
// Half-open trumpets & buds auto-align cleanly to their stem tangent (zero broken kinks!)
const GARDEN_STEMS: GardenStem[] = [
  // FAR LAYER — slender sweeping curved buds & small distant blooms for botanical depth
  { id: "far1", x: 108, baseY: 506, cx1: 142, cy1: 410, cx2: 42, cy2: 310, hx: 64, hy: 226, tone: "yellowOrange", kind: "bud", scale: 0.72, rot: -6, swayAmp: 2.3, swayDur: 7.4, swayDelay: -1.1, layer: "far" },
  { id: "far2", x: 268, baseY: 506, cx1: 310, cy1: 390, cx2: 192, cy2: 274, hx: 224, hy: 174, tone: "pinkOrange", kind: "bud", scale: 0.78, rot: -4, swayAmp: 2.1, swayDur: 6.9, swayDelay: -2.4, layer: "far" },
  { id: "far3", x: 472, baseY: 506, cx1: 426, cy1: 415, cx2: 534, cy2: 300, hx: 508, hy: 214, tone: "blueWhite", kind: "bud", scale: 0.68, rot: 4, swayAmp: 2.4, swayDur: 6.5, swayDelay: -0.6, layer: "far" },
  { id: "far4", x: 642, baseY: 506, cx1: 694, cy1: 412, cx2: 572, cy2: 316, hx: 604, hy: 238, tone: "yellowOrange", kind: "open", variant: 1, scale: 0.68, rot: -14, swayAmp: 1.9, swayDur: 6.7, swayDelay: -3.1, layer: "far" },
  { id: "far5", x: 822, baseY: 506, cx1: 774, cy1: 392, cx2: 886, cy2: 276, hx: 856, hy: 184, tone: "pinkOrange", kind: "bud", scale: 0.76, rot: 5, swayAmp: 2.2, swayDur: 7.5, swayDelay: -1.8, layer: "far" },
  { id: "far6", x: 1094, baseY: 506, cx1: 1142, cy1: 404, cx2: 1024, cy2: 294, hx: 1054, hy: 204, tone: "yellowOrange", kind: "bud", scale: 0.7, rot: -5, swayAmp: 2.3, swayDur: 6.4, swayDelay: -4.2, layer: "far" },
  { id: "far7", x: 1352, baseY: 506, cx1: 1304, cy1: 382, cx2: 1434, cy2: 266, hx: 1396, hy: 168, tone: "blueWhite", kind: "bud", scale: 0.84, rot: 6, swayAmp: 2.0, swayDur: 6.8, swayDelay: -0.9, layer: "far" },
  { id: "far8", x: 1676, baseY: 506, cx1: 1622, cy1: 406, cx2: 1756, cy2: 312, hx: 1732, hy: 236, tone: "yellowOrange", kind: "bud", scale: 0.76, rot: 6, swayAmp: 2.2, swayDur: 6.6, swayDelay: -1.5, layer: "far" },
  { id: "far9", x: 416, baseY: 506, cx1: 468, cy1: 384, cx2: 344, cy2: 248, hx: 384, hy: 148, tone: "yellowOrange", kind: "bud", scale: 0.68, rot: -5, swayAmp: 2.5, swayDur: 7.2, swayDelay: -2.8, layer: "far" },
  { id: "far10", x: 988, baseY: 506, cx1: 938, cy1: 392, cx2: 1054, cy2: 262, hx: 1018, hy: 162, tone: "blueWhite", kind: "bud", scale: 0.74, rot: 4, swayAmp: 2.3, swayDur: 6.9, swayDelay: -3.7, layer: "far" },
  { id: "far11", x: 1546, baseY: 506, cx1: 1598, cy1: 386, cx2: 1468, cy2: 258, hx: 1506, hy: 164, tone: "pinkOrange", kind: "bud", scale: 0.72, rot: -6, swayAmp: 2.4, swayDur: 7.1, swayDelay: -1.3, layer: "far" },

  // MIDGROUND LAYER — graceful leaning half-open trumpets (tangent-aligned!) & varied-size blooms
  { id: "mid1", x: 54, baseY: 510, cx1: 12, cy1: 422, cx2: 112, cy2: 342, hx: 84, hy: 298, tone: "blueWhite", kind: "open", variant: 1, scale: 0.74, rot: -18, swayAmp: 1.8, swayDur: 6.3, swayDelay: -1.7, layer: "mid" },
  { id: "mid2", x: 322, baseY: 510, cx1: 274, cy1: 402, cx2: 414, cy2: 292, hx: 378, hy: 196, tone: "pinkOrange", kind: "half", scale: 0.9, rot: -6, swayAmp: 1.9, swayDur: 7.2, swayDelay: -0.7, layer: "mid" },
  { id: "mid3", x: 572, baseY: 510, cx1: 626, cy1: 424, cx2: 498, cy2: 344, hx: 528, hy: 292, tone: "pinkOrange", kind: "half", scale: 0.8, rot: 5, flip: true, swayAmp: 1.7, swayDur: 6.8, swayDelay: -2.9, layer: "mid" },
  { id: "mid4", x: 742, baseY: 510, cx1: 688, cy1: 406, cx2: 806, cy2: 298, hx: 766, hy: 218, tone: "yellowOrange", kind: "half", scale: 0.88, rot: -5, swayAmp: 1.8, swayDur: 7.0, swayDelay: -1.4, layer: "mid" },
  { id: "mid5", x: 936, baseY: 510, cx1: 988, cy1: 412, cx2: 874, cy2: 318, hx: 904, hy: 248, tone: "pinkOrange", kind: "open", variant: 1, scale: 0.76, rot: -14, swayAmp: 1.6, swayDur: 6.6, swayDelay: -3.5, layer: "mid" },
  { id: "mid6", x: 1038, baseY: 510, cx1: 984, cy1: 416, cx2: 1118, cy2: 308, hx: 1082, hy: 238, tone: "pinkOrange", kind: "half", scale: 0.9, rot: -6, flip: true, swayAmp: 1.7, swayDur: 7.1, swayDelay: -2.6, layer: "mid" },
  { id: "mid7", x: 1218, baseY: 510, cx1: 1272, cy1: 422, cx2: 1148, cy2: 342, hx: 1180, hy: 288, tone: "yellowOrange", kind: "open", variant: 0, scale: 0.74, rot: -12, swayAmp: 1.7, swayDur: 6.4, swayDelay: -0.5, layer: "mid" },
  { id: "mid8", x: 1492, baseY: 510, cx1: 1440, cy1: 406, cx2: 1586, cy2: 304, hx: 1546, hy: 222, tone: "pinkOrange", kind: "open", variant: 0, scale: 0.82, rot: 16, swayAmp: 1.8, swayDur: 7.3, swayDelay: -3.4, layer: "mid" },
  { id: "mid9", x: 1756, baseY: 510, cx1: 1796, cy1: 424, cx2: 1672, cy2: 346, hx: 1704, hy: 292, tone: "blueWhite", kind: "half", scale: 0.84, rot: 5, swayAmp: 1.9, swayDur: 6.7, swayDelay: -2.0, layer: "mid" },

  // FOREGROUND HERO LAYER — big lush sweeping lilies in varied scales & dramatic curves
  { id: "f1", x: 192, baseY: 514, cx1: 244, cy1: 446, cx2: 114, cy2: 394, hx: 154, hy: 356, tone: "pinkOrange", kind: "open", variant: 0, scale: 1.0, rot: -16, swayAmp: 1.4, swayDur: 5.9, swayDelay: -0.4, layer: "front" },
  { id: "f2", x: 292, baseY: 514, cx1: 334, cy1: 414, cx2: 192, cy2: 334, hx: 242, hy: 266, tone: "pinkOrange", kind: "open", variant: 1, scale: 0.9, rot: -20, swayAmp: 1.6, swayDur: 6.4, swayDelay: -2.1, layer: "front" },
  { id: "f3", x: 392, baseY: 514, cx1: 342, cy1: 422, cx2: 492, cy2: 350, hx: 442, hy: 296, tone: "blueWhite", kind: "open", variant: 0, scale: 0.96, rot: 12, swayAmp: 1.5, swayDur: 6.2, swayDelay: -1.3, layer: "front" },
  { id: "f4", x: 582, baseY: 514, cx1: 632, cy1: 454, cx2: 504, cy2: 414, hx: 544, hy: 382, tone: "yellowOrange", kind: "open", variant: 1, scale: 0.92, rot: -10, swayAmp: 1.3, swayDur: 5.7, swayDelay: -3.5, layer: "front" },
  { id: "f5", x: 782, baseY: 514, cx1: 836, cy1: 432, cx2: 684, cy2: 376, hx: 734, hy: 326, tone: "pinkOrange", kind: "open", variant: 0, scale: 1.14, rot: -8, swayAmp: 1.25, swayDur: 6.1, swayDelay: -0.8, layer: "front" },
  { id: "f6", x: 922, baseY: 514, cx1: 868, cy1: 442, cx2: 1018, cy2: 394, hx: 966, hy: 354, tone: "blueWhite", kind: "open", variant: 1, scale: 0.96, rot: 10, swayAmp: 1.4, swayDur: 6.5, swayDelay: -2.9, layer: "front", isMobileLanding: true },
  { id: "f7", x: 1152, baseY: 514, cx1: 1204, cy1: 446, cx2: 1066, cy2: 406, hx: 1112, hy: 368, tone: "pinkOrange", kind: "open", variant: 1, scale: 0.98, rot: -14, swayAmp: 1.35, swayDur: 5.8, swayDelay: -1.7, layer: "front" },
  // Elevated hero blueish-white landing lily curving gracefully into the right flight corridor!
  { id: "f8", x: 1316, baseY: 514, cx1: 1368, cy1: 392, cx2: 1212, cy2: 294, hx: 1264, hy: 222, tone: "blueWhite", kind: "open", variant: 0, scale: 1.08, rot: -10, swayAmp: 1.05, swayDur: 6.6, swayDelay: -1.2, layer: "front", isLanding: true },
  { id: "f9", x: 1378, baseY: 514, cx1: 1326, cy1: 432, cx2: 1474, cy2: 366, hx: 1424, hy: 318, tone: "yellowOrange", kind: "open", variant: 0, scale: 1.02, rot: 14, swayAmp: 1.45, swayDur: 6.0, swayDelay: -3.2, layer: "front" },
  { id: "f10", x: 1564, baseY: 514, cx1: 1512, cy1: 444, cx2: 1682, cy2: 404, hx: 1624, hy: 362, tone: "yellowOrange", kind: "open", variant: 1, scale: 1.04, rot: 18, swayAmp: 1.4, swayDur: 6.3, swayDelay: -0.6, layer: "front" },
];

const SPRIGS = [
  { x: 146, y: 392, rot: -18, scale: 1.05 },
  { x: 484, y: 372, rot: 18, scale: 1.15 },
  { x: 668, y: 398, rot: -14, scale: 0.98 },
  { x: 1068, y: 382, rot: -16, scale: 1.12 },
  { x: 1482, y: 362, rot: 16, scale: 1.08 },
  { x: 1688, y: 404, rot: 22, scale: 0.96 },
];

/**
 * Generates batched, lush, curved botanical meadow-grass ribbon paths so 130+ blades
 * render & sway in just 3 lightweight GPU layers (zero performance lag on mobile!).
 */
function buildGrassBatches() {
  let backReeds = "";
  let midBlades = "";
  let frontTufts = "";

  // 76 tall curving back reeds
  for (let i = 0; i < 76; i++) {
    const x = -12 + (i / 75) * 1824 + (((i * 23) % 19) - 9) * 1.8;
    const h = 88 + ((i * 47) % 124);
    const lean = (((i * 31) % 41) - 20) * 3.3;
    const cx = x + lean * 0.24;
    const cy = 496 - h * 0.56;
    backReeds += `M${x.toFixed(1)},498 Q${cx.toFixed(1)},${cy.toFixed(1)} ${(x + lean).toFixed(1)},${(496 - h).toFixed(1)} `;
  }

  // 64 fuller tapered curved botanical grass leaves (midground)
  for (let i = 0; i < 64; i++) {
    const x = 4 + (i / 63) * 1792 + (((i * 17) % 15) - 7) * 2.2;
    const h = 72 + ((i * 37) % 102);
    const lean = (((i * 29) % 37) - 18) * 3.5;
    const w = 3.4 + (i % 3) * 1.15;
    midBlades += `M${(x - w).toFixed(1)},500 Q${(x - w * 0.4 + lean * 0.35).toFixed(1)},${(496 - h * 0.54).toFixed(1)} ${(x + lean).toFixed(1)},${(496 - h).toFixed(1)} Q${(x + w * 0.5 + lean * 0.38).toFixed(1)},${(496 - h * 0.5).toFixed(1)} ${(x + w).toFixed(1)},500 Z `;
  }

  // 58 rich dark foreground arching botanical tufts anchoring the bottom edge
  for (let i = 0; i < 58; i++) {
    const x = -6 + (i / 57) * 1812 + (((i * 13) % 17) - 8) * 2.6;
    const h = 52 + ((i * 41) % 86);
    const lean = (((i * 37) % 43) - 21) * 3.4;
    const w = 4.0 + (i % 3) * 1.25;
    frontTufts += `M${(x - w).toFixed(1)},502 Q${(x - w * 0.3 + lean * 0.42).toFixed(1)},${(498 - h * 0.56).toFixed(1)} ${(x + lean).toFixed(1)},${(498 - h).toFixed(1)} Q${(x + w * 0.5 + lean * 0.45).toFixed(1)},${(498 - h * 0.48).toFixed(1)} ${(x + w).toFixed(1)},502 Z `;
  }

  return { backReeds, midBlades, frontTufts };
}

/**
 * Dense, lush, curved-stem interactive ink-and-watercolor mini lily garden.
 * Batches 160+ curved meadow grass blades into 3 GPU layers while keeping every
 * single lily bloom individually interactive with pointer-wind & click spring physics.
 */
export default function LilyGardenFooter({
  compact = false,
  withPerch = true,
}: {
  compact?: boolean;
  withPerch?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const stemRefs = useRef<(SVGGElement | null)[]>([]);
  const grass = useMemo(() => buildGrassBatches(), []);

  useEffect(() => {
    const el = rootRef.current;
    const svg = svgRef.current;
    if (!el || !svg) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let visible = false;
    let io: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
          el.classList.toggle("botanical-paused", !visible);
        },
        { rootMargin: "160px 0px" },
      );
      io.observe(el);
    }

    if (reduceMotion) {
      return () => io?.disconnect();
    }

    const states = GARDEN_STEMS.map(() => ({ angle: 0, vel: 0, target: 0 }));
    let lastClientX = 0;
    let raf = 0;
    let lastT = performance.now();

    const mapPoint = (clientX: number, clientY: number) => {
      const rect = svg.getBoundingClientRect();
      const scale = Math.max(rect.width / 1800, rect.height / 490);
      const offsetX = (rect.width - 1800 * scale) / 2;
      const offsetY = rect.height - 490 * scale;
      return {
        rect,
        mx: (clientX - rect.left - offsetX) / scale,
        my: (clientY - rect.top - offsetY) / scale,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!visible) return;
      const { rect, mx, my } = mapPoint(e.clientX, e.clientY);
      if (e.clientY < rect.top - 70 || e.clientY > rect.bottom + 40) {
        states.forEach((s) => {
          s.target = 0;
        });
        return;
      }

      const mouseVx = e.clientX - lastClientX;
      lastClientX = e.clientX;

      GARDEN_STEMS.forEach((st, i) => {
        const dx = st.hx - mx;
        const dy = st.hy - my;
        const dist = Math.hypot(dx, dy);
        if (dist < 225) {
          const strength = Math.pow(1 - dist / 225, 1.35);
          const push = Math.max(
            -11,
            Math.min(11, (dx >= 0 ? 1 : -1) * 5.2 + mouseVx * 0.34),
          );
          states[i].target = push * strength;
        } else {
          states[i].target = 0;
        }
      });
    };

    const onClick = (e: MouseEvent) => {
      if (!visible) return;
      const { rect, mx, my } = mapPoint(e.clientX, e.clientY);
      if (e.clientY < rect.top - 40 || e.clientY > rect.bottom + 40) return;
      GARDEN_STEMS.forEach((st, i) => {
        const dist = Math.hypot(st.hx - mx, st.hy - my);
        if (dist < 225) {
          const impulse = (1 - dist / 225) * 76;
          states[i].vel += (st.hx >= mx ? 1 : -1) * impulse;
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
          const acc = (s.target - s.angle) * 26 - s.vel * 4.5;
          s.vel += acc * dt;
          s.angle += s.vel * dt;
          const g = stemRefs.current[i];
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

  const renderStem = (st: GardenStem, idx: number) => {
    const d = `M${st.x},${st.baseY} C${st.cx1},${st.cy1} ${st.cx2},${st.cy2} ${st.hx},${st.hy}`;
    const sw = st.layer === "front" ? 4.8 : st.layer === "mid" ? 3.8 : 2.8;
    // Place leaves along the actual curved cubic Bezier at t=0.32 & t=0.58
    const bezPt = (t: number) => {
      const u = 1 - t;
      const px =
        u * u * u * st.x +
        3 * u * u * t * st.cx1 +
        3 * u * t * t * st.cx2 +
        t * t * t * st.hx;
      const py =
        u * u * u * st.baseY +
        3 * u * u * t * st.cy1 +
        3 * u * t * t * st.cy2 +
        t * t * t * st.hy;
      return [Math.round(px), Math.round(py)];
    };
    const [lx1, ly1] = bezPt(0.3);
    const [lx2, ly2] = bezPt(0.56);

    return (
      <g
        key={st.id}
        ref={(el) => {
          stemRefs.current[idx] = el;
        }}
        style={{ transformOrigin: `${st.x}px ${st.baseY}px` }}
      >
        <g
          className="garden-sway"
          style={
            {
              transformOrigin: `${st.x}px ${st.baseY}px`,
              "--sway": `${st.swayAmp}deg`,
              "--dur": `${st.swayDur}s`,
              "--delay": `${st.swayDelay}s`,
            } as CSSProperties
          }
        >
          <path
            d={d}
            fill="none"
            stroke="#3A3128"
            strokeWidth={sw + 1.8}
            strokeLinecap="round"
          />
          <path
            d={d}
            fill="none"
            stroke={`url(#${uid}-stem)`}
            strokeWidth={sw}
            strokeLinecap="round"
          />

          {st.layer !== "far" && (
            <WatercolorLeaf
              prefix={uid}
              x={lx1}
              y={ly1}
              rotation={idx % 2 === 0 ? -36 : 214}
              scale={st.layer === "front" ? 0.94 : 0.76}
              light={idx % 3 === 0}
            />
          )}
          {st.layer === "front" && (
            <WatercolorLeaf
              prefix={uid}
              x={lx2}
              y={ly2}
              rotation={idx % 2 === 0 ? 198 : -28}
              scale={0.8}
              light={idx % 2 === 1}
            />
          )}

          {st.kind === "open" && (
            <WatercolorOpenLily
              tone={st.tone}
              prefix={uid}
              variant={st.variant ?? 0}
              x={st.hx}
              y={st.hy}
              scale={st.scale}
              rotation={st.rot}
            />
          )}
          {st.kind === "half" && (
            <WatercolorHalfOpenLily
              tone={st.tone}
              prefix={uid}
              x={st.hx}
              y={st.hy}
              scale={st.scale}
              rotation={stemEndAngle(st.cx2, st.cy2, st.hx, st.hy) + st.rot}
              flip={st.flip}
            />
          )}
          {st.kind === "bud" && (
            <WatercolorLilyBud
              tone={st.tone}
              prefix={uid}
              x={st.hx}
              y={st.hy}
              scale={st.scale}
              rotation={stemEndAngle(st.cx2, st.cy2, st.hx, st.hy) + st.rot}
            />
          )}

          {withPerch && st.isLanding && (
            <circle
              data-butterfly-perch="bottom"
              cx={st.hx - 4}
              cy={st.hy - 4}
              r="4"
              fill="transparent"
            />
          )}
          {withPerch && st.isMobileLanding && (
            <circle
              data-butterfly-perch="bottom-mobile"
              cx={st.hx}
              cy={st.hy - 4}
              r="4"
              fill="transparent"
            />
          )}
        </g>
      </g>
    );
  };

  return (
    <footer
      ref={rootRef}
      data-site-footer
      aria-label="Interactive lily garden"
      className="relative mt-10 w-full bg-[var(--surface-ground)] sm:mt-16"
    >
      <div
        className={`relative w-full overflow-x-clip ${
          compact
            ? "h-[245px] sm:h-[310px] lg:h-[350px]"
            : "h-[290px] sm:h-[365px] lg:h-[445px] xl:h-[485px]"
        }`}
      >
        <svg
          ref={svgRef}
          viewBox="0 0 1800 490"
          preserveAspectRatio="xMidYMax slice"
          role="img"
          aria-label="A dense interactive ink-and-watercolor garden of curved pinkish-orange, blueish-white, and yellowish-orange lilies"
          className="block h-full w-full overflow-visible"
        >
          <BotanicalDefs prefix={uid} />
          <defs>
            <linearGradient id={`${uid}-meadow`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="62%" stopColor="#E4ECD6" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#C8D7B2" stopOpacity="0.88" />
            </linearGradient>
          </defs>

          {/* Soft atmospheric watercolor ground wash */}
          <rect
            x="0"
            y="290"
            width="1800"
            height="205"
            fill={`url(#${uid}-meadow)`}
          />

          {/* Far curving reeds (1 single GPU-animated layer!) */}
          <g
            className="grass-sway"
            style={
              {
                "--skew": "1.6deg",
                "--dur": "7.1s",
                "--delay": "-0.8s",
              } as CSSProperties
            }
            opacity="0.54"
          >
            <path
              d={grass.backReeds}
              fill="none"
              stroke="#7A8A54"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </g>

          {/* Baby's-breath wildflower sprigs */}
          {SPRIGS.map((sp, idx) => (
            <g
              key={idx}
              className="garden-sway"
              style={
                {
                  transformOrigin: `${sp.x}px ${sp.y + 95}px`,
                  "--sway": `${1.8 + (idx % 3) * 0.45}deg`,
                  "--dur": `${5.6 + idx * 0.4}s`,
                  "--delay": `${-idx * 0.9}s`,
                } as CSSProperties
              }
            >
              <BabysBreathSprig
                x={sp.x}
                y={sp.y}
                rotation={sp.rot}
                scale={sp.scale}
              />
            </g>
          ))}

          {/* Far depth lilies & buds */}
          <g opacity="0.84">
            {GARDEN_STEMS.map((st, idx) =>
              st.layer === "far" ? renderStem(st, idx) : null,
            )}
          </g>

          {/* Midground lush tapered botanical grass (1 single GPU-animated layer!) */}
          <g
            className="grass-sway"
            style={
              {
                "--skew": "1.9deg",
                "--dur": "6.2s",
                "--delay": "-2.6s",
              } as CSSProperties
            }
            opacity="0.72"
          >
            <path
              d={grass.midBlades}
              fill="#7A8B50"
              stroke="#46522C"
              strokeWidth="0.9"
              strokeOpacity="0.45"
            />
          </g>

          {/* Midground curved lilies & half-open trumpets */}
          <g opacity="0.96">
            {GARDEN_STEMS.map((st, idx) =>
              st.layer === "mid" ? renderStem(st, idx) : null,
            )}
          </g>

          {/* Foreground dramatic hero lilies */}
          <g>
            {GARDEN_STEMS.map((st, idx) =>
              st.layer === "front" ? renderStem(st, idx) : null,
            )}
          </g>

          {/* Dense foreground arching dark-olive meadow tufts (1 single GPU-animated layer!) */}
          <g
            className="grass-sway"
            style={
              {
                "--skew": "2.2deg",
                "--dur": "5.5s",
                "--delay": "-1.4s",
              } as CSSProperties
            }
            opacity="0.88"
          >
            <path
              d={grass.frontTufts}
              fill="#5D6E3B"
              stroke="#3B4625"
              strokeWidth="1.05"
              strokeOpacity="0.55"
            />
          </g>
        </svg>
      </div>
    </footer>
  );
}
