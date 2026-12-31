import { useState } from "react";
import Reveal from "./Reveal";
import { SITE_TEXTS, type Lang } from "../config/siteTexts";
import { SITE_IMAGES } from "../config/siteImages";
import { BoltField } from "./art/ElectricGraffiti";
import ElectricArcs from "./art/ElectricArcs";
import { BorderTrail } from "./mp/border-trail";

/**
 * GamePromo — StormBlade flagship treatment.
 *
 * Editorial composition in fixed brand electric (cyan `#00E5FF` →
 * lightning `#176BFF`, never theme-retinted and never the old
 * indigo/purple gradient): numbered eyebrow, oversized mixed-type
 * title (sans black + serif italic), halftone/scratch print textures,
 * the real game icon, and one unambiguous Play action to the real
 * game URL. No invented genre/feature claims — copy stays factual.
 */

interface GamePromoProps {
  gameLink: string;
  lang?: Lang;
}

export default function GamePromo({ gameLink, lang = "en" }: GamePromoProps) {
  const [hot, setHot] = useState(false);
  const hasLink = gameLink.trim().length > 0;
  const t = SITE_TEXTS[lang];
  const host = (() => {
    try {
      return new URL(gameLink).hostname;
    } catch {
      return "picksaw.ir";
    }
  })();

  return (
    <section className="relative" aria-label="Stormblade">
      <Reveal>
        <div
          className="group glass-strong bolt-lit relative overflow-hidden rounded-[2rem] shadow-2xl shadow-black/50"
          onMouseEnter={() => setHot(true)}
          onMouseLeave={() => setHot(false)}
        >
          {/* fixed-brand electric wash (independent of atmosphere theme) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 60% 90% at 12% 20%, rgb(var(--pk-electric) / 0.10), transparent 55%), radial-gradient(ellipse 50% 80% at 95% 90%, rgb(var(--pk-bolt) / 0.12), transparent 55%)",
            }}
          />
          <div aria-hidden className="halftone halftone-fade pointer-events-none absolute -top-16 end-0 h-64 w-64 opacity-70" />
          <div aria-hidden className="scratch-hatch pointer-events-none absolute inset-x-0 bottom-0 h-10 opacity-60" />
          {/* authored graffiti corner + cropped ghost wordmark */}
          <BoltField seed={19} className="pointer-events-none absolute -top-6 end-0 h-64 w-[30rem] opacity-25" />
          <span
            aria-hidden
            dir="ltr"
            className="text-iridescent pointer-events-none absolute -bottom-7 start-4 select-none whitespace-nowrap text-7xl font-black leading-none opacity-[0.08] sm:text-8xl"
          >
            STORMBLADE
          </span>

          {/* current running the frame's edge (Motion Primitives) */}
          <div className="border-trail-guard absolute inset-0">
            <BorderTrail
              size={64}
              transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
              className="rounded-full bg-cyan-200 shadow-[0_0_18px_4px_rgb(var(--pk-electric)/0.55)]"
            />
          </div>
          {/* arcs jump the top edge on hover (Opus-adapted) */}
          <ElectricArcs
            mode="between"
            viewBox="0 0 1200 540"
            x1={64}
            y1={30}
            x2={460}
            y2={30}
            count={3}
            holdMs={210}
            seed={29}
            opacity={hot ? 0.75 : 0}
            className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
          />

          <div className="relative flex flex-col items-start gap-8 px-6 py-8 sm:px-10 sm:py-10 lg:flex-row lg:items-center lg:gap-12">
            {/* game icon in a framed plate — tilts a degree on hover */}
            <div className="relative shrink-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-2 group-hover:scale-[1.03]">
              <div
                aria-hidden
                className="absolute inset-0 -m-3 rounded-[2rem] blur-2xl transition-opacity duration-700 group-hover:opacity-100"
                style={{ background: "rgb(var(--pk-electric) / 0.18)", opacity: 0.6 }}
              />
              <img
                src={SITE_IMAGES.gameIcon}
                alt="Stormblade"
                className="relative h-24 w-24 rounded-3xl border border-white/15 object-cover shadow-[0_18px_50px_rgba(0,0,0,0.55)] sm:h-36 sm:w-36"
                draggable={false}
              />
              <span
                aria-hidden
                className="absolute -bottom-2 -end-2 rounded-full border border-white/15 bg-black/70 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.22em] text-white/80 backdrop-blur-sm"
              >
                № 001
              </span>
            </div>

            {/* title block */}
            <div className="min-w-0 flex-1 text-start">
              <p className="editorial-eyebrow flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>{t.stormbladeKicker}</span>
                <span aria-hidden className="text-slate-600">/</span>
                <span dir="ltr" className="normal-case tracking-normal text-slate-400">
                  {host}
                </span>
              </p>
              <h3 className="mt-3 text-5xl font-black leading-none tracking-tight text-white sm:text-6xl lg:text-7xl">
                Storm
                <span
                  className="serif-accent ps-1 font-normal"
                  style={{ color: "rgb(var(--pk-electric))" }}
                >
                  blade
                </span>
              </h3>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400 sm:text-base">
                {lang === "fa"
                  ? "بازی برگزیدهٔ پیکساو — از همین‌جا مستقیم بازی کنید."
                  : "Picksaw's featured game — play it right from here."}
              </p>
            </div>

            {/* editorial slash divider (desktop) */}
            <span
              aria-hidden
              className="hidden h-24 w-px shrink-0 bg-gradient-to-b from-transparent via-electric/40 to-transparent lg:block"
            />

            {/* play action */}
            <a
              href={hasLink ? gameLink : undefined}
              target={hasLink ? "_blank" : undefined}
              rel={hasLink ? "noopener noreferrer" : undefined}
              onClick={(e) => {
                if (!hasLink) e.preventDefault();
              }}
              aria-disabled={!hasLink || undefined}
              className={`group/btn relative inline-flex shrink-0 items-center gap-2.5 overflow-hidden rounded-2xl px-7 py-3.5 text-sm font-black tracking-wide transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 ${
                hasLink
                  ? "text-slate-950 shadow-[0_10px_36px_rgb(var(--pk-electric)/0.35)] hover:scale-[1.04] hover:shadow-[0_14px_44px_rgb(var(--pk-electric)/0.5)]"
                  : "cursor-not-allowed bg-white/10 text-slate-500"
              }`}
              style={
                hasLink
                  ? {
                      background:
                        "linear-gradient(100deg, rgb(var(--pk-electric)), rgb(var(--pk-bolt)))",
                    }
                  : undefined
              }
            >
              <svg
                className="h-4 w-4 transition-transform duration-300 group-hover/btn:scale-125"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden
              >
                <path d="M8 5v14l11-7z" />
              </svg>
              {t.playButton || (lang === "fa" ? "بازی کنید" : "Play Now")}
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
