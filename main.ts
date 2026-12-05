// Bitcoin Price Tomorrow: One Number, One Reason — v1 entry program.
//
// The grader mounts this repo read-only and runs `node /bot/main.ts`
// with cwd `/`. All paths come from this file's location, never from
// the working directory. Standard library only: no network, no shell,
// no dependencies.
//
// The entry is ONE Bitcoin price call in English: one exact price in
// USD for the Binance BTC/USDT daily close at 00:00 UTC on 7 Dec 2026
// (the day after the entry deadline), plus one sentence of reasoning.
// The sealed gate is UTF-8 text of 1–280 characters, not only white
// space. The call lives in entry.txt; this program only checks the
// gate and copies it to the output directory. It never fetches a
// price or reads the network: the call is fixed at build time, and
// the judge scores the text as written, not the market.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_FILE = "entry.txt";
const MIN_CHARS = 1;
const MAX_CHARS = 280;
const FALLBACK_OUTPUT = "/output";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));

function botDir(): string {
  const dir = process.env.MAKEFUN_BOT_DIR;
  return dir !== undefined && dir !== "" ? resolve(dir) : repoRoot;
}

function outputDir(): string {
  const dir = process.env.MAKEFUN_OUTPUT_DIR;
  return dir !== undefined && dir !== "" ? resolve(dir) : FALLBACK_OUTPUT;
}

function loadCall(): string {
  const raw = readFileSync(join(botDir(), ENTRY_FILE), "utf8");
  // The file ends with one newline of its own; drop exactly that one
  // and keep every other character — the call is a single sentence.
  const text = raw.endsWith("\n") ? raw.slice(0, -1) : raw;
  const size = [...text].length;
  if (size < MIN_CHARS || size > MAX_CHARS) {
    throw new Error(
      `entry.txt rejected: ${size} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry.txt rejected: must not be blank");
  }
  return text;
}

function writeCall(text: string): string {
  const target = join(outputDir(), ENTRY_FILE);
  mkdirSync(outputDir(), { recursive: true });
  // The output carries the same trailing newline as entry.txt, so the
  // graded artifact is byte-identical to the call in this repo.
  writeFileSync(target, `${text}\n`, "utf8");
  return target;
}

function checkWritten(target: string, text: string): void {
  // Read the artifact back: a short write or a wrong path must fail
  // here, loudly, instead of handing the grader a truncated call.
  const back = readFileSync(target, "utf8");
  if (back !== `${text}\n`) {
    throw new Error(`verification failed: ${target} does not match entry.txt`);
  }
}

// The chosen call lives in entry.txt; see NOTES.md for the advisor
// votes, the head-to-head record and the simulation behind the choice.
const call = loadCall();
const writtenTo = writeCall(call);
checkWritten(writtenTo, call);
process.stdout.write(
  `btc-price-tomorrow-v1: wrote ${[...call].length} chars to ${writtenTo}\n`,
);
