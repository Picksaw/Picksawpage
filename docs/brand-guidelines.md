# PICKSAW — Brand Guidelines (source of truth)

Concise identity spec for the site. Tokens in `src/index.css`
(`:root` primitives → semantic aliases → component classes) implement
this file; if they disagree, this file wins and the CSS follows.

**Art direction (reset):** iridescent chrome × electric cyan ×
lightning graffiti × editorial design. The former storm/street/city
world was removed entirely — no landscapes, weather, skies or
scenery. The master GLB logo is the primary art object; authored
electric-graffiti artwork (`src/components/art/ElectricGraffiti.tsx`)
is the supporting texture system.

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
| Electric accent (semantic) | `#00E5FF` via `--accent`, fixed | Global UI accent; never swapped |
| Acid green | `#B9FF44` | Rare punctuation only (one element per view, max) |
| Ink / graphite | `#050505` / `#111318` | Grounds and raised surfaces |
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
chrome/metal only on the master logo itself. Electric-graffiti SVG
artwork (hand-drawn jagged strikes, seeded spray fields, ink
splatter/drips, scratch clusters) sits behind type, around the logo
and as section transitions — placed deliberately, with restraint
and negative space; never scattered, never glowing everything.
Negative space is a material: sections breathe (96–160px rhythm),
one idea per viewport.

## Motion

Motion (the library) only. Entrance curve `cubic-bezier(0.22,1,0.36,1)`,
0.5–0.9s; the only loops are the logo's life signs (slow ±22° chrome
drift, per-part breathing, idle float) — elegant and slow, never
spinning, never random. `prefers-reduced-motion` disables
non-essential motion everywhere.
Interactive elements always have visible focus and hover/focus parity.

## Logo

`public/PICKSAW_MASTER.glb` is the master — geometry, proportions and
`Material.004` are never modified, converted in place, or replaced by
placeholder geometry. Code may clone/transform instances and light the
scene; it may not retint materials or substitute meshes. Provenance:
`GLB_ASSET.md`. The flat SVG glyph is a loading/no-WebGL fallback only.
Scene lighting is fixed to the identity palette (electric-cyan accent
rim, lightning-blue back rim, silver key over a RoomEnvironment PMREM)
so the authored metal reads as iridescent chrome — spectral cyan/blue
shifts come from the slow drift through the light, never from retinting
the asset.
