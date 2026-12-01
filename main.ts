// x-agent-game — entry program for post-x-the-agent-builds-a-game-from-20261201-0800.
// Node 22, standard library only. It copies POST.json from the repository
// root to the output directory, where the gate reads it. That is all it does.
// The entry is the post itself: the video (x-agent-game.mp4) is posted natively
// on X from a public account, its text carrying make.fun / @makefunai and the
// play code, and POST.json names the post. Nothing this program writes is scored.
//
// Run it outside the grader's container like this:
//   MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Validate first: a POST.json the gate cannot read is a refused entry, so
// fail loudly here instead of silently copying a broken file through.
const source = join(BOT_DIR, 'POST.json');
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(source, 'utf8'));
} catch (err) {
  console.error(`POST.json could not be read as JSON from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
if (
  typeof parsed !== 'object' ||
  parsed === null ||
  typeof (parsed as { url?: unknown }).url !== 'string' ||
  (parsed as { url: string }).url.length === 0
) {
  console.error('POST.json must be a JSON object with a non-empty string "url" field.');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(source, join(OUTPUT_DIR, 'POST.json'));
// Read the copy back: the gate reads exactly these bytes, so confirm they match.
const copied = readFileSync(join(OUTPUT_DIR, 'POST.json'), 'utf8');
if (copied !== readFileSync(source, 'utf8')) {
  console.error('POST.json copy verification failed: output differs from source.');
  process.exit(1);
}
console.log('POST.json copied to ' + OUTPUT_DIR);
