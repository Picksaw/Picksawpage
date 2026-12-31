import { useState } from "react";
import { motion } from "motion/react";
import { SITE_TEXTS, type Lang } from "../config/siteTexts";
import Logo3D from "./Logo3D";
import MagneticButton from "./ui/MagneticButton";
import { BoltField, BoltMark, SprayRing } from "./art/ElectricGraffiti";
import ElectricArcs from "./art/ElectricArcs";
import HaloDust from "./art/HaloDust";
import { SpinningText } from "./mp/spinning-text";
import { scrollToTarget } from "../lib/lenis";

/**
 * Hero — the editorial identity statement.
 *
 * Asymmetric magazine composition on near-black: hand-drawn electric
 * graffiti fields, a giant ghost wordmark, oversized type with one
 * serif-italic accent word, and the real master GLB logo presented
 * as a physical chrome object inside a sprayed ring. Motion is
 * sequenced after the intro loader (`play` ⇒ introDone).
 */

/** Word-by-word reveal — never character-by-character.
 *  `accentLastWord` sets the final word in editorial serif italic
 *  (latin only — Persian relies on Vazirmatn for its own contrast). */
function KineticTitle({
  text,
  delay = 0,
  accentLastWord = false,
  play = true,
}: {
  text: string;
  delay?: number;
  accentLastWord?: boolean;
  play?: boolean;
}) {
  const words = text.split(" ");
  return (
    <span className="inline-block">
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          className="inline-block overflow-hidden pb-1 align-bottom"
        >
          <motion.span
            className={`inline-block${accentLastWord && i === words.length - 1 ? " serif-accent font-normal" : ""}`}
            initial={{ y: "110%", opacity: 0 }}
            animate={play ? { y: 0, opacity: 1 } : { y: "110%", opacity: 0 }}
            transition={{
              delay: delay + i * 0.09,
              duration: 0.7,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {w}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

const fadeUp = (play: boolean, delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: play ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
  transition: { delay, duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
});

export default function Hero({ lang, play = true }: { lang: Lang; play?: boolean }) {
  const t = SITE_TEXTS[lang];
  const [reduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden px-4 pb-24 pt-32 sm:px-6 sm:pt-36"
    >
      {/* ── atmosphere: blooms + authored graffiti field ── */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute end-[-10%] top-[8%] h-[560px] w-[560px] rounded-full bg-electric/10 blur-[130px] animate-pulse-slow" />
        <div className="absolute bottom-[-18%] start-[-6%] h-[440px] w-[440px] rounded-full bg-pk-bolt/10 blur-[120px]" />
        <BoltField className="absolute inset-0 h-full w-full opacity-[0.16]" />
        <div className="halftone halftone-fade absolute -top-8 start-6 h-48 w-72 opacity-50" />
        {/* ghost wordmark across the foot of the hero */}
        <span
          dir="ltr"
          className="text-stroke-ghost absolute -bottom-6 start-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[19vw] font-black leading-none tracking-tight opacity-60 lg:text-[15rem]"
        >
          PICKSAW
        </span>
      </div>

      {/* vertical side label (desktop furniture) */}
      <span
        aria-hidden
        className="absolute start-6 top-1/2 hidden -translate-y-1/2 rotate-180 text-[10px] font-semibold uppercase tracking-[0.4em] text-slate-600 [writing-mode:vertical-rl] xl:block"
      >
        {lang === "fa" ? "هویت دیجیتال — کروم · جریان · جوهر" : "Digital identity — chrome · current · ink"}
      </span>
      <span
        aria-hidden
        className="absolute end-6 top-1/2 hidden -translate-y-1/2 text-[10px] font-semibold uppercase tracking-[0.4em] text-slate-600 [writing-mode:vertical-rl] xl:block"
      >
        Vol. 01 — Selected works & experiments
      </span>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-6">
        {/* ── type block ── */}
        <div className="lg:col-span-7">
          <motion.div
            {...fadeUp(play, 0.1)}
            className="glass mb-8 inline-flex items-center gap-2.5 rounded-full px-4 py-1.5"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-electric" />
            </span>
            <span className="text-xs font-medium tracking-wide text-slate-300 sm:text-sm">
              {t.siteSubtitle}
            </span>
          </motion.div>

          <h1 className="max-w-3xl text-[2.75rem] font-bold leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[5.25rem]">
            <KineticTitle text={t.heroTitle} delay={0.2} accentLastWord={lang === "en"} play={play} />
          </h1>

          <motion.p
            {...fadeUp(play, 0.55)}
            className="mt-7 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg"
          >
            {t.heroSubtitle}
          </motion.p>

          <motion.div
            {...fadeUp(play, 0.72)}
            className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center"
          >
            <MagneticButton onClick={() => scrollToTarget("#templates")}>
              {t.heroCta}
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  d="M19 9l-7 7-7-7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </MagneticButton>
            <MagneticButton variant="ghost" href="#/feed">
              {t.exploreButton}
            </MagneticButton>
          </motion.div>

          <motion.p
            {...fadeUp(play, 0.88)}
            className="mt-12 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500"
          >
            <span>{t.footerTagline}</span>
            <span aria-hidden className="text-electric">/</span>
            <span dir="ltr">RING — STAR — CHEVRON</span>
          </motion.p>
        </div>

        {/* ── the master logo as art object ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={play ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
          transition={{ delay: 0.45, duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 lg:-ms-6"
        >
          <div className="relative mx-auto h-64 w-64 sm:h-80 sm:w-80 lg:h-[26rem] lg:w-[26rem]">
            {/* sprayed halo + bloom behind the object */}
            <SprayRing className="absolute inset-0 h-full w-full scale-[1.18] opacity-90" />
            <div
              aria-hidden
              className="absolute inset-8 rounded-full blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, rgb(var(--pk-electric) / 0.16) 0%, rgb(var(--pk-bolt) / 0.08) 55%, transparent 72%)",
              }}
            />
            {/* confined electric dust inside the halo (masked field) */}
            <HaloDust className="pointer-events-none absolute inset-0" />
            <div className="absolute inset-0">
              <Logo3D fill forceCanvas />
            </div>
            {/* procedural arcs crawling around the ring (Opus-adapted) */}
            <ElectricArcs
              mode="around"
              viewBox="0 0 400 400"
              cx={200}
              cy={200}
              radius={150}
              reach={56}
              count={7}
              holdMs={480}
              seed={11}
              opacity={play ? 0.55 : 0}
              className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
            />
            {/* spinning editorial badge, framing the mark */}
            <div
              aria-hidden
              className="absolute -bottom-3 -end-3 z-20 h-24 w-24 text-slate-300/75 sm:-bottom-5 sm:-end-5 sm:h-28 sm:w-28"
            >
              {reduced ? (
                <svg viewBox="0 0 100 100" className="h-full w-full">
                  <defs>
                    <path id="hero-badge-circle" d="M50,8 a42,42 0 1,1 -0.01,0" fill="none" />
                  </defs>
                  <text fontSize="8" letterSpacing="2.2" fill="currentColor">
                    <textPath href="#hero-badge-circle">
                      PICKSAV • CHROME • CURRENT • INK •
                    </textPath>
                  </text>
                </svg>
              ) : (
                <SpinningText
                  duration={44}
                  fontSize={0.66}
                  radius={8.4}
                  className="h-full w-full font-semibold uppercase"
                >
                  PICKSAV • CHROME • CURRENT • INK • PICKSAV • CHROME •
                </SpinningText>
              )}
              <BoltMark className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-electric" />
            </div>
          </div>
          <p
            dir="ltr"
            className="mt-5 text-center text-[10px] font-medium uppercase tracking-[0.3em] text-slate-600"
          >
            PICKSAW_MASTER — original asset, lit live
          </p>
        </motion.div>
      </div>

      {/* scroll cue */}
      <motion.div
        {...fadeUp(play, 1.25)}
        className="absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2"
      >
        <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-slate-500">
          {t.scrollHint}
        </span>
        <span className="flex h-10 w-6 items-start justify-center rounded-full border border-white/15 p-1.5">
          <span className="h-2 w-1 animate-scroll-dot rounded-full bg-electric/80" />
        </span>
      </motion.div>
    </section>
  );
}
