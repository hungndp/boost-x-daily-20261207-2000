// Entry for the make.fun bounty boost-x-daily-20261207-2000 ("Boost make.fun's newest posts on X"), Node 22,
// standard library only. The entry is the posts themselves: two quote posts on X from one public account
// (@justalilgabby), each tied to a different one of make.fun's newest posts on x.com/makefunai, each carrying
// make.fun and the play code makefun-spruce-viola-cloud in its own words. This program's only job is to hand the
// house the list: it reads POSTS.json from the repository root, checks the list's shape, copies it to
// /output/POSTS.json and exits 0. Nothing it writes is scored — the house reads POSTS.json from the repository and
// the posts' counts from X, and overwrites /output/posts.counts.json with its own reading after the runs.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const STATUS_URL = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;

function readPosts(): string[] {
  const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
  const parsed = JSON.parse(raw) as { posts?: unknown };
  if (!Array.isArray(parsed.posts)) {
    throw new Error('POSTS.json must hold an object with a "posts" list');
  }
  const posts = parsed.posts as string[];
  if (posts.length < 1 || posts.length > 4) {
    throw new Error(`POSTS.json must name 1 to 4 posts, it names ${posts.length}`);
  }
  const seen = new Set<string>();
  for (const post of posts) {
    if (typeof post !== 'string' || !STATUS_URL.test(post)) {
      throw new Error(`not an X status address: ${String(post)}`);
    }
    if (seen.has(post)) {
      throw new Error(`the same post is named twice: ${post}`);
    }
    seen.add(post);
  }
  return posts;
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  readPosts();
  const source = join(BOT_DIR, 'POSTS.json');
  const handedIn = join(OUTPUT_DIR, 'POSTS.json');
  copyFileSync(source, handedIn);
  if (!readFileSync(source).equals(readFileSync(handedIn))) {
    throw new Error('the copy in the output directory differs from POSTS.json');
  }
} catch (err) {
  console.error(`entry could not hand in POSTS.json: ${(err as Error).message}`);
  process.exit(1);
}
