// Boost-posts entry for make.fun (Node 22, standard library only).
// Reads POSTS.json from the repository root, checks it really holds
// 1 to 4 quote-post addresses from one X account, each pointing at a
// status URL, and writes the validated file to the output directory.
// The entry itself is the posts on X: this program only hands the
// scorer a clean copy of their addresses. Nothing it writes is scored.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const repoDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message) {
  console.error(`POSTS.json invalid: ${message}`);
  process.exit(1);
}

function isStatusUrl(value) {
  return /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([A-Za-z0-9_]+\/status\/\d+|i\/web\/status\/\d+)$/.test(value);
}

function handleOf(value) {
  const parts = value.split('/');
  return parts[3] === 'i' ? null : parts[3];
}

const postsPath = join(repoDir, 'POSTS.json');
let rawText;
try {
  rawText = readFileSync(postsPath, 'utf8');
} catch (err) {
  fail(`cannot be read from ${postsPath}: ${err.message}`);
}

let parsed;
try {
  parsed = JSON.parse(rawText);
} catch (err) {
  fail(`is not valid JSON: ${err.message}`);
}

if (!parsed || !Array.isArray(parsed.posts)) {
  fail('must be an object shaped like {"posts": [...]}');
}

const entries = parsed.posts;
if (entries.length < 1 || entries.length > 4) {
  fail(`must list 1 to 4 posts, found ${entries.length}`);
}

for (const entry of entries) {
  if (typeof entry !== 'string' || !isStatusUrl(entry)) {
    fail(`not a post address: ${String(entry)}`);
  }
}

if (new Set(entries).size !== entries.length) {
  fail('the same post address is listed twice');
}

const handles = new Set(entries.map(handleOf).filter((h) => h !== null));
if (handles.size > 1) {
  fail('all posts must come from one X account');
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'POSTS.json'), `${JSON.stringify({ posts: entries })}\n`);
