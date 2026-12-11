// Builds data/rgi-zwj-18.0.txt and data/rgi-tag-18.0.txt from the Unicode emoji data files.
// usage: node scripts/build-rgi.mjs <dir holding emoji-zwj-sequences.txt and emoji-sequences.txt>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
if (!dir) throw new Error('usage: node scripts/build-rgi.mjs <unicode emoji dir>');

function pick(file, type) {
  const out = new Set();
  for (const raw of readFileSync(join(dir, file), 'utf8').split(/\r?\n/)) {
    const line = raw.split('#')[0].trim();
    if (!line) continue;
    const [cps, kind] = line.split(';').map((s) => s.trim());
    if (kind !== type) continue;
    // Variation selectors are stripped before matching (§6.3), so strip them here too.
    const seq = cps.split(/\s+/).filter((h) => h !== 'FE0F' && h !== 'FE0E');
    out.add(seq.join(' '));
  }
  return [...out].sort();
}

const zwj = pick('emoji-zwj-sequences.txt', 'RGI_Emoji_ZWJ_Sequence');
const tag = pick('emoji-sequences.txt', 'RGI_Emoji_Tag_Sequence');
writeFileSync(new URL('../data/rgi-zwj-18.0.txt', import.meta.url), zwj.join('\n') + '\n');
writeFileSync(new URL('../data/rgi-tag-18.0.txt', import.meta.url), tag.join('\n') + '\n');
console.log(`zwj ${zwj.length}, tag ${tag.length}`);
