import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import type { Lang } from "../config/siteTexts";

/**
 * Loader — the intro, tuned to the chrome identity.
 *
 * Sequence: black → the PICKSAW wordmark letters stagger in → an
 * electric hairline charges across → the interface fades in.
 * Returning visitors (sessionStorage) get a 600ms whisper instead.
 * Reduced-motion users skip straight to the site.
 *
 * Progress is a designed time-based ramp (the site's real payload is
 * the streamed master GLB, which loads behind the scenes — the intro
 * never holds the page hostage to it).
 */

const WORDMARK = "PICKSAW";

const STAGES: { upTo: number; en: string; fa: string }[] = [
  { upTo: 35, en: "Charging the current…", fa: "در حال شارژ جریان…" },
  { upTo: 75, en: "Polishing chrome…", fa: "در حال صیقل کروم…" },
  { upTo: 99.99, en: "Final touches…", fa: "لمس‌های پایانی…" },
  { upTo: Infinity, en: "Ready", fa: "آماده" },
];

function stageFor(pct: number, lang: Lang): string {
  const s = STAGES.find((s) => pct < s.upTo) ?? STAGES[STAGES.length - 1];
  return lang === "fa" ? s.fa : s.en;
}

export default function Loader({
  onDone,
  lang,
}: {
  onDone: () => void;
  lang: Lang;
}) {
  const [show, setShow] = useState(true);
  const [pct, setPct] = useState(0);
  const timersRef = useRef<number[]>([]);
  // The intro clock must not reset when App re-renders (new onDone
  // identity re-runs this effect) — anchor it to the first mount.
  const startedAtRef = useRef(0);
  if (startedAtRef.current === 0) startedAtRef.current = performance.now();

  const returning = useMemo(() => {
    try {
      return sessionStorage.getItem("picksaw:v2intro") === "1";
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = "hidden";

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minTime = reduced ? 150 : returning ? 620 : 2350;

    const startedAt = startedAtRef.current;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      try {
        sessionStorage.setItem("picksaw:v2intro", "1");
      } catch {
        /* ignore */
      }
      setPct(100);
      setShow(false);
      // brief fade-out while still mounted, then hand over to App
      timersRef.current.push(window.setTimeout(() => onDone(), 340));
    };

    const tick = () => {
      const elapsed = performance.now() - startedAt;
      const t = Math.min(1, elapsed / minTime);
      // ease-out ramp — fast early charge, gentle landing
      const eased = 1 - Math.pow(1 - t, 3);
      setPct(Math.min(100, Math.round(eased * 100)));
      if (t >= 1) {
        finish();
        return;
      }
      timersRef.current.push(window.setTimeout(tick, 33));
    };
    tick();

    return () => {
      timersRef.current.forEach(window.clearTimeout);
      timersRef.current = [];
      document.documentElement.style.overflow = "";
    };
    // onDone identity intentionally excluded — anchored to first mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [returning]);

  return (
    <motion.div
      aria-hidden={!show}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050505] transition-opacity duration-300"
      style={{ opacity: show ? 1 : 0, pointerEvents: show ? "auto" : "none" }}
    >
      {/* faint print textures in the corners */}
      <div aria-hidden className="halftone halftone-fade pointer-events-none absolute -top-10 -start-10 h-56 w-56 opacity-40" />
      <div aria-hidden className="scratch-hatch pointer-events-none absolute inset-x-0 bottom-0 h-8 opacity-50" />

      {/* wordmark — letters stagger in like struck type */}
      <div className="relative flex items-baseline" dir="ltr">
        {WORDMARK.split("").map((ch, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 + i * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="text-3xl font-black tracking-[0.28em] text-white sm:text-4xl"
          >
            {ch}
          </motion.span>
        ))}
        <motion.span
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.55, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="origin-left ps-2 text-3xl font-black tracking-normal sm:text-4xl"
          style={{ color: "rgb(var(--pk-electric))" }}
        >
          .
        </motion.span>
      </div>

      {/* charging hairline */}
      <div className="mt-8 h-px w-56 overflow-hidden bg-white/10 sm:w-72">
        <div
          className="h-full transition-[width] duration-100 ease-linear"
          style={{
            width: `${pct}%`,
            background: "linear-gradient(90deg, rgb(var(--pk-bolt)), rgb(var(--pk-electric)))",
            boxShadow: "0 0 12px rgb(var(--pk-electric) / 0.7)",
          }}
        />
      </div>

      <div className="mt-4 flex h-5 items-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] text-slate-500">
        <span>{stageFor(pct, lang)}</span>
        <span aria-hidden className="text-slate-700">/</span>
        <span className="tabular-nums text-slate-300">{pct}%</span>
      </div>
    </motion.div>
  );
}
