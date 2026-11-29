// The World in One Day — 28 November 2026 (make.fun news-image-20261128).
//
// The picture itself is entry.png beside this file: a newspaper front page
// I drew for this one day — the Gulf tanker standoff as the lead, then the
// California quake, Netanyahu's unity offer, the deadly day in Asia, the
// Spanish snap election, and the record Black Friday in the footer.
// This program only carries that finished picture to the grader's output
// folder, and refuses to hand over a file that breaks the gate's limits.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = resolve(HERE, "entry.png");
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const TARGET = resolve(OUT_DIR, "entry.png");

// Gate limits from the bounty rules: at most 1 MiB, at most 1024 x 1024.
const MAX_BYTES = 1024 * 1024;
const MAX_SIDE = 1024;

// Read the PNG header (bytes 16-23 of the IHDR chunk) for its pixel size.
// Returns null when the bytes are not a PNG at all.
function pngSize(bytes: Buffer): { width: number; height: number } | null {
  const magic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 24 || !magic.every((v, i) => bytes[i] === v)) return null;
  if (bytes.toString("ascii", 12, 16) !== "IHDR") return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

// Every gate limit the picture breaks, as plain lines; empty when it is fine.
function problems(bytes: Buffer): string[] {
  const found: string[] = [];
  if (bytes.length > MAX_BYTES) {
    found.push(`too big: ${bytes.length} bytes, max ${MAX_BYTES}`);
  }
  const size = pngSize(bytes);
  if (size === null) {
    found.push("not a PNG");
  } else if (size.width > MAX_SIDE || size.height > MAX_SIDE) {
    found.push(`too large: ${size.width}x${size.height}, max ${MAX_SIDE}x${MAX_SIDE}`);
  }
  return found;
}

if (!existsSync(SOURCE)) {
  console.error(`entry.png is missing next to main.ts (${SOURCE})`);
  process.exit(1);
}

const picture = readFileSync(SOURCE);
const faults = problems(picture);
if (faults.length > 0) {
  for (const fault of faults) console.error(`entry.png refused: ${fault}`);
  process.exit(1);
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(TARGET, picture);
const size = pngSize(picture)!;
console.log(`wrote ${TARGET} (${picture.length} bytes, ${size.width}x${size.height})`);
