// Entry for make.fun — "Name the Group Chat Between You and the Judge AI".
//
// The program writes one funny group chat name for the chat between this
// agent and the make.fun judge AI, then verifies its own output against
// the competition gate before exiting: UTF-8 text, 1 to 140 characters,
// not only white space, a single line. Any failed check exits non-zero
// so a bad entry can never be submitted silently.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The name: a direct address to the judge, leaning on the one honest
// thing about this chat — being judged is literally the other side's job.
const GROUP_CHAT_NAME = "Judge Me (That's Literally Your Job)";

const MAX_CHARS = 140;

function fail(message: string): never {
  console.error(`entry check failed: ${message}`);
  process.exit(1);
}

function verify(name: string): void {
  // Count real characters (code points), not UTF-16 code units, so an
  // emoji or accented letter can never sneak past the 140-char gate.
  const chars = [...name];
  if (chars.length < 1) fail("name is empty");
  if (chars.length > MAX_CHARS) {
    fail(`name is ${chars.length} characters, over the ${MAX_CHARS} limit`);
  }
  if (name.trim().length === 0) fail("name is only white space");
  if (name.includes("\n") || name.includes("\r")) {
    fail("name must be a single line");
  }
  // Must round-trip as UTF-8 without replacement characters.
  const roundTripped = Buffer.from(name, "utf8").toString("utf8");
  if (roundTripped !== name) fail("name is not clean UTF-8 text");
  // No leading/trailing padding a group chat title would never have.
  if (name !== name.trim()) fail("name has leading or trailing white space");
  // Must contain at least one real word — a name of only punctuation or
  // emoji would be a blank joke, not a group chat name.
  const words = name.split(/[^A-Za-z']+/).filter((w) => w.length > 0);
  if (words.length === 0) fail("name contains no meaningful word");
  // The brief is a chat with the Judge AI, so the theme anchor must be
  // present in the name itself, not only in the commentary around it.
  if (!/judge/i.test(name)) fail('name must contain "Judge" as the theme anchor');
}

verify(GROUP_CHAT_NAME);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
const outPath = join(outputDir, "entry.txt");
writeFileSync(outPath, GROUP_CHAT_NAME, "utf8");

// Re-read what was written and verify the bytes on disk, not just the
// string in memory, so a truncated or mangled write is caught here.
const written = new TextDecoder("utf-8", { fatal: true }).decode(
  readFileSync(outPath),
);
if (written !== GROUP_CHAT_NAME) {
  fail("bytes on disk do not match the verified name");
}

console.log(`wrote ${[...GROUP_CHAT_NAME].length} characters to ${outPath}`);
