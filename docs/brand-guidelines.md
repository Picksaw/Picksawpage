# PICKSAW — Brand Guidelines (source of truth)

Concise identity spec for the site. Tokens in `src/index.css`
(`:root` primitives → theme semantics → component classes) implement
this file; if they disagree, this file wins and the CSS follows.

## Voice

A multidisciplinary creator's identity — websites, 3D worlds, games,
music and experiments as **one connected ecosystem** (existing copy in
`src/components/AboutSection.tsx` is the wording source; do not invent
new biography). Tone: authored, atmospheric, precise. Persian and
English are first-class equals, never translations-afterthoughts.

## Color

| Role | Value | Use |
|---|---|---|
| Electric cyan (brand primitive) | `#00E5FF` | Flagship accents, logo-adjacent highlights; fixed across atmospheres |
| Lightning blue | `#176BFF` | Secondary electric, gradients with cyan only |
| Atmosphere accent | theme-swapped `--accent` (storm `#4FD8FF`, dawn golds…) | Global UI retint per weather theme |
| Acid green | `#B9FF44` | Rare punctuation only (one element per view, max) |
| Ink / graphite | `#06080F` / `#0D121C` | Grounds and raised surfaces |
| Hairlines | white at 8–15% alpha | Rules and borders |

Banned: purple→pink gradients, rainbow neon, glassmorphism-for-its-own-sake.

## Typography

- **Display/body:** Sora Variable (EN) / Vazirmatn Variable (FA).
  Display sizes lean *light* (300–500) with tight leading (0.95–1.1);
  hierarchy by scale, not by shouting weight.
- **Editorial accent:** Instrument Serif italic, single words inside
  headlines and section titles (`.serif-accent`). Latin only — Persian
  headlines stay Vazirmatn.
- **Metadata/kickers:** 11px, 600, uppercase, +0.32em tracking
  (`.editorial-eyebrow`). Numbers tabular.
- Body measure 45–70ch; UI text ≥12px with AA contrast.

## Surface & texture

Dark grounds, hairline rules, halftone dot fields (`.halftone`),
scratched-ink hatch (`.scratch-hatch`), film grain (existing `.grain`),
chrome/metal only on the master logo itself. Negative space is a
material: sections breathe (96–160px rhythm), one idea per viewport.

## Motion

Motion (the library) only. Entrance curve `cubic-bezier(0.22,1,0.36,1)`,
0.5–0.9s; nothing loops decoratively except the storm/logo life signs.
`prefers-reduced-motion` disables non-essential motion everywhere.
Interactive elements always have visible focus and hover/focus parity.

## Logo

`public/PICKSAW_MASTER.glb` is the master — geometry, proportions and
`Material.004` are never modified, converted in place, or replaced by
placeholder geometry. Code may clone/transform instances and light the
scene; it may not retint materials or substitute meshes. Provenance:
`GLB_ASSET.md`. The flat SVG glyph is a loading/no-WebGL fallback only.
