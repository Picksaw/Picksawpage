import type { ReactNode } from "react";
import Reveal from "./Reveal";
import { cn } from "../utils/cn";

/**
 * SectionHeading — the shared editorial section introduction.
 *
 * Liner-notes composition: numbered eyebrow + hairline rule, a large
 * light title (serif-italic accent words supplied by the caller via
 * <span className="serif-accent">), and a quiet subtitle. Used by
 * Selected Works, Disciplines and the flagship game block so every
 * section opens in the same authored voice.
 */

interface SectionHeadingProps {
  /** section number, e.g. "01" — rendered tabular, decorative */
  index?: string;
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
}

export default function SectionHeading({
  index,
  eyebrow,
  title,
  subtitle,
  align = "left",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div className={cn("mb-12 sm:mb-16", centered && "text-center", className)}>
      <Reveal>
        <div
          className={cn(
            "flex items-center gap-4",
            centered && "justify-center"
          )}
        >
          {index && (
            <span aria-hidden className="text-[11px] font-semibold tabular-nums tracking-[0.3em] text-slate-500">
              {index}
            </span>
          )}
          <span aria-hidden className="h-px w-10 bg-gradient-to-r from-electric/70 to-transparent rtl:bg-gradient-to-l" />
          <span className="editorial-eyebrow">{eyebrow}</span>
        </div>
      </Reveal>
      <Reveal delay={70}>
        <h2 className="bolt-text mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
          {title}
        </h2>
      </Reveal>
      {subtitle && (
        <Reveal delay={140}>
          <p
            className={cn(
              "mt-4 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg",
              centered && "mx-auto"
            )}
          >
            {subtitle}
          </p>
        </Reveal>
      )}
    </div>
  );
}
