# PICKSAW GLB asset — download & verification

Original binary GLB from Google Drive. **Downloaded byte-for-byte —
do not use the Drive preview page and do not convert/re-export the
file.** The asset must not be modified after download; any optimized
derivative belongs to a separate step (see `scripts/compress-assets.mjs`).

| | |
|---|---|
| Share link | https://drive.google.com/file/d/1EzXaeEYsX-mGQeLb1Q6n6SaKPZSQ5YdM/view?usp=sharing |
| File ID | `1EzXaeEYsX-mGQeLb1Q6n6SaKPZSQ5YdM` |
| Extension | `.glb` (binary glTF — magic `glTF`, version 2) |
| Expected size | ≈ 65 MB |
| Expected nodes | `PICKSAW_RING`, `PICKSAW_STAR`, `PICKSAW_CHEVRON` |

## Download

```bash
npm run download:picksaw-glb        # = node scripts/download-picksaw-glb.mjs
# one-liner equivalent (direct endpoint, not the preview page):
curl -L -o public/picksaw.glb \
  "https://drive.google.com/uc?export=download&id=1EzXaeEYsX-mGQeLb1Q6n6SaKPZSQ5YdM&confirm=t"
```

The script streams the original bytes to `<name>.glb.part`, checks the
`glTF` magic, then renames into `public/` under the filename Drive
reports (fallback `picksaw.glb`). It refuses to overwrite an existing
file unless `--force` is passed, and on failure it removes the `.part`
file so no fake `.glb` (e.g. an HTML interstitial) is left behind.

## Verify (read-only)

```bash
node scripts/verify-glb.mjs public/picksaw.glb \
  --expect-node PICKSAW_RING \
  --expect-node PICKSAW_STAR \
  --expect-node PICKSAW_CHEVRON \
  --expect-size-mb 65
```

Checks `.glb` magic/version, header length vs file size, JSON + BIN
chunks, buffer lengths, scene/node/mesh/material counts, and each
expected node's index, scene-graph path, mesh, primitives, material
and transform. Prints the file's SHA-256 for provenance. Exit `0`
only if the structure is valid **and** all three nodes are present
**and** the size is within ±15% of 65 MB.

## Status

The Arena sandbox could not reach Google Drive directly (its egress
allowlist covers only github/npm/pypi hosts; Drive connections were
TLS-reset with 0 bytes), so the file was delivered into this branch
directly. It now lives at **`public/PICKSAW_MASTER.glb`** (commit
`0a36f64`) and has been re-verified in-repo:

| | |
|---|---|
| File | `public/PICKSAW_MASTER.glb` |
| Size | 66,056,464 bytes (66.06 MB) |
| SHA-256 | `fd58a6e3a1882910c838f4f9f79c34275f34fe299880c9623f6553ff13a8993d` |
| Format | glTF 2.0 (generator: Khronos glTF Blender I/O v1.6.16), 1 scene |
| Nodes | `PICKSAW_RING` (mesh 0), `PICKSAW_STAR` (mesh 1), `PICKSAW_CHEVRON` (mesh 2) — all present ✓ |
| Material | `Material.004` (shared by all three meshes; baseColor + metallicRoughness + normal textures, double-sided) |
| Geometry | 1,044,165 vertices total; combined bounds ≈1.197 × 1.199 × 0.152, facing +Z |

**Integration:** `src/components/Logo3D.tsx` loads this file directly
with drei's `useGLTF`, clones the scene per mount (the cached master
is never mutated), and centers/scales it from its own bounding box.
Geometry and materials are rendered exactly as authored — the only
additions are scene lighting (theme lights + a procedural
RoomEnvironment PMREM, no fetch). The file on disk must not be
modified; re-check its SHA-256 above after any change. To re-download
the source from Drive on a normal network, use
`npm run download:picksaw-glb` (see above) — it will refuse to
overwrite the existing asset unless `--force` is passed.

The verifier itself is tested: it parses all nine GLBs already in
`public/` and correctly passes/fails synthetic fixtures with/without
the three expected nodes (exit 0/1).
