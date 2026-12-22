// Monta em _site/ só o que vai para o GitHub Pages e gera o service worker do modo sem internet.
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';

const OUT = '_site';
const FILES = ['index.html', 'manifest.webmanifest', 'LICENSE', 'src', 'assets'];

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT);
for (const f of FILES) if (existsSync(f)) await cp(f, `${OUT}/${f}`, { recursive: true });

const arquivos = (await readdir(OUT, { recursive: true, withFileTypes: true }))
  .filter((d) => d.isFile() && !/^(LICENSE|OFL\.txt)$/.test(d.name))
  .map((d) => `${d.parentPath}/${d.name}`.replaceAll('\\', '/').slice(OUT.length + 1)).sort();
const modelo = await readFile('tools/sw.js', 'utf8'), h = createHash('sha256').update(modelo);
for (const a of arquivos) h.update(a).update(await readFile(`${OUT}/${a}`));
await writeFile(`${OUT}/sw.js`, modelo.replace('__VERSAO__', h.digest('hex').slice(0, 12)).replace('__ARQUIVOS__', JSON.stringify(['./', ...arquivos])));
console.log(`build ok: ${OUT}/ (${arquivos.length} arquivos disponíveis sem internet)`);
