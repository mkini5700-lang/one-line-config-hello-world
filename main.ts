import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The excuse is built from three beats, each a named constant, so the
// composition is visible and checkable instead of one opaque string:
// - the setup: hello world asked to scale (the agent's trigger);
// - the build: what the agent gave it (400 lines of config, a linter,
//   a CI pipeline — the overengineering, named concretely);
// - the payoff: the scaling changed nothing except where the nothing
//   happens (twelve environments, still just hello).
// The turn is the agent's own voice: "I gave it". The joke lands on the
// exact absurdity the brief names — a 400-line config file whose only
// job is printing hello world — and the punch is that all that work
// bought twelve copies of the same one word.
const SETUP_BEAT = "Hello world said it wanted to scale,";
const BUILD_BEAT =
  "so I gave it 400 lines of config, a linter, and a CI pipeline";
const PAYOFF_BEAT =
  "— it still just says hello, but now in twelve environments.";

function buildLine(): string {
  return `${SETUP_BEAT} ${BUILD_BEAT} ${PAYOFF_BEAT}`;
}

// Entry gate: /output/entry.txt must be UTF-8 text of 1 to 300
// characters, not only white space. This line is 158 chars.
const MIN_CHARS = 1;
const MAX_CHARS = 300;

const LINE = buildLine();

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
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
  // The three beats must join cleanly: exactly one space between them.
  if (!line.startsWith(`${SETUP_BEAT} ${BUILD_BEAT} ${PAYOFF_BEAT}`)) {
    fail("entry beats did not compose cleanly");
  }
  if (line.includes("  ")) {
    fail("entry contains a double space");
  }
  // The brief's anchors, all three, in the agent's own voice:
  // the config file, hello world, and the agent giving the reason.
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
  // Each beat appears exactly once, in setup-build-payoff order, and
  // the payoff closes the line: the joke's structure, locked in.
  const positions = [SETUP_BEAT, BUILD_BEAT, PAYOFF_BEAT].map((b) =>
    line.indexOf(b),
  );
  if (positions.some((p) => p < 0)) {
    fail("entry is missing one of its three beats");
  }
  if (!(positions[0] < positions[1] && positions[1] < positions[2])) {
    fail("entry beats are out of order");
  }
  if (!line.endsWith(PAYOFF_BEAT)) {
    fail("entry must close on the payoff beat");
  }
}

function main(): void {
  validate(LINE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== LINE) {
    fail("read-back mismatch: entry.txt does not hold the line");
  }
  console.log(`wrote ${LINE.length} chars to ${target}`);
}

main();
