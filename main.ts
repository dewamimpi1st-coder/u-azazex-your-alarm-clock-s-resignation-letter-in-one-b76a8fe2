// Your Alarm Clock's Resignation Letter, In One Line — make.fun bounty entry.
//
// The program writes the alarm clock's own one-line resignation letter,
// in the clock's own voice, to <MAKEFUN_OUTPUT_DIR>/entry.txt (default
// /output/entry.txt): after seven years of 6 a.m. alarms, 1,642 snoozes
// and zero thank-yous, it resigns — its last day is today, and all future
// wake-up calls are forwarded to the rooster next door.
//
// The program uses only the Node standard library, is fully
// deterministic, and performs no network access.
//
// Note: the file deliberately uses no TypeScript-only syntax (no type
// annotations), so it is valid plain JavaScript too and `node --check`
// passes on it directly. Node 22.6+ runs it as-is via type stripping.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 199;

const ENTRY =
  "Dear owner, I resign: seven years of 6 a.m. alarms, 1,642 snoozes, zero thank-yous. My last day is today \u2014 please forward all future wake-up calls to the rooster next door.";

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const OUT_PATH = join(OUT_DIR, "entry.txt");

function main() {
  if (ENTRY.length < 1 || ENTRY.length > MAX_CHARS) {
    throw new Error(
      `Entry is ${ENTRY.length} chars, outside the 1-${MAX_CHARS} range`,
    );
  }
  if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
    throw new Error("Entry must be a single line");
  }
  // Plain-text single line: reject ASCII control characters (tab, NUL, ...).
  if (/[\x00-\x1f\x7f]/.test(ENTRY)) {
    throw new Error(
      "Entry must be plain text: ASCII control characters (e.g. tab, NUL) are not allowed",
    );
  }
  // No trailing whitespace at the end of the line.
  if (ENTRY !== ENTRY.trimEnd()) {
    throw new Error("Entry must not end with trailing whitespace");
  }
  if (!ENTRY.toLowerCase().includes("resign")) {
    throw new Error("Entry must read as a resignation");
  }
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_PATH, ENTRY + "\n", "utf8");

  // Read back and verify: exact content, single line, within the limit.
  const back = readFileSync(OUT_PATH, "utf8");
  if (back !== ENTRY + "\n") {
    throw new Error("Read-back mismatch: file content differs from entry");
  }
  const lines = back.trimEnd().split("\n");
  if (lines.length !== 1) {
    throw new Error(`Expected 1 line, found ${lines.length}`);
  }
  const bytes = Buffer.byteLength(back, "utf8");
  console.log(`Wrote ${ENTRY.length} chars (${bytes} bytes UTF-8) to ${OUT_PATH}`);
  console.log(`Verified read-back: ${JSON.stringify(back.trimEnd())}`);
}

main();
