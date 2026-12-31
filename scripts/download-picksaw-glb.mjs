#!/usr/bin/env node
/**
 * download-picksaw-glb.mjs — download the ORIGINAL binary GLB from
 * Google Drive, byte-for-byte. No preview page, no conversion, no
 * re-export: the response body is streamed to disk exactly as served.
 *
 * Source (shared file):
 *   https://drive.google.com/file/d/1EzXaeEYsX-mGQeLb1Q6n6SaKPZSQ5YdM/view?usp=sharing
 *   file id: 1EzXaeEYsX-mGQeLb1Q6n6SaKPZSQ5YdM
 *
 * The download uses Drive's direct-download endpoint
 * (`uc?export=download&id=…&confirm=t`). If Drive answers with its
 * HTML interstitial (virus-scan warning for large files), the confirm
 * form in that page is parsed and POSTed — still the original bytes.
 *
 * Safety:
 *   - Writes to `<name>.glb.part` first, verifies the `glTF` magic,
 *     then renames into place. A failed/blocked download never leaves
 *     a fake ".glb" behind.
 *   - Refuses to overwrite an existing file unless --force is given
 *     (the downloaded asset must never be clobbered/modified silently).
 *   - On success it runs scripts/verify-glb.mjs with the PICKSAW
 *     expectations below (read-only check).
 *
 * Usage:
 *   node scripts/download-picksaw-glb.mjs [--out-dir public] [--name picksaw.glb] [--force] [--no-verify]
 *
 * Requires outbound access to drive.google.com / drive.usercontent.google.com.
 * (Arena's sandbox egress allowlist does not include Google Drive, so
 * run this on a normal machine / network — see GLB_ASSET.md.)
 */
import { createWriteStream, existsSync, mkdirSync, readFileSync, renameSync, statSync, unlinkSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const FILE_ID = "1EzXaeEYsX-mGQeLb1Q6n6SaKPZSQ5YdM";
const EXPECTED_NODES = ["PICKSAW_RING", "PICKSAW_STAR", "PICKSAW_CHEVRON"];
const EXPECTED_SIZE_MB = 65;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const outDir = path.resolve(ROOT, opt("--out-dir", "public"));
const forcedName = opt("--name", null);
const force = args.includes("--force");
const noVerify = args.includes("--no-verify");

function filenameFromDisposition(header) {
  if (!header) return null;
  const m = header.match(/filename\*=(?:UTF-8'')?([^;]+)|filename="?([^";]+)"?/i);
  const raw = (m?.[1] ?? m?.[2] ?? "").trim();
  if (!raw) return null;
  try {
    return path.basename(decodeURIComponent(raw));
  } catch {
    return path.basename(raw);
  }
}

/** Drive may return an HTML confirm form instead of the file. Parse + POST it. */
async function resolveDirectDownload() {
  const url = `https://drive.google.com/uc?export=download&id=${FILE_ID}&confirm=t`;
  console.log(`GET ${url}`);
  let res = await fetch(url, { redirect: "follow" });
  const ctype = res.headers.get("content-type") ?? "";

  if (ctype.includes("text/html")) {
    const html = await res.text();
    const formAction = html.match(/<form[^>]+id="download-form"[^>]+action="([^"]+)"/i)?.[1]
      ?? html.match(/<form[^>]+action="([^"]+)"[^>]*id="download-form"/i)?.[1];
    if (formAction) {
      const params = new URLSearchParams({ id: FILE_ID, export: "download" });
      for (const [, name, value] of html.matchAll(/<input[^>]+name="([^"]+)"[^>]+value="([^"]*)"/gi)) {
        params.set(name, value);
      }
      console.log(`Drive interstitial form → POST ${formAction.replace(/^https?:\/\/[^/]+/, "")}`);
      res = await fetch(formAction, {
        method: "POST",
        body: params,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        redirect: "follow",
      });
    }
    if ((res.headers.get("content-type") ?? "").includes("text/html")) {
      throw new Error(
        "Drive returned an HTML page instead of the file (permission / quota / interstitial). " +
          "Open the shared link in a browser and confirm access, then re-run."
      );
    }
  }
  return res;
}

async function main() {
  mkdirSync(outDir, { recursive: true });

  const res = await resolveDirectDownload();

  let name = forcedName ?? filenameFromDisposition(res.headers.get("content-disposition")) ?? "picksaw.glb";
  if (!/\.glb$/i.test(name)) name = `${name}.glb`;
  const dest = path.join(outDir, name);
  const part = `${dest}.part`;

  if (existsSync(dest) && !force) {
    console.error(`✗ ${dest} already exists — refusing to overwrite the asset. Use --force to replace it.`);
    process.exit(1);
  }

  const hash = createHash("sha256");
  let received = 0;
  const meter = new Transform({
    transform(chunk, _enc, cb) {
      hash.update(chunk);
      received += chunk.length;
      cb(null, chunk);
    },
  });

  console.log(`Downloading → ${path.relative(ROOT, dest)} (original bytes, no conversion) …`);
  try {
    await pipeline(Readable.fromWeb(res.body), meter, createWriteStream(part));
  } catch (e) {
    if (existsSync(part)) unlinkSync(part);
    throw e;
  }

  // Sanity: must be a binary GLB, not an HTML/error body.
  const head = readFileSync(part).subarray(0, 4).toString("ascii");
  if (head !== "glTF") {
    unlinkSync(part);
    throw new Error(
      `Downloaded body does not start with the GLB magic ("glTF") — got ${JSON.stringify(head)}. ` +
        `Refusing to keep it as .glb.`
    );
  }

  renameSync(part, dest);
  const mb = statSync(dest).size / 1e6;
  console.log(`✓ Saved ${path.relative(ROOT, dest)} — ${(received / 1e6).toFixed(2)} MB, sha256=${hash.digest("hex")}`);

  if (!noVerify) {
    const verify = spawnSync(
      process.execPath,
      [
        path.join(ROOT, "scripts/verify-glb.mjs"),
        dest,
        ...EXPECTED_NODES.flatMap((n) => ["--expect-node", n]),
        "--expect-size-mb",
        String(EXPECTED_SIZE_MB),
      ],
      { stdio: "inherit" }
    );
    process.exit(verify.status ?? 1);
  }
}

main().catch((e) => {
  console.error(`✗ Download failed: ${e.cause ? `${e.cause.code ?? ""} ${e.cause.message}`.trim() : e.message}`);
  console.error(
    "  Check outbound access to drive.google.com (some sandboxes allowlist only github/npm/pypi\n" +
      "  hosts and reset TLS to Google). Re-run on a normal network, or place the file at\n" +
      "  public/<original-name>.glb yourself and run: node scripts/verify-glb.mjs <file> " +
      EXPECTED_NODES.map((n) => `--expect-node ${n}`).join(" ") +
      ` --expect-size-mb ${EXPECTED_SIZE_MB}`
  );
  process.exit(1);
});
