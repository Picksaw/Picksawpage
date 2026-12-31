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

## Status in the Arena sandbox (2026-12-31)

The download could **not** be completed inside the sandbox: outbound
traffic there is allowlisted to `github.com`, `codeload.github.com`,
`api.github.com`, `registry.npmjs.org`, `pypi.org`, and
`files.pythonhosted.org` only. Every attempt to reach Drive —
`drive.google.com`, `drive.usercontent.google.com`, `docs.google.com`,
over both HTTPS (TLS reset, `curl` exit 35 / `ECONNRESET`, 0 bytes) and
HTTP (empty reply) — was blocked, while `api.github.com` answered
normally (HTTP 200) as a control. The external `fetch_page` tool also
rejects the binary (HTTP 422).

So: 0 bytes were received and **no asset exists in the repo yet** —
nothing was converted and no source asset was touched. To finish,
either run `npm run download:picksaw-glb` on a normal network, or
drop the downloaded file at `public/<original-name>.glb` (or attach it
here), then run the verify command above and record the printed
SHA-256 below.

| | |
|---|---|
| Downloaded file (original name) | _pending_ |
| Size | _pending (≈65 MB expected)_ |
| SHA-256 | _pending_ |
| `PICKSAW_RING` / `PICKSAW_STAR` / `PICKSAW_CHEVRON` | _pending verification_ |

The verifier itself is tested: it parses all nine GLBs already in
`public/` and correctly passes/fails synthetic fixtures with/without
the three expected nodes (exit 0/1).
