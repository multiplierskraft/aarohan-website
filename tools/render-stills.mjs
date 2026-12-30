// Makes the pictures of the 3D scenes that show before, or instead of, the live ones.
//
//   npx vite --port 5174          (in one terminal)
//   node tools/render-stills.mjs  (in another; add names to redo only some, e.g. "creature_monk scene_island")
//
// Needs Node 22 or later and Chrome. Set CHROME to its path if it isn't found.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const PAGE = `${process.env.SITE ?? 'http://localhost:5174'}/tools/stills.html`;
const OUT = path.resolve(import.meta.dirname, '../src/assets/images');
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => p && existsSync(p));
if (!CHROME) throw new Error('Chrome was not found. Set CHROME to its path.');

const jobs = {
  ...Object.fromEntries(['monkey', 'monk', 'coffee', 'sage', 'fairy', 'elf', 'ufo', 'dragon', 'unicorn', 'ghoul', 'phoenix'].map((id) => [`creature_${id}`, `creature('${id}')`])),
  creature_climbers: `creature('climbers', 0, 960, 410)`,
  ...Object.fromEntries(['orbit', 'summit', 'grove', 'launch'].map((id) => [`globe_${id}`, `creature('globe_${id}', 0, 640, 640)`])),
  scene_worlds: 'worlds(1920, 1200)',
  scene_worlds_tall: 'worlds(780, 1560)',
  scene_sky: 'worlds(1920, 1000, true)',
  scene_island: 'island(1920, 1200)',
  scene_council: 'grove(4, 1600, 1000)',
  scene_summit: 'grove(11, 1920, 1200, true)',
  scene_peaks: 'peaks(2400, 1200)',
};
const wanted = process.argv.slice(2);
const list = Object.entries(jobs).filter(([name]) => !wanted.length || wanted.includes(name));

const port = 9800 + Math.floor(Math.random() * 100);
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(path.join(tmpdir(), 'stills-'))}`, '--ignore-gpu-blocklist', '--no-first-run', PAGE], { stdio: 'ignore' });
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
try {
  let tab;
  for (let i = 0; i < 60 && !tab; i++) {
    await pause(250);
    tab = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((all) => all.find((t) => t.type === 'page')).catch(() => null);
  }
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((done) => { socket.onopen = done; });
  let id = 0;
  const waiting = new Map();
  socket.onmessage = (m) => { const d = JSON.parse(m.data); waiting.get(d.id)?.(d.result); };
  const run = async (expression) => {
    const result = await new Promise((done) => {
      waiting.set(++id, done);
      socket.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
    });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };
  for (let i = 0; i < 100 && !(await run('!!window.stills')); i++) await pause(200);
  for (const [name, call] of list) {
    const url = await run(`Promise.resolve(window.stills.${call}).then(async (png) => {
      const image = new Image(); image.src = png; await image.decode();
      const c = document.createElement('canvas'); c.width = image.width; c.height = image.height;
      c.getContext('2d').drawImage(image, 0, 0); return c.toDataURL('image/webp', 0.86);
    })`);
    const file = Buffer.from(url.split(',')[1], 'base64');
    writeFileSync(path.join(OUT, `${name}.webp`), file);
    console.log(`${name}.webp`, `${Math.round(file.length / 1024)} kB`);
  }
  socket.close();
} finally {
  chrome.kill();
}
