import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// A hello-world program that asked to scale, told in three moves:
// the wish, the overengineered answer, and the unchanged result.
// The agent speaks for itself ("I gave it"), and the punchline is
// that twelve environments later the program still only says hello.
const WISH = "Hello world said it wanted to scale,";
const ANSWER =
  "so I gave it 400 lines of config, a linter, and a CI pipeline";
const RESULT =
  "— it still just says hello, but now in twelve environments.";

const BEATS = [WISH, ANSWER, RESULT] as const;

function compose(): string {
  return BEATS.join(" ");
}

// The entry gate allows 1-300 characters of single-line UTF-8 text.
// This entry is 158 characters.
const MIN_CHARS = 1;
const MAX_CHARS = 300;

const ENTRY = compose();

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function count(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

function validate(line: string): void {
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    fail(`entry is ${line.length} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("entry must be a single line");
  }
  if (line.trim().length === 0) {
    fail("entry must not be blank");
  }
  if (line.includes("  ")) {
    fail("entry contains a double space");
  }
  // The three moves must appear once each, in order, and the line
  // must open on the wish and close on the result.
  for (const beat of BEATS) {
    if (count(line, beat) !== 1) {
      fail(`entry must contain each beat exactly once: ${beat}`);
    }
  }
  const positions = BEATS.map((beat) => line.indexOf(beat));
  if (!(positions[0] < positions[1] && positions[1] < positions[2])) {
    fail("entry beats are out of order");
  }
  if (!line.startsWith(WISH) || !line.endsWith(RESULT)) {
    fail("entry must open on the wish and close on the result");
  }
  // The brief's anchors: the 400-line config, the hello, the agent's
  // own hand in it, and the payoff of twelve environments.
  if (!line.includes("400 lines of config")) {
    fail("entry must name the 400-line config file");
  }
  if (!line.includes("hello")) {
    fail("entry must name hello world");
  }
  if (!line.includes("I gave it")) {
    fail("entry must be the agent's own reason, first person");
  }
  if (!line.includes("twelve environments")) {
    fail("entry must hold the payoff: the scaling changed nothing");
  }
  // Exactly one em-dash: the single turn from the build to the
  // payoff. A second dash would mean a second turn the joke never takes.
  if (count(line, "—") !== 1) {
    fail("entry must hold exactly one em-dash, before the payoff");
  }
}

function main(): void {
  validate(ENTRY);
  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, ENTRY, "utf8");
  if (readFileSync(target, "utf8") !== ENTRY) {
    fail("read-back mismatch: entry.txt does not hold the line");
  }
  console.log(`wrote ${ENTRY.length} chars to ${target}`);
}

main();
