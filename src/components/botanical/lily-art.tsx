import React from "react";

export type LilyTone = "pinkOrange" | "blueWhite" | "yellowOrange";

interface WatercolorPalette {
  ink: string;
  washDeep: string;
  washMid: string;
  washLight: string;
  washTip: string;
  underCurl: string;
  throatCenter: string;
  throatGlow: string;
  speckle: string;
  filament: string;
  anther: string;
  antherHi: string;
  budBase: string;
  budMid: string;
  budTip: string;
}

export const WATERCOLOR_LILIES: Record<LilyTone, WatercolorPalette> = {
  pinkOrange: {
    ink: "#3B2822",
    washDeep: "#E15E55",
    washMid: "#F38A74",
    washLight: "#FBC1B2",
    washTip: "#FDE7E1",
    underCurl: "#C44A43",
    throatCenter: "#96A559",
    throatGlow: "#E8C478",
    speckle: "#5C1B18",
    filament: "#91A057",
    anther: "#B4481A",
    antherHi: "#E28044",
    budBase: "#7D8E50",
    budMid: "#ED8E78",
    budTip: "#FCD8CE",
  },
  blueWhite: {
    ink: "#303844",
    washDeep: "#9EC1E6",
    washMid: "#CEE3FA",
    washLight: "#EEF5FF",
    washTip: "#FFFFFF",
    underCurl: "#80A9D6",
    throatCenter: "#A4B879",
    throatGlow: "#DAE8C6",
    speckle: "#435D7C",
    filament: "#97AA70",
    anther: "#B66428",
    antherHi: "#DF9252",
    budBase: "#798C57",
    budMid: "#C4DCF4",
    budTip: "#F8FBFF",
  },
  yellowOrange: {
    ink: "#3F2D1E",
    washDeep: "#E97B20",
    washMid: "#F7AB42",
    washLight: "#FDD484",
    washTip: "#FFF2C8",
    underCurl: "#C86014",
    throatCenter: "#98A352",
    throatGlow: "#E9AF3A",
    speckle: "#68260C",
    filament: "#94A054",
    anther: "#9A3913",
    antherHi: "#D66B2F",
    budBase: "#7F8F50",
    budMid: "#F2A548",
    budTip: "#FEE2A4",
  },
};

/**
 * Shared SVG <defs> for ink-and-watercolor lily washes, olive-moss foliage,
 * and botanical shadow depth. Scoped by `prefix` so multiple SVGs never collide.
 */
export function BotanicalDefs({ prefix }: { prefix: string }) {
  const id = (name: string) => `${prefix}-${name}`;
  const tones: LilyTone[] = ["pinkOrange", "blueWhite", "yellowOrange"];

  return (
    <defs>
      {tones.map((tone) => {
        const c = WATERCOLOR_LILIES[tone];
        return (
          <React.Fragment key={tone}>
            {/* Primary painterly wash from lime-gold heart out to soft translucent ruffled tip */}
            <linearGradient id={id(`${tone}-p1`)} x1="0.5" y1="1" x2="0.44" y2="0">
              <stop offset="0%" stopColor={c.throatCenter} />
              <stop offset="12%" stopColor={c.washDeep} />
              <stop offset="48%" stopColor={c.washMid} />
              <stop offset="82%" stopColor={c.washLight} />
              <stop offset="100%" stopColor={c.washTip} />
            </linearGradient>
            {/* Deeper shaded wash for overlapping rear tepals */}
            <linearGradient id={id(`${tone}-p2`)} x1="0.45" y1="1" x2="0.56" y2="0">
              <stop offset="0%" stopColor={c.throatCenter} />
              <stop offset="18%" stopColor={c.underCurl} />
              <stop offset="56%" stopColor={c.washDeep} />
              <stop offset="88%" stopColor={c.washMid} />
              <stop offset="100%" stopColor={c.washLight} />
            </linearGradient>
            {/* Watercolor pigment pooling near base & midrib */}
            <radialGradient id={id(`${tone}-blush`)} cx="50%" cy="66%" r="54%">
              <stop offset="0%" stopColor={c.washDeep} stopOpacity="0.44" />
              <stop offset="54%" stopColor={c.washMid} stopOpacity="0.16" />
              <stop offset="100%" stopColor={c.washTip} stopOpacity="0" />
            </radialGradient>
            {/* Delicate sunlit edge sheen */}
            <linearGradient id={id(`${tone}-sheen`)} x1="0.2" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.06" />
              <stop offset="100%" stopColor={c.underCurl} stopOpacity="0.18" />
            </linearGradient>
            {/* Bud & trumpet calyx-to-tip watercolor wash */}
            <linearGradient id={id(`${tone}-bud`)} x1="0.35" y1="1" x2="0.65" y2="0">
              <stop offset="0%" stopColor={c.budBase} />
              <stop offset="28%" stopColor={c.washDeep} />
              <stop offset="68%" stopColor={c.budMid} />
              <stop offset="100%" stopColor={c.budTip} />
            </linearGradient>
            <radialGradient id={id(`${tone}-throat`)} cx="50%" cy="50%" r="56%">
              <stop offset="0%" stopColor={c.throatCenter} />
              <stop offset="52%" stopColor={c.throatGlow} stopOpacity="0.72" />
              <stop offset="100%" stopColor={c.washMid} stopOpacity="0" />
            </radialGradient>
          </React.Fragment>
        );
      })}

      {/* Soft olive-moss botanical foliage matching reference */}
      <linearGradient id={id("leaf-a")} x1="0" y1="0.2" x2="1" y2="0.8">
        <stop offset="0%" stopColor="#859358" />
        <stop offset="52%" stopColor="#697843" />
        <stop offset="100%" stopColor="#4D5A31" />
      </linearGradient>
      <linearGradient id={id("leaf-b")} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#9AA76D" />
        <stop offset="58%" stopColor="#77864D" />
        <stop offset="100%" stopColor="#566437" />
      </linearGradient>
      <linearGradient id={id("stem")} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#526034" />
        <stop offset="50%" stopColor="#7C8B52" />
        <stop offset="100%" stopColor="#47542D" />
      </linearGradient>
      <radialGradient id={id("heart-shadow")} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#2B1E18" stopOpacity="0.22" />
        <stop offset="65%" stopColor="#2B1E18" stopOpacity="0.06" />
        <stop offset="100%" stopColor="#2B1E18" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/**
 * Hand-authored, completely ASYMMETRIC ink-and-watercolor open Oriental lily
 * modeled on the user's reference illustration:
 * - 6 unique hand-shaped ruffled petals with curled-back underside tips
 * - Refined sepia-ink contours + soft pigment pooling + sunlit sheen
 * - Layered heart shadow so foreground petals genuinely float above rear tepals
 * - Organic varied stippled throat speckles & sweeping arched stamens
 */
export function WatercolorOpenLily({
  tone,
  prefix,
  variant = 0,
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
}: {
  tone: LilyTone;
  prefix: string;
  variant?: 0 | 1;
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
}) {
  const c = WATERCOLOR_LILIES[tone];
  const u = (n: string) => `url(#${prefix}-${n})`;
  const flip = variant === 1 ? -1 : 1;

  const backPetals = [
    {
      d: "M-2,-2 C-18,-26 -48,-46 -80,-40 C-100,-36 -112,-18 -114,-2 C-104,-10 -92,-8 -80,0 C-58,12 -32,16 -4,5 Z",
      curl: "M-114,-2 C-108,10 -96,14 -88,6 C-96,-1 -106,-5 -114,-2 Z",
      vein: "M-6,-2 C-34,-16 -68,-24 -98,-12",
      subVein: "M-18,-6 C-42,-20 -66,-28 -86,-26",
      grad: u(`${tone}-p2`),
      spots: [
        [-22, -8, 1.35],
        [-30, -16, 1.15],
        [-38, -8, 1.45],
        [-48, -18, 1.05],
        [-56, -11, 0.95],
        [-28, 0, 1.15],
      ],
    },
    {
      d: "M2,-4 C6,-36 16,-70 38,-92 C52,-104 68,-102 76,-86 C82,-70 72,-48 60,-30 C44,-8 22,4 4,2 Z",
      curl: "M76,-86 C88,-76 88,-58 76,-48 C70,-56 74,-72 76,-86 Z",
      vein: "M6,-6 C22,-36 40,-64 60,-86",
      subVein: "M12,-16 C28,-44 48,-66 64,-72",
      grad: u(`${tone}-p1`),
      spots: [
        [14, -22, 1.25],
        [24, -34, 1.45],
        [18, -46, 1.05],
        [32, -52, 1.15],
        [28, -24, 1.3],
        [40, -60, 0.95],
      ],
    },
    {
      d: "M-4,2 C-38,2 -68,14 -88,42 C-98,58 -94,84 -74,94 C-62,88 -54,76 -46,66 C-30,44 -14,24 2,8 Z",
      curl: "M-74,94 C-60,100 -46,92 -44,80 C-54,85 -64,89 -74,94 Z",
      vein: "M-8,8 C-36,22 -60,46 -74,76",
      subVein: "M-16,12 C-42,20 -66,38 -78,60",
      grad: u(`${tone}-p2`),
      spots: [
        [-20, 14, 1.35],
        [-34, 24, 1.45],
        [-24, 30, 1.15],
        [-44, 36, 1.2],
        [-38, 46, 0.95],
        [-52, 48, 0.85],
      ],
    },
  ];

  const frontPetals = [
    {
      d: "M4,-4 C34,-26 74,-32 104,-10 C120,2 124,24 114,40 C104,28 92,22 76,22 C48,22 22,18 2,8 Z",
      curl: "M114,40 C110,50 98,54 92,45 C101,43 108,39 114,40 Z",
      vein: "M10,0 C42,-8 78,-4 104,16",
      subVein: "M22,-6 C52,-14 82,-12 104,4",
      grad: u(`${tone}-p1`),
      spots: [
        [24, -4, 1.4],
        [38, 2, 1.25],
        [46, -6, 1.15],
        [54, 6, 1.05],
        [30, 8, 1.3],
        [66, 2, 0.9],
      ],
    },
    {
      d: "M-6,4 C-22,34 -22,72 -4,98 C6,110 18,110 24,98 C36,74 42,44 28,16 C20,4 10,2 0,2 Z",
      curl: null,
      vein: "M2,10 C10,40 12,72 11,98",
      subVein: "M-4,24 C0,52 2,76 4,94",
      grad: u(`${tone}-p1`),
      spots: [
        [-2, 22, 1.4],
        [10, 26, 1.3],
        [-6, 36, 1.2],
        [14, 40, 1.35],
        [4, 48, 1.15],
        [16, 54, 1.0],
        [-1, 60, 0.9],
      ],
    },
    {
      d: "M0,-2 C-24,-26 -38,-58 -26,-86 C-18,-102 0,-102 10,-86 C20,-68 20,-34 6,-4 Z",
      curl: "M-26,-86 C-36,-78 -38,-64 -28,-54 C-24,-64 -25,-74 -26,-86 Z",
      vein: "M-2,-10 C-12,-36 -14,-64 -8,-88",
      subVein: "M4,-16 C4,-42 4,-66 2,-84",
      grad: u(`${tone}-p1`),
      spots: [
        [-8, -24, 1.3],
        [-1, -34, 1.15],
        [-14, -40, 1.35],
        [-4, -48, 1.05],
        [-12, -58, 0.95],
      ],
    },
  ];

  const stamens = [
    { d: "M-2,-2 Q-18,-32 -42,-52", ax: -43, ay: -53, r: -48 },
    { d: "M-1,-3 Q-10,-38 -22,-68", ax: -23, ay: -69, r: -28 },
    { d: "M1,-4 Q-2,-40 -4,-74", ax: -4, ay: -75, r: -8 },
    { d: "M2,-3 Q10,-36 18,-62", ax: 19, ay: -63, r: 22 },
    { d: "M3,-2 Q22,-28 38,-44", ax: 39, ay: -45, r: 46 },
  ];

  const renderPetal = (
    p: {
      d: string;
      curl: string | null;
      vein: string;
      subVein: string;
      grad: string;
      spots: number[][];
    },
    key: string,
  ) => (
    <g key={key}>
      <path
        d={p.d}
        fill={p.grad}
        stroke={c.ink}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d={p.d} fill={u(`${tone}-blush`)} opacity="0.62" />
      <path d={p.d} fill={u(`${tone}-sheen`)} opacity="0.52" />
      {p.curl && (
        <path
          d={p.curl}
          fill={c.underCurl}
          stroke={c.ink}
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      )}
      <path
        d={p.vein}
        fill="none"
        stroke={c.ink}
        strokeWidth="0.85"
        strokeOpacity="0.34"
        strokeLinecap="round"
      />
      <path
        d={p.subVein}
        fill="none"
        stroke={c.ink}
        strokeWidth="0.55"
        strokeOpacity="0.2"
        strokeLinecap="round"
      />
      <g fill={c.speckle} opacity="0.7">
        {p.spots.map(([sx, sy, sr], idx) => (
          <circle key={idx} cx={sx} cy={sy} r={sr} />
        ))}
      </g>
    </g>
  );

  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale * flip} ${scale})`}
    >
      {backPetals.map((p, i) => renderPetal(p, `b-${i}`))}

      {/* Subtle layered depth shadow between back and front tepal whorls */}
      <circle cx="0" cy="0" r="30" fill={u("heart-shadow")} />

      {frontPetals.map((p, i) => renderPetal(p, `f-${i}`))}

      {/* Soft green-gold nectar throat heart */}
      <circle cx="0" cy="-1" r="14.5" fill={u(`${tone}-throat`)} />

      {/* Central Olive-Green Pistil with refined 3-lobed stigma */}
      <path
        d="M0,-2 Q-6,-38 -14,-72"
        fill="none"
        stroke={c.filament}
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M0,-2 Q-6,-38 -14,-72"
        fill="none"
        stroke={c.ink}
        strokeWidth="0.65"
        strokeOpacity="0.52"
        strokeLinecap="round"
      />
      <path
        d="M-19,-74 C-18,-80 -10,-80 -9,-74 C-10,-70 -18,-70 -19,-74 Z"
        fill={c.throatCenter}
        stroke={c.ink}
        strokeWidth="1.15"
      />

      {/* Arching Filaments & Sculpted Anthers */}
      {stamens.map((st, idx) => (
        <g key={idx}>
          <path
            d={st.d}
            fill="none"
            stroke={c.filament}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d={st.d}
            fill="none"
            stroke={c.ink}
            strokeWidth="0.6"
            strokeOpacity="0.48"
            strokeLinecap="round"
          />
          <g transform={`translate(${st.ax} ${st.ay}) rotate(${st.r})`}>
            <ellipse
              rx="6"
              ry="2.6"
              fill={c.anther}
              stroke={c.ink}
              strokeWidth="1.1"
            />
            <ellipse
              cx="-1"
              cy="-0.5"
              rx="3.4"
              ry="1.05"
              fill={c.antherHi}
              opacity="0.82"
            />
          </g>
        </g>
      ))}
    </g>
  );
}

/**
 * Canonically aligned half-open / side-profile trumpet lily:
 * - Attaches seamlessly at its calyx base `(0, 0)` and opens STRAIGHT UPWARD (`0°`)!
 * - Rotating by the stem's end tangent aligns it naturally with zero broken kinks.
 * - Sculpted 5-petal cupped silhouette with curled tips, inner blush, and peeking stamens.
 */
export function WatercolorHalfOpenLily({
  tone,
  prefix,
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  flip = false,
}: {
  tone: LilyTone;
  prefix: string;
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  flip?: boolean;
}) {
  const c = WATERCOLOR_LILIES[tone];
  const u = (n: string) => `url(#${prefix}-${n})`;
  const sx = flip ? -scale : scale;

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${sx} ${scale})`}>
      {/* Rear center-top flared tepal */}
      <path
        d="M-3,-6 C-16,-32 -22,-66 -8,-94 C2,-104 14,-98 18,-80 C22,-58 14,-28 4,-6 Z"
        fill={u(`${tone}-p2`)}
        stroke={c.ink}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {/* Left flaring trumpet tepal with gentle curled tip */}
      <path
        d="M-4,-2 C-24,-18 -44,-44 -48,-72 C-42,-80 -28,-78 -16,-62 C-6,-46 -1,-22 0,-4 Z"
        fill={u(`${tone}-p1`)}
        stroke={c.ink}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {/* Right flaring trumpet tepal */}
      <path
        d="M4,-2 C22,-20 38,-46 42,-74 C36,-82 22,-78 12,-60 C4,-44 1,-20 0,-4 Z"
        fill={u(`${tone}-p2`)}
        stroke={c.ink}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />

      {/* Delicate peeking stamens rising smoothly out of the trumpet throat */}
      <path
        d="M-2,-24 Q-12,-62 -22,-88 M0,-26 Q2,-66 4,-96 M2,-24 Q14,-60 22,-84"
        fill="none"
        stroke={c.filament}
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <ellipse
        cx="-23"
        cy="-89"
        rx="4.6"
        ry="2.0"
        transform="rotate(-24 -23 -89)"
        fill={c.anther}
        stroke={c.ink}
        strokeWidth="0.95"
      />
      <ellipse
        cx="4"
        cy="-97"
        rx="4.8"
        ry="2.1"
        transform="rotate(4 4 -97)"
        fill={c.anther}
        stroke={c.ink}
        strokeWidth="0.95"
      />
      <ellipse
        cx="23"
        cy="-85"
        rx="4.5"
        ry="2.0"
        transform="rotate(26 23 -85)"
        fill={c.anther}
        stroke={c.ink}
        strokeWidth="0.95"
      />

      {/* Foreground cupped left-center petal embracing the trumpet */}
      <path
        d="M-2,0 C-18,-18 -30,-48 -24,-78 C-12,-74 0,-54 4,-24 C5,-12 2,-4 -2,0 Z"
        fill={u(`${tone}-p1`)}
        stroke={c.ink}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Foreground cupped right-center petal */}
      <path
        d="M2,0 C18,-18 28,-46 24,-76 C12,-72 0,-52 -3,-24 C-4,-12 -1,-4 2,0 Z"
        fill={u(`${tone}-p1`)}
        stroke={c.ink}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Watercolor highlight & central midrib creases */}
      <path
        d="M-1,-8 C-10,-30 -16,-52 -15,-70 M2,-8 C10,-28 15,-50 15,-68"
        fill="none"
        stroke={c.ink}
        strokeWidth="0.8"
        strokeOpacity="0.34"
        strokeLinecap="round"
      />
      <g fill={c.speckle} opacity="0.58">
        <circle cx="-8" cy="-34" r="1.15" />
        <circle cx="-4" cy="-44" r="1.05" />
        <circle cx="7" cy="-36" r="1.15" />
        <circle cx="4" cy="-48" r="1.0" />
      </g>

      {/* Seamless olive-green tapered calyx cup joining cleanly onto the stem at (0,0) */}
      <path
        d="M-6,-14 C-6,-4 -3,3 0,4 C3,3 6,-4 6,-14 C3,-9 -3,-9 -6,-14 Z"
        fill="#75854A"
        stroke={c.ink}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </g>
  );
}

/**
 * Sculpted unopened ink-and-watercolor ribbed lily bud (attaches cleanly at (0,0), points STRAIGHT UP).
 * Features layered tepal creases and a seamless olive sepal calyx at the base.
 */
export function WatercolorLilyBud({
  tone,
  prefix,
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
}: {
  tone: LilyTone;
  prefix: string;
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
}) {
  const c = WATERCOLOR_LILIES[tone];
  const u = (n: string) => `url(#${prefix}-${n})`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`}>
      {/* Main ribbed bud body */}
      <path
        d="M0,-2 C-13,-18 -16,-48 0,-74 C16,-48 13,-18 0,-2 Z"
        fill={u(`${tone}-bud`)}
        stroke={c.ink}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {/* Painterly light wash down left flank */}
      <path
        d="M0,-4 C-10,-20 -12,-46 0,-70 C-3,-46 -3,-22 0,-4 Z"
        fill="#FFFFFF"
        opacity="0.24"
      />
      {/* Layered unopened petal fold lines */}
      <path
        d="M-1,-6 C-6,-26 -5,-50 0,-72 M1,-6 C6,-26 5,-50 0,-72"
        fill="none"
        stroke={c.ink}
        strokeWidth="0.85"
        strokeOpacity="0.44"
        strokeLinecap="round"
      />
      {/* Sculpted green sepal calyx base connecting seamlessly to the stem */}
      <path
        d="M-6,-15 C-5,-5 -2.5,2 0,3 C2.5,2 5,-5 6,-15 C3,-9 -3,-9 -6,-15 Z"
        fill="#75854A"
        stroke={c.ink}
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
    </g>
  );
}

/**
 * Natural curving olive-moss watercolor lance leaf with sepia ink outline & midrib.
 * Attaches at (0,0) and arches gracefully to the right-upward.
 */
export function WatercolorLeaf({
  prefix,
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
  flip = false,
  light = false,
}: {
  prefix: string;
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  flip?: boolean;
  light?: boolean;
}) {
  const sx = flip ? -scale : scale;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${sx} ${scale})`}>
      <path
        d="M0,0 C18,-18 54,-22 92,-4 C62,10 26,14 0,0 Z"
        fill={`url(#${prefix}-${light ? "leaf-b" : "leaf-a"})`}
        stroke="#3A3128"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M3,-1 C28,-7 56,-8 86,-4"
        fill="none"
        stroke="#3A3128"
        strokeWidth="0.8"
        strokeOpacity="0.48"
        strokeLinecap="round"
      />
    </g>
  );
}

/**
 * Delicate fine-ink baby's-breath botanical wildflower sprig.
 */
export function BabysBreathSprig({
  x = 0,
  y = 0,
  scale = 1,
  rotation = 0,
}: {
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
}) {
  const blossoms = [
    [-22, -78, 3.6],
    [-12, -88, 3.2],
    [-4, -98, 3.8],
    [10, -86, 3.4],
    [22, -76, 3.5],
    [-18, -56, 3.1],
    [16, -54, 3.3],
    [4, -68, 3.2],
    [-8, -42, 2.9],
  ];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`}>
      <path
        d="M0,0 C-2,-28 -4,-58 -2,-92 M-2,-38 C-10,-46 -16,-52 -18,-56 M-3,-58 C-12,-66 -18,-72 -22,-78 M-2,-68 C6,-74 12,-80 10,-86 M-1,-46 C8,-50 14,-52 16,-54 M1,-62 C12,-68 18,-72 22,-76"
        fill="none"
        stroke="#576043"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {blossoms.map(([bx, by, br], i) => (
        <g key={i}>
          <circle
            cx={bx}
            cy={by}
            r={br}
            fill="#FFFFFF"
            stroke="#463C34"
            strokeWidth="1.0"
          />
          <circle cx={bx} cy={by} r={br * 0.34} fill="#D9C58B" />
        </g>
      ))}
    </g>
  );
}

/**
 * Interactive single watercolor lily emblem (for sticky rail, sub-page header, 404).
 */
export function LilyMark({
  className = "h-10 w-10",
  tone = "pinkOrange",
}: {
  className?: string;
  tone?: LilyTone;
}) {
  const uid = React.useId().replace(/:/g, "");
  return (
    <svg
      viewBox="-122 -112 246 230"
      aria-hidden="true"
      className={`overflow-visible ${className}`}
    >
      <BotanicalDefs prefix={uid} />
      <WatercolorLeaf prefix={uid} x={-16} y={24} rotation={155} scale={0.62} />
      <WatercolorLeaf prefix={uid} x={14} y={22} rotation={18} scale={0.6} light />
      <WatercolorOpenLily tone={tone} prefix={uid} scale={0.95} />
    </svg>
  );
}
