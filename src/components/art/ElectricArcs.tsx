import { useEffect, useRef, useState } from "react";

/**
 * ElectricArcs — procedurally generated jagged lightning arcs.
 *
 * Adapted from `electric-arcs` in the Opus Motion Library
 * (github.com/GovinduSasanka/opus-motion-library, MIT License,
 * Copyright (c) 2026 Govindu Sasanka — see docs/THIRD_PARTY_LICENSES.md).
 * The midpoint-displacement bolt math (`boltPoints`), seeded mulberry32
 * RNG and drop-out flicker are ported faithfully; what changed:
 *   · Remotion frame clock → requestAnimationFrame (plain React)
 *   · violet demo palette → Picksaw electric core / bolt glow
 *   · frenetic 1–2 frame re-randomisation → calm, art-directed holds
 *     (the hero "slow crawl" runs a ~480 ms cadence, sparse arcs)
 *
 * Modes: `around` (arcs crawl along/out of a ring — around the hero
 * logo) and `between` (arcs jump between two points — the flagship
 * panel edge on hover). Fully transparent background; pointer-events
 * none. Pauses off-screen; renders one static frame for reduced motion.
 */

/** seeded PRNG (mulberry32) — same generator family as the source. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const range = (r: () => number, a: number, b: number) => a + (b - a) * r();

/** Midpoint-displacement lightning polyline between two points. */
function boltPoints(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r: () => number,
  levels = 5,
  disp = 0.25
): [number, number][] {
  let pts: [number, number][] = [
    [x1, y1],
    [x2, y2],
  ];
  for (let l = 0; l < levels; l++) {
    const next: [number, number][] = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      const dx = bx - ax;
      const dy = by - ay;
      const len = Math.hypot(dx, dy) || 1;
      const off = (r() * 2 - 1) * disp * len;
      next.push([(ax + bx) / 2 + (-dy / len) * off, (ay + by) / 2 + (dx / len) * off]);
      next.push(pts[i + 1]);
    }
    pts = next;
  }
  return pts;
}

const polyline = (pts: [number, number][]) =>
  "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L");

interface Arc {
  d: string;
  o: number;
}

export interface ElectricArcsProps {
  mode: "around" | "between";
  /** SVG viewBox, e.g. "0 0 400 400" */
  viewBox: string;
  /** around-mode ring centre (viewBox units) */
  cx?: number;
  cy?: number;
  /** around-mode ring radius */
  radius?: number;
  /** around-mode outward reach */
  reach?: number;
  /** between-mode endpoints (viewBox units) */
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  /** max simultaneous arcs */
  count?: number;
  /** ms between re-randomisations (calm = larger) */
  holdMs?: number;
  /** core stroke colour (near-white electric) */
  core?: string;
  /** glow stroke colour (lightning blue) */
  glow?: string;
  /** target envelope 0..1 (hover fades handled by the parent) */
  opacity?: number;
  seed?: number;
  className?: string;
}

export default function ElectricArcs({
  mode,
  viewBox,
  cx = 200,
  cy = 200,
  radius = 150,
  reach = 64,
  x1 = 40,
  y1 = 40,
  x2 = 360,
  y2 = 40,
  count = 6,
  holdMs = 480,
  core = "#C9F6FF",
  glow = "#176BFF",
  opacity = 0.6,
  seed = 7,
  className,
}: ElectricArcsProps) {
  const wrapRef = useRef<SVGSVGElement>(null);
  const envRef = useRef(0);
  const [arcs, setArcs] = useState<Arc[]>([]);
  const [env, setEnv] = useState(0);
  const [reduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  // latest props for the rAF loop (avoid restarting the loop on change)
  const cfg = useRef({ mode, cx, cy, radius, reach, x1, y1, x2, y2, count, holdMs, seed });
  cfg.current = { mode, cx, cy, radius, reach, x1, y1, x2, y2, count, holdMs, seed };
  const targetOpacity = useRef(opacity);
  targetOpacity.current = opacity;

  useEffect(() => {
    const generate = (tick: number): Arc[] => {
      const c = cfg.current;
      const out: Arc[] = [];
      const n = c.count;
      for (let i = 0; i < n; i++) {
        const r = rng(c.seed * 100003 + tick * 977 + i * 31);
        if (r() < 0.18) continue; // drop-outs = flicker (source behavior)
        const o = range(r, 0.35, 0.95);
        let pts: [number, number][];
        if (c.mode === "between") {
          const jx = (r() - 0.5) * 10;
          const jy = (r() - 0.5) * 8;
          pts = boltPoints(c.x1 + jx, c.y1 + jy, c.x2 - jx, c.y2 - jy, r, 5, 0.16);
        } else {
          // around: mostly outward strikes from the ring, some tangential crawls
          const a = r() * Math.PI * 2;
          const sx = c.cx + Math.cos(a) * c.radius;
          const sy = c.cy + Math.sin(a) * c.radius;
          if (r() < 0.32) {
            const a2 = a + 0.45 + r() * 0.5;
            const ex = c.cx + Math.cos(a2) * (c.radius + (r() - 0.5) * 8);
            const ey = c.cy + Math.sin(a2) * (c.radius + (r() - 0.5) * 8);
            pts = boltPoints(sx, sy, ex, ey, r, 4, 0.14);
          } else {
            const rr = c.radius + c.reach * (0.45 + r() * 0.55);
            const ex = c.cx + Math.cos(a + (r() - 0.5) * 0.5) * rr;
            const ey = c.cy + Math.sin(a + (r() - 0.5) * 0.5) * rr;
            pts = boltPoints(sx, sy, ex, ey, r, 5, 0.22);
          }
        }
        out.push({ d: polyline(pts), o });
        // occasional short branch off a mid-segment — hand-drawn feel
        if (r() < 0.3 && pts.length > 6) {
          const mid = pts[Math.floor(pts.length / 2)];
          const bAng = r() * Math.PI * 2;
          const blen = 14 + r() * 26;
          const bx = mid[0] + Math.cos(bAng) * blen;
          const by = mid[1] + Math.sin(bAng) * blen;
          out.push({ d: polyline(boltPoints(mid[0], mid[1], bx, by, r, 3, 0.3)), o: o * 0.7 });
        }
      }
      return out;
    };

    if (reduced) {
      setArcs(generate(0));
      setEnv(opacity);
      envRef.current = opacity;
      return;
    }

    const el = wrapRef.current;
    let raf = 0;
    let visible = true;
    let tick = 0;
    let lastGen = -Infinity;
    let lastEnvUpdate = 0;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      // envelope easing toward the parent's target opacity
      const diff = targetOpacity.current - envRef.current;
      if (Math.abs(diff) > 0.002 && now - lastEnvUpdate > 33) {
        envRef.current += diff * 0.18;
        lastEnvUpdate = now;
        setEnv(envRef.current);
      }
      if (now - lastGen >= cfg.current.holdMs) {
        lastGen = now;
        tick += 1;
        setArcs(generate(tick));
      }
    };
    raf = requestAnimationFrame(loop);

    const io = el && "IntersectionObserver" in window
      ? new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 })
      : null;
    if (el && io) io.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  if (env <= 0.01 && arcs.length === 0) {
    return (
      <svg ref={wrapRef} aria-hidden viewBox={viewBox} className={className} fill="none" />
    );
  }

  return (
    <svg ref={wrapRef} aria-hidden viewBox={viewBox} className={className} fill="none">
      {/* glow pass */}
      {arcs.map((a, i) => (
        <path key={`g${i}`} d={a.d} stroke={glow} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity={0.14 * a.o * env} />
      ))}
      {/* white-electric core */}
      {arcs.map((a, i) => (
        <path key={`c${i}`} d={a.d} stroke={core} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity={0.85 * a.o * env} />
      ))}
    </svg>
  );
}
