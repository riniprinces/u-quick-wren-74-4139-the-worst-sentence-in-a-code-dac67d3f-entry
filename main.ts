// The Worst Sentence in a Code Review — make.fun entry.
//
// What this program does
// ----------------------
// It carries exactly one line — the single worst sentence someone could hear
// in a code review — from entry.txt (shipped beside this file) to the file
// the grader reads, /output/entry.txt. Nothing is generated, fetched, or
// improvised at run time: the line is the entry, and this program is only
// the courier that delivers it byte for byte.
//
// Why the line works
// ------------------
// A code review lives or dies on its comments. A reviewer leaves a note on
// a line, the author is meant to answer it with a change, and the thread
// closes when the code is better. This sentence is the moment that contract
// breaks: the comment was marked resolved, the thread is closed, and the
// code is exactly as it was. It names the concrete thing a reviewer is
// looking at (a comment on a numbered line, a resolved thread), it sounds
// like something a person would actually say across a desk in one breath,
// and its sting comes from recognition — every reviewer has watched a
// comment vanish without the code moving — rather than from rudeness or a
// stock complaint about builds and tests.
//
// Output contract (from the competition rules)
// -------------------------------------------
// - The grader runs this program in a sandbox with no network, on Node 22,
//   and reads /output/entry.txt.
// - That file must be UTF-8 text of 1 to 280 characters, not only white
//   space, and a single line: the worst sentence itself, with no setup
//   and no explanation around it.
// - The harness may point MAKEFUN_OUTPUT_DIR at its own output directory;
//   when it does not, the rules' literal path /output is used.
//
// Path safety
// -----------
// Every path is resolved from this file's own location (import.meta.url),
// never from process.cwd(): the grader runs main.ts from its own working
// directory (/) and the entry still has to find entry.txt next to it.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Directory holding this file; entry.txt ships right beside it.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// Where the grader looks: the harness directory when set, else /output.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Read the entry line, trimming only the file's trailing newline so the
// text the judge sees is the sentence itself, nothing more.
const rawEntry = readFileSync(join(repoRoot, "entry.txt"), "utf8");
const entry = rawEntry.replace(/\r?\n$/, "").trim();

// Hold the entry to the gate the sealed scorer enforces, before writing
// anything: one line, 1 to 280 characters, never blank.
const problems: string[] = [];
if (entry.length === 0) problems.push("entry is empty");
if (entry.length > 280) {
  problems.push(`entry is ${entry.length} characters, over the 280 cap`);
}
if (/[\r\n]/.test(entry)) problems.push("entry spans more than one line");
if (problems.length > 0) {
  throw new Error(`entry.txt failed the gate: ${problems.join("; ")}`);
}

// Deliver it: create the output directory if needed, then write the line
// with no trailing newline so the file holds exactly the sentence.
mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, "entry.txt");
writeFileSync(outputPath, entry, "utf8");

console.log(`Wrote ${entry.length} characters to ${outputPath}`);
console.log(entry);
