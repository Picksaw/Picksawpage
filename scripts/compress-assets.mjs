#!/usr/bin/env node
/**
 * compress-assets.mjs — integrity guard for the master logo asset.
 *
 * History: this script used to meshopt-compress the journey's five
 * city GLBs (~25 MB) and convert the wet-asphalt road set to WebP.
 * The art-direction reset removed the city/storm world and those
 * assets entirely (see WEBSITE_UPGRADE.md), so there is nothing left
 * to compress — and the one remaining GLB, `public/PICKSAW_MASTER.glb`,
 * must NEVER be recompressed, converted or modified in any way.
 *
 * What this script does now:
 *   1. verifies the master exists at its expected byte size,
 *   2. prints its SHA-256 (expected fd58a6e3…8993d),
 *   3. refuses to write anything, ever.
 *
 * Run:  node scripts/compress-assets.mjs
 */
import { createHash } from "node:crypto";
import { readFileSync, statSync, existsSync } from "node:fs";
import path from "node:path";

const MASTER = path.resolve(import.meta.dirname, "..", "public", "PICKSAW_MASTER.glb");
const EXPECTED_BYTES = 66_056_464;
const EXPECTED_SHA256 =
  "fd58a6e3a1882910c838f4f9f79c34275f34fe299880c9623f6553ff13a8993d";

if (!existsSync(MASTER)) {
  console.error(`✗ Master GLB missing: ${MASTER}`);
  process.exit(1);
}

const bytes = statSync(MASTER).size;
const sha = createHash("sha256").update(readFileSync(MASTER)).digest("hex");

console.log(`PICKSAW_MASTER.glb — ${(bytes / 1048576).toFixed(1)} MB`);
console.log(`SHA-256: ${sha}`);
if (bytes !== EXPECTED_BYTES || sha !== EXPECTED_SHA256) {
  console.error("✗ Master asset MISMATCH — it must never be modified. Aborting.");
  process.exit(1);
}
console.log("✓ Master intact. No compressible assets remain (city set removed in the reset); nothing to do.");
