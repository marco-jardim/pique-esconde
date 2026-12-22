// Monta em _site/ só o que vai para o GitHub Pages.
import { cp, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const OUT = '_site';
const FILES = ['index.html', 'LICENSE', 'src', 'assets'];

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT);
for (const f of FILES) if (existsSync(f)) await cp(f, `${OUT}/${f}`, { recursive: true });
console.log(`build ok: ${OUT}/`);
