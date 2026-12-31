import { useMemo } from "react";

/**
 * ElectricGraffiti — hand-authored electric-graffiti artwork.
 *
 * Jagged lightning strokes, cyan spray fields, ink splatter and
 * scratched-metal hatching, drawn as inline SVG. Every motif is
 * placed deliberately (behind type, around the master logo, as
 * section transitions) with restraint and negative space — never
 * scattered randomly, never fog/cloud scenery.
 *
 * Spray dots are generated from a seeded RNG so renders are stable
 * and SSR-safe. All pieces are aria-hidden decoration.
 */

const CYAN = "#00E5FF";
const BOLT = "#176BFF";
const SILVER = "#B9C6D6";

/** deterministic PRNG so the artwork is identical on every render */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Dot {
  cx: number;
  cy: number;
  r: number;
  fill: string;
  opacity: number;
}

/** a spray cluster bleeding out from (cx, cy) */
function sprayCluster(
  rng: () => number,
  cx: number,
  cy: number,
  spread: number,
  count: number,
  palette: string[]
): Dot[] {
  const dots: Dot[] = [];
  for (let i = 0; i < count; i++) {
    // gaussian-ish falloff: average of two uniforms
    const dx = (rng() + rng() - 1) * spread;
    const dy = (rng() + rng() - 1) * spread * 0.72;
    const fall = 1 - Math.min(1, Math.hypot(dx, dy) / spread);
    dots.push({
      cx: cx + dx,
      cy: cy + dy,
      r: 0.7 + rng() * 2.1 * (0.4 + fall),
      fill: palette[Math.floor(rng() * palette.length)],
      opacity: 0.12 + rng() * 0.5 * fall,
    });
  }
  return dots;
}

/** hand-drawn jagged strikes in an 800×600 field */
const BOLT_A = "92,42 212,148 162,208 332,328 272,398 432,538";
const BOLT_A_BRANCH = "212,148 302,118 364,162";
const BOLT_B = "566,58 642,172 602,226 718,330";
const BOLT_C = "64,428 212,468 332,438 522,518";
const BOLT_C_BRANCH = "332,438 408,398 462,428";

export function BoltField({
  className,
  seed = 7,
}: {
  className?: string;
  seed?: number;
}) {
  const dots = useMemo(() => {
    const rng = mulberry32(seed);
    return [
      ...sprayCluster(rng, 212, 148, 90, 34, [CYAN, CYAN, BOLT]),
      ...sprayCluster(rng, 432, 538, 70, 22, [CYAN, SILVER]),
      ...sprayCluster(rng, 642, 172, 80, 28, [BOLT, CYAN]),
      ...sprayCluster(rng, 718, 330, 56, 18, [CYAN, SILVER]),
      ...sprayCluster(rng, 332, 438, 76, 24, [SILVER, CYAN]),
      ...sprayCluster(rng, 92, 42, 54, 16, [CYAN]),
    ];
  }, [seed]);

  const scratches = useMemo(() => {
    const rng = mulberry32(seed * 13 + 5);
    return Array.from({ length: 9 }, (_, i) => {
      const x = 560 + i * 16 + rng() * 6;
      return { x1: x, y1: 470 + rng() * 8, x2: x - 26 - rng() * 14, y2: 512 + rng() * 10, o: 0.1 + rng() * 0.16 };
    });
  }, [seed]);

  return (
    <svg
      aria-hidden
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      fill="none"
    >
      {/* spray fields first — ink under the strokes */}
      {dots.map((d, i) => (
        <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={d.fill} opacity={d.opacity} />
      ))}

      {/* double-stroke glow pass (wide, faint) */}
      <polyline points={BOLT_A} stroke={CYAN} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity="0.1" />
      <polyline points={BOLT_B} stroke={BOLT} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity="0.12" />

      {/* the strikes themselves */}
      <polyline points={BOLT_A} stroke={CYAN} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
      <polyline points={BOLT_A_BRANCH} stroke={CYAN} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
      <polyline points={BOLT_B} stroke={BOLT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
      <polyline points={BOLT_C} stroke={SILVER} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
      <polyline points={BOLT_C_BRANCH} stroke={SILVER} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />

      {/* ink splatter */}
      <g fill={CYAN}>
        <circle cx="246" cy="196" r="2.6" opacity="0.75" />
        <circle cx="262" cy="210" r="1.4" opacity="0.6" />
        <circle cx="238" cy="222" r="1.1" opacity="0.55" />
        <circle cx="652" cy="240" r="2.2" fill={BOLT} opacity="0.7" />
        <circle cx="666" cy="254" r="1.2" fill={BOLT} opacity="0.55" />
      </g>
      {/* a drip falling from the main strike */}
      <path d="M332 330 v14" stroke={CYAN} strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
      <circle cx="332" cy="350" r="1.8" fill={CYAN} opacity="0.55" />

      {/* scratched-metal hatch, bottom right */}
      {scratches.map((s, i) => (
        <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={SILVER} strokeWidth="1" opacity={s.o} />
      ))}
    </svg>
  );
}

/**
 * GraffitiDivider — a torn electric stroke used as a section
 * transition: one long jagged current with a halftone echo and a
 * scratch cluster. Rendered full-width, ~48px tall.
 */
export function GraffitiDivider({
  className,
  seed = 11,
}: {
  className?: string;
  seed?: number;
}) {
  const dots = useMemo(() => {
    const rng = mulberry32(seed);
    const out: Dot[] = [];
    // halftone echo row beneath the stroke
    for (let x = 24; x < 1180; x += 17) {
      out.push({
        cx: x + (rng() - 0.5) * 5,
        cy: 36 + (rng() - 0.5) * 4,
        r: 1 + rng() * 1.3,
        fill: rng() > 0.5 ? CYAN : BOLT,
        opacity: 0.14 + rng() * 0.3,
      });
    }
    out.push(...sprayCluster(rng, 300, 24, 60, 16, [CYAN, BOLT]));
    out.push(...sprayCluster(rng, 900, 24, 60, 16, [BOLT, SILVER]));
    return out;
  }, [seed]);

  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 48"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      fill="none"
    >
      {dots.map((d, i) => (
        <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={d.fill} opacity={d.opacity} />
      ))}
      {/* glow pass */}
      <polyline
        points="0,26 140,20 260,28 420,16 560,26 720,18 880,27 1040,19 1200,25"
        stroke={CYAN}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.1"
      />
      {/* the current */}
      <polyline
        points="0,26 140,20 260,28 420,16 560,26 720,18 880,27 1040,19 1200,25"
        stroke={CYAN}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.8"
      />
      {/* one crossing strike */}
      <polyline points="648,4 700,22 668,30 742,44" stroke={BOLT} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.75" />
      <polyline points="648,4 700,22 668,30 742,44" stroke={BOLT} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity="0.1" />
      {/* scratch ticks */}
      <g stroke={SILVER} strokeWidth="1" opacity="0.35">
        <path d="M118 34 l14 -6" />
        <path d="M1010 33 l16 -5" />
        <path d="M1026 36 l14 -4" />
      </g>
    </svg>
  );
}

/**
 * SprayRing — concentric sprayed rings + broken silver arcs.
 * Sits behind the hero master logo like a sprayed halo on the wall.
 */
export function SprayRing({
  className,
  seed = 23,
}: {
  className?: string;
  seed?: number;
}) {
  const dots = useMemo(() => {
    const rng = mulberry32(seed);
    const out: Dot[] = [];
    for (const [radius, count, palette] of [
      [168, 90, [CYAN, BOLT, SILVER] as string[]],
      [128, 64, [CYAN, SILVER] as string[]],
      [190, 46, [BOLT, CYAN] as string[]],
    ] as const) {
      for (let i = 0; i < count; i++) {
        const a = rng() * Math.PI * 2;
        const rr = radius + (rng() + rng() - 1) * 13;
        out.push({
          cx: 200 + Math.cos(a) * rr,
          cy: 200 + Math.sin(a) * rr,
          r: 0.8 + rng() * 2.2,
          fill: palette[Math.floor(rng() * palette.length)],
          opacity: 0.1 + rng() * 0.42,
        });
      }
    }
    return out;
  }, [seed]);

  return (
    <svg aria-hidden viewBox="0 0 400 400" className={className} fill="none">
      {dots.map((d, i) => (
        <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={d.fill} opacity={d.opacity} />
      ))}
      {/* broken silver arcs — the ring, drafted not drawn */}
      <path d="M52 128 A168 168 0 0 1 240 36" stroke={SILVER} strokeWidth="1.4" strokeDasharray="3 7" opacity="0.5" strokeLinecap="round" />
      <path d="M348 272 A168 168 0 0 1 160 364" stroke={CYAN} strokeWidth="1.4" strokeDasharray="3 7" opacity="0.45" strokeLinecap="round" />
      {/* crop ticks */}
      <g stroke={SILVER} strokeWidth="1.4" opacity="0.55" strokeLinecap="round">
        <path d="M200 6 v16" />
        <path d="M200 378 v16" />
        <path d="M6 200 h16" />
        <path d="M378 200 h16" />
      </g>
    </svg>
  );
}

/**
 * BoltMark — one small hand-drawn strike for card corners and
 * inline accents. Stroke follows currentColor.
 */
export function BoltMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none">
      <polyline
        points="13.5,2.5 7,12.5 11.5,13 9.8,21.5 17.5,10.5 12.8,10"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
