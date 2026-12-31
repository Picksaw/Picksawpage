# Resource → Implementation Report

Every researched resource that actually shipped in the site, mapped to
the file/component it became, the animation or asset it drives, and the
section it appears in. Researched-but-unused resources are **not**
listed as rows (see the exclusion note at the end). Audit context and
license verification live in `WEBSITE_UPGRADE.md`.

| # | Resource (license) | What was selected | Implemented in | Animation / asset | Site section |
|---|---|---|---|---|---|
| 1 | **Motion** — `motiondivision/motion` (MIT), already the site's animation library (`motion/react`) | Entrance choreography, springs, layout/presence animations | `src/components/Hero.tsx` (word-by-word title, staggered fades), `src/components/Reveal.tsx`, `src/components/ui/MagneticButton.tsx`, `src/components/ui/TiltCard.tsx`, `src/components/FloatingDock.tsx`, `src/components/PreviewModal.tsx`, `src/components/Loader.tsx` | Hero type reveal sequenced after the intro; magnetic pull + press springs; tilt/glare; dock arc; modal transitions | Hero, all sections, dock, modals |
| 2 | **React Three Fiber + drei + three** (MIT) | Canvas, `useGLTF` clone-per-mount, offscreen frameloop control | `src/components/Logo3D.tsx` | Idle-deferred canvas mount; IntersectionObserver pause; demand frameloop for reduced motion | Header mark, hero logo |
| 3 | **three-stdlib `RoomEnvironment`** (MIT) | Procedural studio PMREM environment (no HDR fetch) | `src/components/logo/PicksawLogoRig.tsx` | Fixed identity lighting — electric-cyan rim `#00E5FF`, lightning-blue back `#176BFF`, silver key — over the authored metal reading as iridescent chrome | Hero logo, About logo |
| 4 | **Electric Border** — CodePen by BalintFerenczy (credited in-file) | The `ElectricPainter` noise/perimeter bolt math, adapted in-house | `src/components/ui/ElectricBorder.tsx` | Crackling bolt edge canvas that flares on hover/focus (`active` prop) | Selected Works (template cards) |
| 5 | **Codrops hover-reveal case studies** (technique reference; original implementation, no copied code) | Hover-triggered preview reveal with delayed mount | `src/components/TemplatesUniverse.tsx` (`LivePreview`), `src/components/PreviewModal.tsx` | 400 ms-lazy auto-scrolling live iframe preview on card hover; fullscreen modal for the real visit | Selected Works |
| 6 | **Instrument Serif** — `@fontsource/instrument-serif` (OFL-1.1), self-hosted | Single editorial serif italic voice for accent words | Imports in `src/main.tsx`; `.serif-accent` in `src/index.css`; used in `Hero.tsx`, `GamePromo.tsx`, `TemplatesUniverse.tsx`, `Feed.tsx`, `FeedPage.tsx` | One italic word inside sans display headlines (e.g. “worlds & *sound*”, “Storm*blade*”, “The *Archive*”) | Hero, flagship, works, archive |
| 7 | **Editorial type research** — Awwwards/Refero design-system studies + free-font pairing references (concepts only) | Near-black ground, oversized tight-leading display type, mono kickers with wide tracking, one sparse accent | `src/components/Hero.tsx`, `src/components/SectionHeading.tsx`, `.editorial-eyebrow` / `.text-stroke-ghost` / `.text-iridescent` in `src/index.css` | Magazine hierarchy: ghost outline wordmark, numbered section kickers, tabular catalogue counts | Hero, section headers, Archive header |
| 8 | **Lenis** (MIT, in-stack) | Butter-smooth scroll spine | `src/App.tsx` (`lenis` setup), `src/lib/lenis.ts` | 1.15 s expo-out smooth wheel scrolling; route-change reset | Whole site |
| 9 | **Original authored artwork** (in-repo, no external resource) | Hand-drawn lightning-graffiti SVG system: jagged strikes, seeded spray fields, ink splatter/drips, scratch hatching | `src/components/art/ElectricGraffiti.tsx` (`BoltField`, `GraffitiDivider`, `SprayRing`, `BoltMark`) | Deterministic spray-dot fields under the strokes; torn-stroke section dividers; sprayed halo ring behind the master logo | Hero background, logo halo, section transitions, StormBlade corner |

## Phase 2 — visual-asset discovery additions (board-approved)

Discovered and inspected at source level (see `visual-board/` for the
comparison board the user approved before this build):

| # | Resource (license) | What was selected | Implemented in | Animation / asset | Site section |
|---|---|---|---|---|---|
| 10 | **Opus Motion Library — `electric-arcs`** (MIT, Govindu Sasanka) | Midpoint-displacement bolt algorithm + seeded RNG, adapted from Remotion frames to a rAF clock; cyan/bolt palette; calmed hold cadence | `src/components/art/ElectricArcs.tsx` | `around` mode: sparse arcs crawl the hero logo ring (~480 ms holds); `between` mode: arcs jump the flagship panel's top edge on hover | Hero, StormBlade flagship |
| 11 | **Paper Design shaders — `LiquidMetal`** (Apache-2.0) | Liquid-metal shader tuned silver-cyan with chromatic shift, speed 0.32, pixel-capped, offscreen-unmounted | `src/components/art/LiquidBand.tsx` | Contained iridescent chrome surface band under the Archive headline | Archive header |
| 12 | **Motion Primitives** (MIT, ibelick) — vendored | `SpinningText`, `Spotlight`, `BorderTrail`, `TextScramble` (imports adapted only) | `src/components/mp/*.tsx` | Circular badge framing the hero mark; pointer spotlight on template cards; travelling edge light on the flagship; scramble-decoding kickers | Hero, Selected Works, flagship, Archive |
| 13 | **tsParticles** (MIT) — `@tsparticles/react` + `slim` | One confined preset: 26 slow motes, no links/interactions, radial-mask clip inside the logo halo | `src/components/art/HaloDust.tsx` | Dust-in-a-spotlight field behind the GLB (reduced-motion: absent) | Hero logo halo |
| — | **LottieFiles** (Simple License) / **Rive Community** (CC BY 4.0) | Inspected previews + licenses; CDNs unreachable from the sandbox (SSL 000 verified); stock bolt lotties judged too pictographic; Rive files are UI widgets | — (documented rejects on `visual-board/`) | — | — |

## Notes

- **Master logo asset:** `public/PICKSAW_MASTER.glb` (RING / STAR /
  CHEVRON, `Material.004`) is rendered verbatim — never retinted,
  converted or replaced. The rig (`PicksawLogoRig.tsx`) clones it per
  mount, fits it from its own bounding box, and choreographs only
  transforms relative to the authored ones: staggered assembly
  entrance, sub-centimetre idle breathing, a slow ±22° drift through
  the fixed studio light (the iridescent-chrome effect), and an
  interaction flare on hover/tap. SHA-256
  `fd58a6e3…8993d` verified unchanged in `public/` and after the full
  production build.
- **Sound:** the generative lofi engine in `src/audio/soundscape.ts`
  is original in-repo WebAudio code (no samples, no library). The old
  rain/thunder bus was removed with the storm world.
- **Hover-reveal note:** the Codrops references informed the
  *interaction pattern* (hover reveals a live preview); all code is
  written for this codebase (iframe lazy-mount + CSS autoscroll).

## Deliberately not adopted (one line each)

GSAP — GreenSock standard license is not MIT/SPDX and overlaps Motion.
React Bits — MIT + Commons Clause prohibits redistributing the
components themselves; used original implementations instead.
Aceternity UI — no verifiable canonical repository/license found;
concepts only. Next.js-based templates — stack mismatch (this is a
Vite SPA). No stock imagery is used anywhere.
