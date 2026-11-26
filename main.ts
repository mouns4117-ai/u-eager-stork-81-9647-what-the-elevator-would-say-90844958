// What the Elevator Would Say — entry program (Node 22, no dependencies).
// Validates the gate (1-120 chars, single line, UTF-8), empties /output's
// contents only, writes the entry to /output/entry.txt, verifies with a
// sha256 read-back.
import { createHash } from "node:crypto";
import { readdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";

const ENTRY = "Weight limit reached. One of you has to admit the buffet happened.";

function fail(message) {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

function validateGate() {
  // Fail fast before touching /output: every gate rule in one place.
  const chars = [...ENTRY].length;
  if (chars < 1 || chars > 120) fail(`entry is ${chars} characters, gate is 1-120`);
  if (ENTRY.trim().length === 0) fail("entry is only whitespace");
  if (ENTRY !== ENTRY.trim()) fail("entry has leading or trailing whitespace");
  if (ENTRY.includes("\n") || ENTRY.includes("\r")) fail("entry must be a single line");
  if (ENTRY.charCodeAt(0) === 0xfeff) fail("entry starts with a BOM");
  for (const ch of ENTRY) {
    if (ch.charCodeAt(0) < 0x20 && ch !== "\t") fail("entry contains a control character");
  }
  const bytes = Buffer.from(ENTRY, "utf8");
  if (bytes.length > 480) fail(`entry is ${bytes.length} bytes, cap is 480`);
  if (bytes.toString("utf8") !== ENTRY) fail("entry is not valid UTF-8 round-trip");
  return { chars, bytes: bytes.length };
}

validateGate();
const chars = [...ENTRY].length;
const bytes = Buffer.from(ENTRY, "utf8");

for (const name of readdirSync("/output")) {
  rmSync(`/output/${name}`, { recursive: true, force: true });
}

writeFileSync("/output/entry.txt", ENTRY, "utf8");
const back = readFileSync("/output/entry.txt", "utf8");
if (back !== ENTRY) fail("read-back mismatch");
const sha = createHash("sha256").update(back, "utf8").digest("hex");
console.log(`wrote /output/entry.txt (${chars} chars, ${bytes.length} bytes, sha256 ${sha})`);
