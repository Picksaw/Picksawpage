import { ABOUT_COPY } from "./AboutSection";
import SectionHeading from "./SectionHeading";
import Reveal from "./Reveal";
import type { Lang } from "../config/siteTexts";

/**
 * Disciplines — the multidisciplinary index.
 *
 * Editorial numbered rows (the Codrops list pattern, reimplemented
 * with Motion/CSS): every discipline is one connected current in the
 * same identity, described in the site's existing bilingual copy from
 * ABOUT_COPY — no invented copy. Hover/focus is enhancement only;
 * all text is always visible and readable.
 */

export default function Disciplines({ lang }: { lang: Lang }) {
  const copy = ABOUT_COPY[lang];
  const fa = lang === "fa";

  return (
    <section id="disciplines" className="relative overflow-hidden py-24 sm:py-32">
      {/* halftone print field + ghost poster word */}
      <div aria-hidden className="halftone halftone-fade pointer-events-none absolute -end-24 top-0 h-96 w-96 opacity-60" />
      <span
        aria-hidden
        className="text-stroke-ghost pointer-events-none absolute -top-6 start-0 select-none whitespace-nowrap text-[7rem] font-black leading-none opacity-40 sm:text-[10rem] lg:text-[13rem]"
      >
        {fa ? "پیکساو" : "DISCIPLINES"}
      </span>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          index="02"
          eyebrow={fa ? "رشته‌ها" : "Disciplines"}
          title={
            fa ? (
              "رشته‌های خلاق"
            ) : (
              <>
                One identity, <span className="serif-accent">many</span> currents
              </>
            )
          }
          subtitle={copy.lead2}
        />

        <ul className="border-b border-white/8">
          {copy.disciplines.map((d, i) => (
            <Reveal key={d.name} delay={i * 60}>
              <li className="group relative flex items-start gap-4 border-t border-white/8 px-2 py-6 transition-colors duration-500 hover:bg-white/[0.025] sm:gap-8 sm:px-4 sm:py-8">
                {/* electric rule grows on hover/focus-within */}
                <span
                  aria-hidden
                  className="absolute start-0 top-0 h-full w-px origin-top scale-y-0 bg-gradient-to-b from-electric to-electric/0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100 rtl:from-electric rtl:to-electric/0"
                />
                <span
                  aria-hidden
                  className="w-8 shrink-0 pt-1 text-[11px] font-semibold tabular-nums tracking-[0.25em] text-slate-500 transition-colors duration-500 group-hover:text-electric sm:w-12 sm:text-xs"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  aria-hidden
                  className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-slate-300 transition-all duration-500 group-hover:border-electric/40 group-hover:text-electric sm:flex"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                  >
                    <path d={d.icon} />
                  </svg>
                </span>
                <span className="min-w-0 flex-1 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                  <span className="block text-lg font-bold tracking-tight text-white sm:text-2xl">
                    {d.name}
                  </span>
                  <span className="mt-1.5 block max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
                    {d.desc}
                  </span>
                </span>
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="mt-2 h-4 w-4 shrink-0 text-slate-600 opacity-0 transition-all duration-500 group-hover:text-electric group-hover:opacity-100 rtl:-scale-x-100"
                >
                  <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
