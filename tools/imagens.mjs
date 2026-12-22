/* Gera os ícones do app e as imagens do README a partir do próprio jogo: npm run build && node tools/imagens.mjs */
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';

const s = spawn(process.execPath, ['tools/serve.mjs', '.', '4196'], { windowsHide: true });
await new Promise((r) => s.stdout.once('data', r));
const b = await chromium.launch();
try {
  await mkdir('assets/icones', { recursive: true }); await mkdir('docs/img', { recursive: true });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  const abrir = async () => { await p.goto('http://127.0.0.1:4196/'); await p.waitForFunction(() => window.PE); await p.waitForTimeout(300); };
  await abrir();
  for (const n of [180, 192, 512]) {
    const url = await p.evaluate(async (n) => {
      const { SPR } = await import('/src/sprites/chars.js'), { obj } = await import('/src/sprites/spots.js');
      const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      x.fillStyle = '#62b24b'; x.fillRect(0, 0, 96, 96); x.fillStyle = '#8fd0ff'; x.fillRect(0, 0, 96, 44); x.fillStyle = '#7fcc62'; x.fillRect(0, 44, 96, 4);
      x.drawImage(SPR.besouro.f[0], 0, 0, 16, 20, 24, 14, 48, 60); const a = obj('arbustoFlor'); x.drawImage(a.c, 48 - a.w, 46, a.w * 2, a.h * 2);
      const g = document.createElement('canvas'); g.width = g.height = n; const y = g.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(c, 0, 0, n, n); return g.toDataURL();
    }, n);
    await writeFile(`assets/icones/icone-${n}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  const foto = (n) => p.screenshot({ path: `docs/img/${n}.png` });
  const jogar = async (seed, biome, fase) => {
    await abrir(); await p.click('#bCpu'); await p.locator('#pickRow button').nth(5).click(); await p.waitForFunction(() => window.PE.G.state === 'hiding');
    await p.evaluate(() => { window.PE.G.turn = 1; window.PE.newRound(); }); await p.waitForTimeout(200); await p.locator('#count').click(); await p.waitForFunction(() => window.PE.G.state === 'seeking');
    await p.evaluate(([seed, biome, fase]) => { const { G, loadLevel } = window.PE; loadLevel({ seed, biome, night: false, fase }); G.hid = 0; G.fruits = null; G.actors = [G.hider, G.seeker]; G.hider.vis = false; G.seeker.vis = true; G.seeker.area = 0; G.focus = G.seeker; G.seeker.x = G.world.start.x; G.seeker.y = G.world.start.y; }, [seed, biome, fase]);
  };
  await jogar(77, 'jardim', 6); await p.evaluate(() => { const { G } = window.PE, d = G.world.areas[0].doors[0]; G.seeker.x = d.x + 50; G.seeker.y = d.y + 24; }); await p.waitForTimeout(1500); await foto('jardim');
  await jogar(12, 'fazenda', 3); await p.evaluate(() => { const { G } = window.PE, d = G.world.areas[0].doors[0]; G.seeker.x = d.x; G.seeker.y = d.y + 14; }); await p.waitForTimeout(400); await p.keyboard.down('ArrowUp'); await p.waitForTimeout(700); await p.keyboard.up('ArrowUp'); await p.waitForTimeout(1500); await foto('casa');
  await jogar(5, 'dinos', 3); await p.evaluate(() => window.PE.missao('besouros')); await p.waitForTimeout(6500); await foto('missao');
  await jogar(9, 'bosque', 2); await p.evaluate(() => window.PE.abrirPlataforma({ seed: 5, nivel: 2, char: 'formiga', onExit() {} })); await p.waitForTimeout(500); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(2600); await p.keyboard.down('Space'); await p.waitForTimeout(230); await foto('plataforma');
} finally { await b.close(); s.kill(); }
