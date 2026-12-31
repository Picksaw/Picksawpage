import { SITE_TEXTS, type Lang } from "../config/siteTexts";
import Feed from "../components/Feed";
import GamePromo from "../components/GamePromo";
import Reveal from "../components/Reveal";
import { BoltField, GraffitiDivider } from "../components/art/ElectricGraffiti";
import LiquidBand from "../components/art/LiquidBand";
import { TextScramble } from "../components/mp/text-scramble";
import { useInView } from "../hooks/useInView";
import { type Post } from "../types";

interface FeedPageProps {
  lang: Lang;
  posts: Post[];
  isAdmin: boolean;
  onPostClick: (post: Post) => void;
  onDeletePost: (id: string) => void | Promise<void>;
  gameLink: string;
}

/**
 * FeedPage — the curated archive.
 *
 * Editorial archive header (start-aligned, oversized type, real
 * catalogue counts), the StormBlade flagship, then the archive grid
 * itself. Posts remain the real Worker/D1 feed — this page frames
 * them as a curated digital-art archive, not a social stream.
 */
export default function FeedPage({ lang, posts, isAdmin, onPostClick, onDeletePost, gameLink }: FeedPageProps) {
  const t = SITE_TEXTS[lang];
  const { ref: headRef, inView: headInView } = useInView<HTMLElement>({ threshold: 0.2 });

  const counts = {
    total: posts.length,
    video: posts.filter((p) => p.type === "video").length,
    image: posts.filter((p) => p.type === "image").length,
    music: posts.filter((p) => p.type === "music").length,
  };

  return (
    <div className="relative overflow-hidden">
      {/* ── archive header ── */}
      <section ref={headRef} className="relative px-4 pb-14 pt-36 sm:px-6 sm:pt-40">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute start-[-8%] top-[-10%] h-[420px] w-[420px] rounded-full bg-pk-bolt/10 blur-[120px]" />
          <BoltField seed={41} className="absolute inset-0 h-full w-full opacity-[0.12]" />
        </div>

        <div className="relative mx-auto max-w-7xl">
          <Reveal>
            <p className="editorial-eyebrow flex items-center gap-3">
              <span aria-hidden className="inline-block h-px w-10 bg-electric/70" />
              <TextScramble as="span" trigger={headInView} duration={0.7}>
                {t.archiveKicker}
              </TextScramble>
            </p>
          </Reveal>
          <Reveal delay={70}>
            <h1 className="mt-5 text-5xl font-black leading-[0.95] tracking-tight text-white sm:text-7xl lg:text-8xl">
              {lang === "en" ? (
                <>
                  The <span className="serif-accent font-normal" style={{ color: "rgb(var(--pk-electric))" }}>Archive</span>
                </>
              ) : (
                t.feedPageTitle
              )}
            </h1>
          </Reveal>
          <Reveal delay={140}>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
              {t.feedSubtitle}
            </p>
          </Reveal>

          {/* iridescent liquid-metal surface band (Paper shaders) */}
          <Reveal delay={170}>
            <LiquidBand className="mt-10 h-16 overflow-hidden rounded-2xl border border-white/10 sm:h-20" />
          </Reveal>

          {/* catalogue counts — real numbers from the feed */}
          <Reveal delay={210}>
            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/10 pt-6 text-start">
              {[
                { k: lang === "fa" ? "کل آثار" : "Works", v: counts.total },
                { k: lang === "fa" ? "تصویر" : "Images", v: counts.image },
                { k: lang === "fa" ? "ویدیو" : "Video", v: counts.video },
                { k: lang === "fa" ? "موسیقی و صدا" : "Music & sound", v: counts.music },
              ].map((s) => (
                <div key={s.k} className="flex items-baseline gap-2.5">
                  <dd className="text-2xl font-black tabular-nums text-white">{s.v}</dd>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">{s.k}</dt>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <GraffitiDivider seed={53} className="mx-auto h-10 w-full max-w-6xl px-4 opacity-70 sm:px-6" />

      {/* Game promo — StormBlade flagship */}
      <section className="relative px-4 pt-6 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <GamePromo gameLink={gameLink} lang={lang} />
        </div>
      </section>

      {/* The archive grid */}
      <div id="feed">
        <Feed posts={posts} isAdmin={isAdmin} lang={lang} onPostClick={onPostClick} onDeletePost={onDeletePost} />
      </div>
    </div>
  );
}
