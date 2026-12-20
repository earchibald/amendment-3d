// The advisor brief. The advisors have no tools and cannot read files. The server gives them the short digest of the project wiki
// (wiki/advisor-brief.md) in the prompt. The digest tells them the game, the canon of the world, the limits of a change,
// and the lessons from the owner's earlier games.
// The brief grows with each world, and the prompt of an advisor has a limit. Thus this module also measures the brief:
//   ok     the text is short enough.
//   large  a compaction is due. The server starts one after a job (option "autoBrief"), and an administrator can start one.
//   cut    the text is longer than the limit, so the advisors do not get its end. "npm test" fails then.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './config.js';

export const BRIEF_FILE = path.join(ROOT, 'wiki', 'advisor-brief.md');
// All three numbers count the characters that the server sends, not the bytes of the file.
export const BRIEF_MAX = 9000;    // the server sends no more than this
export const BRIEF_HIGH = 7800;   // above this, a compaction is due
export const BRIEF_TARGET = 6500; // a compaction makes the text this short, or shorter

// The text that an advisor gets: no front matter, no table rules, no "read more" column, no link addresses.
export const digest = text => String(text).replace(/^---\n[\s\S]*?\n---\n/, '')
  .replace(/^\|\s*-[-| ]*\|\s*$/gm, '').replace(/\s*\|\s*\[[^\]]*\]\([^)]*\)\s*\|\s*$/gm, ' |')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\n{3,}/g, '\n\n').trim();

const cache = new Map(); // file -> { at, full }
const full = file => {
  try {
    const at = fs.statSync(file).mtimeMs, c = cache.get(file);
    if (c && c.at === at) return c.full;
    const text = digest(fs.readFileSync(file, 'utf8'));
    cache.set(file, { at, full: text });
    return text;
  } catch { return ''; }
};

export const brief = (file = BRIEF_FILE) => full(file).slice(0, BRIEF_MAX);

// The size of the brief, in total and for each part with a heading.
export function briefState(file = BRIEF_FILE) {
  const text = full(file), length = text.length;
  const sections = text.split(/^(?=# )/m).filter(s => s.trim()).map(s => ({ title: s.split('\n')[0].replace(/^#\s*/, '').trim(), length: s.length }));
  return { length, max: BRIEF_MAX, high: BRIEF_HIGH, target: BRIEF_TARGET, state: length > BRIEF_MAX ? 'cut' : length > BRIEF_HIGH ? 'large' : 'ok', sections };
}

// The message for the implementor. It has no text from a player and no text from an advisor.
export const compactPrompt = s => `COMPACT THE ADVISOR BRIEF (wiki/advisor-brief.md).\n\n`
  + `The server sends the brief to each advisor. It counts ${s.length} characters now. The server sends ${s.max} at most, and a compaction is due above ${s.high}.\n`
  + `Follow the section "The advisor brief" in CLAUDE.md exactly. Make the brief ${s.target} characters or shorter, as "node tools/brief.js" counts them. `
  + 'This is not a change to the world, to the shell or to the server: make no new world, and raise no version.\n'
  + 'Then give a short summary: the count before and after, and each fact that the brief does not hold now.';
