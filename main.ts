// Boost-X Daily 20261222 entry program (Node 22, standard library only).
// Validates POSTS.json beside this file and copies it, byte for byte,
// into the grader output folder so both runs write identical output.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");
const raw = readFileSync(source, "utf8");
const parsed: unknown = JSON.parse(raw);

function fail(message: string): never {
  throw new Error(`POSTS.json: ${message}`);
}

if (typeof parsed !== "object" || parsed === null) fail("not an object");
const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) fail("posts is not a list");
if (posts.length < 1 || posts.length > 4) fail("posts must hold 1 to 4 items");

const seen = new Set<string>();
for (const item of posts) {
  if (typeof item !== "string") fail("every post must be a string address");
  const match = item.match(
    /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)(?:[/?#].*)?$/,
  );
  if (!match) fail(`not an X post address: ${item}`);
  if (seen.has(match[2])) fail(`duplicate post id: ${match[2]}`);
  seen.add(match[2]);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
copyFileSync(source, join(outputDir, "POSTS.json"));
console.log(
  `boost-x-20261222: ${posts.length} post(s) validated, POSTS.json copied to ${outputDir}`,
);
