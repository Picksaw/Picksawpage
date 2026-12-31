# Picksaw — Full Website Upgrade

Research → Design → Build → Integrate → Verify, on branch
`arena/11ae099a-picksawpage`. Companion docs: `GLB_ASSET.md` (master
asset provenance/hash) and `docs/brand-guidelines.md` (identity source
of truth). Skills consulted in-repo: `.agents/skills/design-system`
(three-layer tokens), `brand`, and `ui-ux-pro-max` (pre-delivery
checklist: visual quality / interaction / responsive / accessibility).

## Stage 1 — Audit (existing site, preserved unless noted)

| Area | State found | Decision |
|---|---|---|
| Routes | `#/` Home (3D Journey), `#/about`, `#/feed`, 404; HashRouter | **Preserve all routes, APIs, admin, themes** |
| Home (WebGL) | Full-screen scroll-driven 3D Journey: GhostCard emblem → headline → template gallery in a neon city (`Corridor`) | Preserve as the capable-browser experience; upgrade its logo/headline surfaces |
| Home (classic) | 2D hero + TemplatesUniverse + TrustStats + ProcessTimeline + Contact, rendered only without WebGL / reduced-motion | **Primary upgrade surface**: hero composition, Selected Works, Disciplines, StormBlade flagship, Contact |
| `Logo3D` | Procedural extruded "P" (`makePGeometry`) with a custom material retinted per theme | **Replaced** with the master GLB + animation rig (Stage 3); mobile/no-WebGL SVG glyph kept |
| GhostCard | Holographic trading card, ghost letterform via smoke-shader RTT | Preserve — separate artistic element, not the site logo |
| Feed (`#/feed`) | Real posts API (Worker/D1), filters All/Videos/Images/Music, like/delete, PostModal | Preserve data flow; upgrade filter/card presentation + keyboard access |
| StormBlade | `GamePromo` card with indigo/purple gradients (banned cliché) | **Redesign** to flagship editorial treatment, brand cyan/blue |
| About | `/about` 3D walk + classic `AboutSection` with real bilingual copy, disciplines, skills | Preserve; classic sections reuse its discipline copy verbatim |
| Design tokens | Theme-swapped `--accent` system (storm/dawn/dusk), glass/bolt utilities, Sora + Vazirmatn | Extend with fixed brand primitives + editorial serif (Stage 2), no breaking changes |
| Templates | 6 real templates (`templatesConfig`), hover live-preview, preview modal | Preserve behavior; editorial header + card numbering |

## Stage 1 — Research manifest (evaluated, not link-collected)

Licenses verified against each repo on GitHub (2026-12-31). Principle:
**adopt patterns, reimplement originally; add no overlapping library.**

| Resource | License | Verdict / use |
|---|---|---|
| Motion (`motiondivision/motion`, ★38k) | MIT | **Kept** — already the site's animation system (`motion` pkg). All new motion uses it; no second system. |
| GSAP (`greensock/GSAP`, ★33k) | GreenSock standard no-charge license (not MIT/SPDX) | **Not adopted** — competing animation system + non-MIT terms; Motion covers the needs. |
| three.js / R3F / drei (`pmndrs/*`) | MIT | **Kept** — logo rig builds on them; `RoomEnvironment` (three-stdlib, MIT) for procedural reflections, zero fetch. |
| shadcn/ui (`shadcn-ui/ui`, ★132k) | MIT | Reference for token/component-state discipline only; the site's Tailwind v4 + custom CSS already covers its role — importing Radix primitives would churn working components. |
| Magic UI (`magicuidesign/magicui`, ★25k) | MIT | Concepts adopted (marquee, beam/sweep borders already present as `.reflect-sweep`); implementations written in-house, no new dependency. |
| Motion Primitives (`ibelick/motion-primitives`, ★7.4k) | MIT | Concepts adopted (animated text/number reveals); in-house equivalents via Motion. |
| React Bits (`DavidHDev/react-bits`, ★56k) | MIT + Commons Clause | **Concepts only.** Commons Clause bars redistributing the components themselves — a portfolio site may *use* them, but original implementations (already the site's MagneticButton/TiltCard approach) are safer and more distinctive. |
| Aceternity UI | No canonical public repo/license found | **Concepts only** (spotlight hover, borders) — cannot license-verify, so no code copied. |
| 21st.dev | Per-author component licenses; `21st-dev/skill` Apache-2.0 (agent skill, not runtime) | Not integrated at runtime. |
| Awwwards / Refero style analyses | — | Editorial system adopted: light oversized type, single accent, metadata rows, numbered sections, serif/sans contrast (see `docs/brand-guidelines.md`). |
| Codrops (hover-reveal tutorials/case studies) | Articles (patterns, not copied code) | Adopted pattern language: list rows with hover-owned media/emphasis, velocity-free CSS/Motion reveals for Disciplines + Works. |
| Instrument Serif (Google Fonts / Fontsource) | OFL-1.1 | **Adopted** — editorial italic accent voice; self-hosted via `@fontsource/instrument-serif`, no runtime Google fetch. |
| Sora Variable / Vazirmatn Variable | OFL (existing) | Kept — EN display/body + FA. |
| Poly Haven / ambientCG / Unsplash / Pexels / Freesound | Per-asset licenses varying | **Not used** — the upgrade needs no stock imagery; real project assets (template screenshots, StormBlade icon, feed media) already ship in-repo. Avoids licensing/opaque-provenance risk. |
| Skills: `design-system`, `brand`, `ui-ux-pro-max` (`.agents/skills`, MIT) | MIT | Applied: three-layer tokens (primitive→semantic→component), brand-guidelines-as-source-of-truth, pre-delivery checklist. Their slide-generation scripts are out of scope and unused. |

**New dependency added:** `@fontsource/instrument-serif` only. Everything
else builds on the existing stack (React 19, Vite 7, Tailwind v4, Motion,
R3F/drei, three). No GSAP, no component-library import — by design.

**Inaccessible-resource note:** this sandbox's egress is allowlisted
(github/npm/pypi); Awwwards/Codrops *articles* were read via web search
snippets, and no headless browser is available in-sandbox (Chrome CDN
blocked), so visual verification uses the production build + the live
dev-server preview in the user's browser (see Stage 5).

## Stage 2 — Design foundation (in `src/index.css`)

- **Primitive tokens (fixed brand):** `--pk-electric #00E5FF`,
  `--pk-bolt #176BFF`, `--pk-acid`, `--pk-ink`, `--pk-graphite`.
- **Semantic:** existing theme-swapped `--accent` etc. remain the
  atmosphere layer; flagship elements may pin `--pk-electric` so they
  keep the brand charge in dawn/dusk themes.
- **Type:** Sora (display/body, light weights for display), Vazirmatn
  (FA), Instrument Serif italic (`.serif-accent`, `--font-editorial`)
  for single accent words/quotes — never body copy.
- **Utilities:** `.editorial-eyebrow` (kickers/metadata), `.halftone` +
  `.halftone-fade`, `.scratch-hatch`, `.text-stroke-ghost`, on top of the
  existing glass/bolt/reflect system. Motion: Motion library,
  cubic-bezier(0.22,1,0.36,1) entrances, reduced-motion respected
  globally (existing CSS kill-switch + component checks).

## Stages 3–5 — delivered

- **Stage 3 (commit `2ea3b34`):** reusable rig at
  `src/components/logo/PicksawLogoRig.tsx` — staggered assembly
  entrance, per-part idle breathing, lightning separation flare;
  settled state is always the authored transform; reduced-motion
  freezes it. `Logo3D` is now a DOM shell with idle-deferred
  mounting (the 66 MB master never blocks first paint) and the SVG
  glyph as loading/error fallback.
- **Stage 4 (commit `334e938`):** `SectionHeading` design-system
  component; new editorial **Disciplines** index (real ABOUT_COPY
  bilingual copy); **StormBlade flagship** redesign (no purple
  gradients, fixed brand electric, real icon/link only); Selected
  Works editorial header + card numbering/domains; Feed filter
  counts/`aria-pressed`, keyboard-openable PostCards; hero copy
  broadened to the multidisciplinary identity (EN+FA) in the
  classic hero and the Journey headline layer.
- **Stage 5 (this commit):** production `npm run build` passes
  end-to-end (main app + all six integrated templates); changed
  modules serve HTTP 200 from the dev server with a clean log;
  EN/FA text keys at parity; unused `@21st-dev/cli` dependency
  removed. No headless browser exists in this sandbox (Chrome CDN
  is egress-blocked), so final visual inspection is via the live
  dev-server preview in a real browser — see the delivery report.

Master asset invariant throughout: `public/PICKSAW_MASTER.glb`
SHA-256 `fd58a6e3…8993d`, 66,056,464 bytes — never modified
(see `GLB_ASSET.md`), including in `dist/` after the full build.


## Art-direction reset — iridescent chrome × electric cyan × lightning graffiti (2026-12-31)

The storm/street/city world from Stages 1–5 was removed entirely and
replaced with an editorial digital-art identity. Nothing from the old
world was re-skinned; the scenery is gone, not swapped.

**Removed**

- 3D journey (`src/components/journey/*`, `AboutFrames`), the nine
  city GLBs + road texture set in `public/` (~27 MB), `rain-loop.ogg`.
- `StormBackground` weather canvas, storm store/events, daylight
  theme system (`themes.ts`, `themeStore.ts`, `ThemeSwitcher`) and
  its CSS `[data-theme]` overrides + legibility scrim.
- Storm audio bus (rain recording, synth thunder, weather factor) —
  the lofi engine and UI blips remain, lofi-only.
- `DevPanel` + perf probe, `assetProgress` (city loading), cursor
  splash ripples, the "storm" typing easter egg, idle-shimmer.
- `scripts/compress-assets.mjs` is now an integrity guard for the
  master (hash check, never writes).

**Built**

- **Hero** (`src/components/Hero.tsx`): asymmetric editorial spread —
  oversized type with serif-italic accent, ghost outline wordmark,
  vertical furniture labels, and the real master GLB (`Logo3D` +
  `PicksawLogoRig`) as a lit chrome object inside a sprayed ring.
  Rig lighting is now fixed to the identity palette (cyan rim /
  bolt-blue back / silver key over RoomEnvironment PMREM) with a
  slow ±22° drift; the lightning flare became an interaction flare.
- **Electric graffiti** (`src/components/art/ElectricGraffiti.tsx`):
  hand-authored SVG strikes, seeded spray fields, ink splatter and
  scratch hatching — behind the hero type, around the logo, as
  section dividers, in the StormBlade panel corner.
- **Showcase:** StormBlade flagship with ghost wordmark, tilted icon
  plate and slash divider; Selected Works became a staggered
  editorial grid (middle column dropped) with a refined hover frame.
- **Feed → The Archive:** catalogue header with real counts,
  graffiti divider, identity-styled filters/cards. API, routes,
  admin and modals unchanged.
- Copy (EN+FA) de-stormed; brand guidelines updated
  (`docs/brand-guidelines.md`); resource mapping in
  `docs/resource-implementation-report.md`.

**Verification:** `tsc --noEmit` clean; full `npm run build` passes
(main + six templates); bundle contains zero old-world strings;
dev-server modules HTTP 200; master SHA-256 unchanged in `public/`
and `dist/`. No headless browser exists in this sandbox, so final
visual inspection is the live preview in a real browser.
