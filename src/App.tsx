import { useState, useCallback, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Lenis from "lenis";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import FeedPage from "./pages/FeedPage";
import AboutPage from "./pages/AboutPage";
import NotFoundPage from "./pages/NotFoundPage";
import AdminPanel from "./components/AdminPanel";
import PostModal from "./components/PostModal";
import LoginModal from "./components/LoginModal";
import FloatingDock from "./components/FloatingDock";
import CursorFX from "./components/CursorFX";
import Loader from "./components/Loader";
import { SoundProvider } from "./audio/SoundProvider";
import { setLenis, getLenis } from "./lib/lenis";
import { useAdmin } from "./hooks/useAdmin";
import { useLanguage } from "./hooks/useLanguage";
import {
  fetchPosts,
  createPostApi,
  deletePostApi,
  AuthError,
  type NewPostInput,
} from "./api/posts";
import { type Post } from "./types";
import { SITE_TEXTS } from "./config/siteTexts";
import { GAME_LINK } from "./config/siteLinks";
import Seo from "./components/Seo";
import { AboutStaticText } from "./components/AboutSection";

// GAME_LINK lives in config/siteLinks (single source of truth);
// re-exported here for existing importers.
export { GAME_LINK };

/** Reset scroll to the top whenever the route changes. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const { lang, toggle } = useLanguage();
  const { isAdmin, login, logout } = useAdmin();

  const [posts, setPosts] = useState<Post[]>([]);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [introDone, setIntroDone] = useState(false);

  // ── smooth scroll spine ────────────────────────────────────
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    setLenis(lenis);
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // ── load posts from Worker/D1 ──────────────────────────────
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const loaded = await fetchPosts();
        if (!cancelled) setPosts(loaded);
      } catch {
        if (!cancelled) setPosts([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // ── post/auth handlers ─────────────────────────────────────
  const handleAddPost = useCallback(
    async (input: NewPostInput): Promise<void> => {
      try {
        const saved = await createPostApi(input);
        setPosts((prev) => [saved, ...prev]);
      } catch (err) {
        if (err instanceof AuthError) logout();
        throw err;
      }
    },
    [logout]
  );

  const handleDeletePost = useCallback(
    async (id: string): Promise<void> => {
      try {
        await deletePostApi(id);
        setPosts((prev) => prev.filter((p) => p.id !== id));
      } catch (err) {
        if (err instanceof AuthError) logout();
        throw err;
      }
    },
    [logout]
  );

  const handlePostClick = useCallback((post: Post) => setSelectedPost(post), []);
  const handleCloseModal = useCallback(() => setSelectedPost(null), []);

  const handleLogin = useCallback(
    async (password: string): Promise<boolean> => {
      const success = await login(password);
      if (success) setShowLogin(false);
      return success;
    },
    [login]
  );

  const handleAdminOpen = useCallback(() => {
    if (isAdmin) setShowAdmin(true);
    else setShowLogin(true);
  }, [isAdmin]);

  const handleLogout = useCallback(() => logout(), [logout]);

  const t = SITE_TEXTS[lang];

  return (
    <SoundProvider>
      <ScrollToTop />
      <Seo lang={lang} />
      <div className="relative min-h-screen overflow-x-hidden bg-ink-950 text-slate-100 antialiased">
        {/* film grain — print texture, not weather */}
        <div aria-hidden className="grain pointer-events-none fixed inset-0 z-[80] opacity-[0.05]" />
        <CursorFX />

        <div
          className="relative z-10"
          dir={lang === "fa" ? "rtl" : "ltr"}
          style={{ visibility: introDone ? undefined : "hidden" }}
        >
          <a
            href="#top"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-slate-900"
          >
            {t.skipLink}
          </a>

          <Header
            isAdmin={isAdmin}
            lang={lang}
            onAdminOpen={handleAdminOpen}
            onLoginOpen={() => setShowLogin(true)}
            onLogout={handleLogout}
            onToggleLang={toggle}
          />

          <main>
            <Routes>
              <Route path="/" element={<HomePage lang={lang} introDone={introDone} />} />
              <Route path="/about" element={<AboutPage lang={lang} />} />
              <Route
                path="/feed"
                element={
                  <FeedPage
                    lang={lang}
                    posts={posts}
                    isAdmin={isAdmin}
                    onPostClick={handlePostClick}
                    onDeletePost={handleDeletePost}
                    gameLink={GAME_LINK}
                  />
                }
              />
              <Route path="*" element={<NotFoundPage lang={lang} />} />
            </Routes>
          </main>

          {/* Crawlable + screen-reader About bio (the visible version
              is the About page) */}
          <AboutStaticText />

          {/* Footer */}
          <footer className="relative border-t border-white/8 py-12">
            <div
              aria-hidden
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-electric/40 to-transparent"
            />
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                <p className="logo-wordmark text-sm font-bold text-white">
                  Pick<span className="text-electric">saw</span>
                </p>
                <p className="text-center text-xs text-slate-600">
                  {t.footerCredit.replace("{year}", String(new Date().getFullYear()))}
                </p>
                <p className="text-xs text-slate-700">{t.footerTagline}</p>
              </div>
            </div>
          </footer>
        </div>

        {/* the signal hub — contact + sound */}
        <FloatingDock lang={lang} />

        {/* Login modal */}
        {showLogin && <LoginModal onLogin={handleLogin} onClose={() => setShowLogin(false)} />}

        {/* Admin modal — only when logged in */}
        {showAdmin && isAdmin && (
          <AdminPanel onAddPost={handleAddPost} onClose={() => setShowAdmin(false)} />
        )}

        {/* Post modal */}
        {selectedPost && <PostModal post={selectedPost} onClose={handleCloseModal} />}

        {/* premium intro — last so it sits above everything */}
        {!introDone && <Loader onDone={() => setIntroDone(true)} lang={lang} />}
      </div>
    </SoundProvider>
  );
}
