import { useState } from "react";
import PostCard from "./PostCard";
import Reveal from "./Reveal";
import { type Post } from "../types";
import { SITE_TEXTS, type Lang } from "../config/siteTexts";

interface FeedProps {
  posts: Post[];
  isAdmin: boolean;
  lang?: Lang;
  onPostClick: (post: Post) => void;
  onDeletePost: (id: string) => void | Promise<void>;
}

const filterLabels: Record<Filter, { en: string; fa: string }> = {
  All: { en: "All", fa: "همه" },
  Videos: { en: "Videos", fa: "ویدیوها" },
  Images: { en: "Images", fa: "تصاویر" },
  Music: { en: "Music", fa: "موسیقی" },
};

const filters = ["All", "Videos", "Images", "Music"] as const;
type Filter = (typeof filters)[number];
const filterTypeMap: Record<Filter, Post["type"] | null> = {
  All: null,
  Videos: "video",
  Images: "image",
  Music: "music",
};

export default function Feed({ posts, isAdmin, lang = "en", onPostClick, onDeletePost }: FeedProps) {
  const [active, setActive] = useState<Filter>("All");

  const filtered =
    active === "All" ? posts : posts.filter((p) => p.type === filterTypeMap[active]);

  const countFor = (f: Filter) =>
    f === "All" ? posts.length : posts.filter((p) => p.type === filterTypeMap[f]).length;

  return (
    <section className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header */}
        <div className="mb-10 flex flex-col gap-6 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Reveal>
              <p className="editorial-eyebrow flex items-center gap-3">
                <span aria-hidden className="text-slate-600">02</span>
                <span aria-hidden className="inline-block h-px w-8 bg-electric/70" />
                {SITE_TEXTS[lang].archiveKicker}
              </p>
            </Reveal>
            <Reveal delay={60}>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
                {lang === "en" ? (
                  <>
                    Latest <span className="serif-accent font-normal">entries</span>
                  </>
                ) : (
                  SITE_TEXTS[lang].feedPageTitle
                )}
              </h2>
            </Reveal>
            <Reveal delay={120}>
              <p className="mt-3 max-w-lg text-base text-slate-400 sm:text-lg">
                {SITE_TEXTS[lang].feedSubtitle}
              </p>
            </Reveal>
          </div>

          <Reveal delay={100}>
            <div
              className="flex gap-1.5 rounded-2xl border border-white/10 bg-white/5 p-1 backdrop-blur-md"
              role="group"
              aria-label={lang === "fa" ? "فیلتر محتوا" : "Filter feed by media type"}
            >
              {filters.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setActive(f)}
                  aria-pressed={active === f}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition-all duration-300 ${
                    active === f
                      ? "border border-electric/40 bg-electric/15 text-white shadow-[0_0_18px_rgb(var(--pk-electric)/0.22)]"
                      : "border border-transparent text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {filterLabels[f][lang] || filterLabels[f].en}
                  <span aria-hidden className="ms-1.5 text-[10px] tabular-nums opacity-60">
                    {countFor(f)}
                  </span>
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 text-slate-500">
              <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="text-lg font-medium text-slate-400">{lang === "fa" ? "هنوز پستی وجود ندارد" : "No posts yet"}</p>
            <p className="mt-1 text-sm text-slate-600">
              {isAdmin ? (lang === "fa" ? "روی 'پست جدید' کلیک کنید تا اولین محتوا را آپلود کنید." : "Click 'New post' to upload your first content.") : (lang === "fa" ? "بعداً برای محتوای جدید برگردید." : "Check back later for new content.")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((post, i) => (
              <Reveal key={post.id} delay={i * 60}>
                <PostCard
                  post={post}
                  isAdmin={isAdmin}
                  index={i}
                  onClick={() => onPostClick(post)}
                  onDelete={onDeletePost}
                />
              </Reveal>
            ))}
          </div>
        )}

      </div>
    </section>
  );
}
