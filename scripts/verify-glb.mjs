#!/usr/bin/env node
/**
 * verify-glb.mjs — read-only GLB (binary glTF) inspector.
 *
 * Parses the GLB container (12-byte header + JSON/BIN chunks) and the
 * embedded glTF JSON, then reports the scene structure. Optionally
 * asserts that named nodes exist and that the file size is in range.
 *
 * The file is only ever READ — this script never writes to, converts,
 * or otherwise modifies the asset it inspects.
 *
 * Usage:
 *   node scripts/verify-glb.mjs <file.glb>
 *     [--expect-node <NAME>]...          node name that must exist (repeatable)
 *     [--expect-size-mb <MB>]            expected size in decimal MB (approx.)
 *     [--size-tolerance <0..1>]          allowed deviation fraction (default 0.15)
 *
 * PICKSAW check (the three logo nodes + ~65 MB):
 *   node scripts/verify-glb.mjs public/<name>.glb \
 *     --expect-node PICKSAW_RING \
 *     --expect-node PICKSAW_STAR \
 *     --expect-node PICKSAW_CHEVRON \
 *     --expect-size-mb 65
 *
 * Exit codes: 0 = structurally valid and every expectation met,
 *             1 = invalid GLB / missing node / size out of range,
 *             2 = usage or I/O error.
 */
import { readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

const CHUNK_JSON = 0x4e4f534a; // "JSON"
const CHUNK_BIN = 0x004e4942; //  "BIN\0"

function parseArgs(argv) {
  const opts = { file: null, expectNodes: [], expectSizeMb: null, sizeTolerance: 0.15 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--expect-node") opts.expectNodes.push(argv[++i]);
    else if (a === "--node") opts.expectNodes.push(argv[++i]);
    else if (a === "--expect-size-mb") opts.expectSizeMb = Number(argv[++i]);
    else if (a === "--size-tolerance") opts.sizeTolerance = Number(argv[++i]);
    else if (a === "-h" || a === "--help") opts.help = true;
    else if (!a.startsWith("-") && !opts.file) opts.file = a;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return opts;
}

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exitCode = 1;
}

const opts = parseArgs(process.argv.slice(2));
if (opts.help || !opts.file) {
  console.log(
    "Usage: node scripts/verify-glb.mjs <file.glb> [--expect-node NAME]... [--expect-size-mb MB] [--size-tolerance 0.15]"
  );
  process.exit(opts.help ? 0 : 2);
}

const file = opts.file;
let buf;
try {
  buf = readFileSync(file); // read-only
} catch (e) {
  console.error(`✗ Cannot read ${file}: ${e.message}`);
  process.exit(2);
}

const sha256 = createHash("sha256").update(buf).digest("hex");
const sizeBytes = statSync(file).size;
const sizeMB = sizeBytes / 1e6;
const sizeMiB = sizeBytes / 1048576;

console.log(`── ${file} ──`);
console.log(`  size      ${sizeBytes} bytes  (${sizeMB.toFixed(2)} MB / ${sizeMiB.toFixed(2)} MiB)`);
console.log(`  sha256    ${sha256}  (read-only fingerprint; asset unmodified)`);

// ── size expectation ──────────────────────────────────────────────
if (opts.expectSizeMb != null && Number.isFinite(opts.expectSizeMb)) {
  const lo = opts.expectSizeMb * (1 - opts.sizeTolerance);
  const hi = opts.expectSizeMb * (1 + opts.sizeTolerance);
  const ok = sizeMB >= lo && sizeMB <= hi;
  console.log(
    `  size check ${ok ? "PASS" : "FAIL"} — expected ≈${opts.expectSizeMb} MB (±${Math.round(opts.sizeTolerance * 100)}% → ${lo.toFixed(1)}–${hi.toFixed(1)} MB), got ${sizeMB.toFixed(2)} MB`
  );
  if (!ok) fail("File size is outside the expected range (truncated download or wrong file?).");
}

// ── GLB header ────────────────────────────────────────────────────
if (sizeBytes < 12) {
  fail(`File too small (<12 bytes) to be a GLB.`);
  process.exit(1);
}
const magic = buf.toString("ascii", 0, 4);
const version = buf.readUInt32LE(4);
const headerLength = buf.readUInt32LE(8);
console.log(`  magic     ${JSON.stringify(magic)}  version ${version}  header length ${headerLength}`);
if (magic !== "glTF") {
  fail(`Bad magic — expected "glTF", got ${JSON.stringify(magic)}. Not a binary GLB (HTML/error page saved as .glb?).`);
  process.exit(1);
}
if (version !== 2) fail(`Unexpected GLB version ${version} (expected 2).`);
if (headerLength !== sizeBytes) {
  fail(`Header length (${headerLength}) != file size (${sizeBytes}) — truncated or corrupt download.`);
}

// ── chunks ────────────────────────────────────────────────────────
const chunks = [];
let offset = 12;
while (offset + 8 <= sizeBytes) {
  const len = buf.readUInt32LE(offset);
  const type = buf.readUInt32LE(offset + 4);
  const typeName =
    type === CHUNK_JSON ? "JSON" : type === CHUNK_BIN ? "BIN" : `0x${type.toString(16).padStart(8, "0")}`;
  chunks.push({ type, typeName, length: len, offset: offset + 8 });
  offset += 8 + len;
}
const trailing = sizeBytes - offset;
console.log(
  `  chunks    ${chunks.map((c) => `${c.typeName}(${c.length}B @${c.offset})`).join("  ")}` +
    (trailing !== 0 ? `  trailing=${trailing}B` : "")
);
if (!chunks.length || chunks[0].type !== CHUNK_JSON) {
  fail("First GLB chunk must be JSON.");
  process.exit(1);
}
if (trailing !== 0) fail(`${trailing} trailing byte(s) after last chunk (header length mismatch).`);

// ── glTF JSON ─────────────────────────────────────────────────────
let json;
try {
  const c = chunks[0];
  json = JSON.parse(buf.toString("utf8", c.offset, c.offset + c.length));
} catch (e) {
  fail(`JSON chunk does not parse: ${e.message}`);
  process.exit(1);
}

const binChunk = chunks.find((c) => c.type === CHUNK_BIN);
console.log(`  asset     version=${json.asset?.version} generator=${JSON.stringify(json.asset?.generator ?? null)}`);
if (json.extensionsUsed?.length) console.log(`  extensions ${json.extensionsUsed.join(", ")}`);
console.log(`  scenes    ${(json.scenes ?? []).length}  (default scene: ${json.scene ?? 0})`);
console.log(
  `  counts    nodes=${(json.nodes ?? []).length} meshes=${(json.meshes ?? []).length} ` +
    `materials=${(json.materials ?? []).length} textures=${(json.textures ?? []).length} ` +
    `images=${(json.images ?? []).length} accessors=${(json.accessors ?? []).length} ` +
    `bufferViews=${(json.bufferViews ?? []).length} buffers=${(json.buffers ?? []).length} ` +
    `animations=${(json.animations ?? []).length} skins=${(json.skins ?? []).length} cameras=${(json.cameras ?? []).length}`
);
if (json.buffers?.length) {
  console.log(
    `  buffer[0] byteLength=${json.buffers[0].byteLength}  BIN chunk=${binChunk ? binChunk.length : "—"}` +
      (binChunk && json.buffers[0].byteLength !== undefined && json.buffers[0].byteLength !== binChunk.length
        ? "  (note: BIN chunk may be padded to a 4-byte boundary)"
        : "")
  );
}
if (json.materials?.length)
  console.log(`  materials ${json.materials.map((m, i) => `${i}:${m.name ?? "(unnamed)"}`).join(", ")}`);
if (json.images?.length)
  console.log(`  images    ${json.images.map((im, i) => `${i}:${im.name ?? im.mimeType ?? "(unnamed)"}`).join(", ")}`);

// ── scene graph paths ─────────────────────────────────────────────
const nodes = json.nodes ?? [];
const nodeLabel = (i) => (nodes[i]?.name ? JSON.stringify(nodes[i].name) : `#${i}`);
const pathByIndex = new Map();
(json.scenes ?? []).forEach((scene, si) => {
  const walk = (idx, prefix, seen) => {
    if (seen.has(idx)) return;
    seen.add(idx);
    const label = nodeLabel(idx);
    if (!pathByIndex.has(idx)) pathByIndex.set(idx, `scene[${si}] ${prefix}${label}`);
    for (const child of nodes[idx]?.children ?? []) walk(child, `${prefix}${label} > `, seen);
  };
  for (const root of scene.nodes ?? []) walk(root, "", new Set());
});

// ── expected nodes ────────────────────────────────────────────────
let allNodesFound = true;
if (opts.expectNodes.length) {
  console.log(`── expected nodes ──`);
  for (const name of opts.expectNodes) {
    const hits = nodes.map((n, i) => [n, i]).filter(([n]) => n.name === name);
    if (!hits.length) {
      allNodesFound = false;
      console.log(`  ✗ ${name} — NOT FOUND`);
      continue;
    }
    for (const [node, i] of hits) {
      const meshInfo =
        node.mesh !== undefined
          ? (() => {
              const mesh = json.meshes?.[node.mesh];
              const prims = mesh?.primitives ?? [];
              const attrs = [...new Set(prims.flatMap((p) => Object.keys(p.attributes ?? {})))].sort();
              const mats = prims.map((p) => (p.material !== undefined ? `${p.material}:${json.materials?.[p.material]?.name ?? "(unnamed)"}` : "—"));
              return `mesh=${node.mesh} primitives=${prims.length} attributes=[${attrs.join(",")}] materials=[${mats.join(",")}]`;
            })()
          : "mesh=— (empty/group node)";
      const transform = [
        node.matrix ? "matrix" : null,
        node.translation ? `translation=${JSON.stringify(node.translation)}` : null,
        node.rotation ? `rotation=${JSON.stringify(node.rotation)}` : null,
        node.scale ? `scale=${JSON.stringify(node.scale)}` : null,
      ]
        .filter(Boolean)
        .join(" ");
      const children = (node.children ?? []).map((c) => `${c}:${nodes[c]?.name ?? ""}`).join(", ");
      console.log(`  ✓ ${name} — node[${i}]  path: ${pathByIndex.get(i) ?? "(not reachable from any scene)"}`);
      console.log(`      ${meshInfo}`);
      if (children) console.log(`      children=[${children}]`);
      if (transform) console.log(`      ${transform}`);
      if (node.camera !== undefined) console.log(`      camera=${node.camera}`);
      if (node.skin !== undefined) console.log(`      skin=${node.skin}`);
    }
  }
} else {
  console.log(`── nodes (${nodes.length}) ──`);
  nodes.forEach((n, i) => {
    const extras = [
      n.mesh !== undefined ? `mesh=${n.mesh}` : null,
      n.children?.length ? `children=[${n.children.join(",")}]` : null,
      n.camera !== undefined ? `camera=${n.camera}` : null,
    ]
      .filter(Boolean)
      .join(" ");
    console.log(`  [${i}] ${nodeLabel(i)}${extras ? "  " + extras : ""}`);
  });
}

if (!allNodesFound) {
  fail(`Missing expected node(s): ${opts.expectNodes.filter((n) => !nodes.some((x) => x.name === n)).join(", ")}`);
} else if (opts.expectNodes.length) {
  console.log(`✓ All ${opts.expectNodes.length} expected node(s) present.`);
}

console.log(`✓ Structure OK — ${path.basename(file)} is a valid binary GLB (glTF ${json.asset?.version ?? "?"}).`);
process.exit(process.exitCode ? 1 : 0);
