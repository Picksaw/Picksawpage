# Third-party licenses & attributions

Assets/code from external projects that ship in this site. Full text of
the Apache-2.0 license is vendored at `docs/licenses/Apache-2.0.txt`;
Paper's NOTICE is at `docs/licenses/paper-shaders-NOTICE.txt`.

## Motion Primitives — MIT
Copyright (c) Ibelick. https://github.com/ibelick/motion-primitives
Vendored (adapted imports only) into `src/components/mp/`:
`spinning-text.tsx`, `spotlight.tsx`, `border-trail.tsx`, `text-scramble.tsx`.

## Opus Motion Library — MIT
Copyright (c) 2026 Govindu Sasanka.
https://github.com/GovinduSasanka/opus-motion-library
The `electric-arcs` motion's bolt-generation algorithm
(midpoint displacement + seeded RNG + drop-out flicker) is adapted in
`src/components/art/ElectricArcs.tsx`, re-driven by rAF for plain React.

## Paper Design shaders (@paper-design/shaders-react) — Apache-2.0
Copyright Paper Design. https://github.com/paper-design/shaders
Used: `LiquidMetal` shader in `src/components/art/LiquidBand.tsx`.
License: `docs/licenses/Apache-2.0.txt`; NOTICE:
`docs/licenses/paper-shaders-NOTICE.txt`.

## tsParticles (@tsparticles/react, @tsparticles/slim, engine) — MIT
Copyright (c) Matteo Brancato and tsParticles contributors.
https://github.com/tsparticles/tsparticles
Used: confined halo-dust field in `src/components/art/HaloDust.tsx`.

## LottieFiles / Rive — inspected, NOT used
Discovery concluded: LottieFiles free animations (Lottie Simple
License) are bolt icons that cheapen the mark and their CDN is
unreachable from the build sandbox; Rive Community files (CC BY 4.0)
are UI widgets with an attribution duty and CDN-blocked delivery.
No Lottie or Rive assets ship in this site. See `visual-board/`.

## Pre-existing stack attributions
- Motion (`motion/react`) — MIT, Motion Division.
- three.js / React Three Fiber / drei / three-stdlib — MIT, pmndrs & three.js authors.
- Lenis — MIT, darkroomengineering.
- Instrument Serif (@fontsource/instrument-serif) — SIL Open Font License 1.1.
- Electric Border painter core — CodePen "Electric Border (iOS Safe)" by
  BalintFerenczy (credited in `src/components/ui/ElectricBorder.tsx`).
- Sora Variable / Vazirmatn Variable — OFL (via Fontsource).
