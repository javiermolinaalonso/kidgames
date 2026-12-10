#!/usr/bin/env node
/**
 * Dibuja las imágenes para compartir (Open Graph, 1200×630) de las fichas de juego y de las páginas
 * de curso con Chrome, y vuelve a generar las páginas para que las enlacen.
 *
 *   npm run og              solo las que faltan o han cambiado (título, curso, emoji…)
 *   npm run og -- --all     todas (p. ej. tras cambiar la plantilla)
 *   CHROME_PATH=/ruta/a/chrome si no está en la ruta típica
 *
 * Los emojis son de Twemoji (CC-BY 4.0), como el resto de imágenes del sitio.
 */
const fs = require('fs'), vm = require('vm'), path = require('path'), { execFileSync } = require('child_process');
const puppeteer = require('puppeteer-core');
const { ROOT, read, gameFiles } = require('./lib/manifest');
const { createSeo } = require('./lib/seo');
const { ogSpecs, hashOf, STATE } = require('./lib/og');

const ALL = process.argv.includes('--all');
const CHROME = process.env.CHROME_PATH || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => fs.existsSync(p));
if (!CHROME) { console.error('No encuentro Chrome. Define CHROME_PATH.'); process.exit(1); }

const courses = {}, areas = {}, games = {};
const ctx = { GameRegistry: { add: g => { games[g.id] = g; } } };
vm.createContext(ctx);
vm.runInContext(read('js/data/courses.js') + ';this.COURSES_=COURSES;', ctx);
vm.runInContext(read('js/data/areas.js') + ';this.AREAS_=AREAS;', ctx);
ctx.COURSES_.forEach(c => { courses[c.id] = c; });
Object.assign(areas, ctx.AREAS_);
gameFiles.forEach(f => vm.runInContext(read(f), ctx, { filename: f }));
const { paths } = createSeo({ SITE: '', courses, areas, games, styles: () => '' });

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// Twemoji en SVG (se guardan en node_modules/.cache para no descargarlos cada vez)
const CACHE = path.join(ROOT, 'node_modules/.cache/og-emoji');
async function emojiSvg(emoji) {
  const code = [...emoji].map(c => c.codePointAt(0)).filter(cp => cp !== 0xFE0F).map(cp => cp.toString(16)).join('-');
  const file = path.join(CACHE, `${code}.svg`);
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  const res = await fetch(`https://cdn.jsdelivr.net/gh/twitter/twemoji@14/assets/svg/${code}.svg`);
  if (!res.ok) throw new Error(`Twemoji no tiene ${emoji} (${code})`);
  const svg = await res.text();
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(file, svg);
  return svg;
}
const emojiImg = async (emoji, cls) => `<img class="${cls}" alt="" src="data:image/svg+xml;base64,${Buffer.from(await emojiSvg(emoji)).toString('base64')}">`;

async function html(spec) {
  const chips = spec.chips ? (await Promise.all(spec.chips.map(e => emojiImg(e, 'chip')))).join('') : '';
  const titleSize = spec.title.length > 26 ? 70 : spec.title.length > 18 ? 82 : 96;
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; background: #28243D; font-family: ui-rounded, "SF Pro Rounded", -apple-system, "Segoe UI", Roboto, sans-serif; }
  .card { position: absolute; inset: 14px; display: flex; align-items: center; gap: 56px; padding: 0 70px; border-radius: 4px;
    background: #FFF7EA; color: #28243D; }
  .art { flex: 0 0 380px; height: 380px; display: grid; place-items: center; border: 6px solid #28243D; border-radius: 48px;
    background: ${spec.soft}; box-shadow: 14px 14px 0 ${spec.color}; }
  .emoji { width: 250px; height: 250px; }
  .copy { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 22px; }
  .brand { display: flex; align-items: center; gap: 12px; font-size: 34px; font-weight: 900; color: #5F5878; }
  .brand img { width: 44px; height: 44px; }
  h1 { font-size: ${titleSize}px; line-height: 1.02; font-weight: 900; letter-spacing: -1px; }
  p { font-size: 34px; line-height: 1.2; font-weight: 700; color: #5F5878; }
  .pills { display: flex; flex-wrap: wrap; gap: 14px; }
  .pill-emoji { width: 32px; height: 32px; vertical-align: -5px; }
  .pill { padding: 10px 24px; border: 4px solid #28243D; border-radius: 999px; font-size: 30px; font-weight: 900; background: #fff; }
  .pill.main { background: ${spec.courseColor || spec.color}; color: #fff; }
  .chips { display: flex; gap: 14px; } .chip { width: 56px; height: 56px; }
</style></head><body><div class="card">
  <div class="art">${await emojiImg(spec.emoji, 'emoji')}</div>
  <div class="copy">
    <div class="brand">${await emojiImg('🎒', '')} ColeJuegos</div>
    <h1>${esc(spec.title)}</h1>
    <p>${esc(spec.subtitle)}</p>
    <div class="pills"><span class="pill main">${esc(spec.badge)}</span>${spec.area ? `<span class="pill">${await emojiImg(spec.areaEmoji, 'pill-emoji')} ${esc(spec.area)}</span>` : ''}</div>
    ${chips ? `<div class="chips">${chips}</div>` : ''}
  </div>
</div></body></html>`;
}

(async () => {
  const specs = ogSpecs({ courses, areas, games, paths });
  const statePath = path.join(ROOT, STATE);
  const state = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : {};
  const todo = specs.filter(s => ALL || state[s.out] !== hashOf(s) || !fs.existsSync(path.join(ROOT, s.out)));
  if (todo.length) {
    const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 630 });
    for (const [i, spec] of todo.entries()) {
      await page.setContent(await html(spec), { waitUntil: 'load' });
      const out = path.join(ROOT, spec.out);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      await page.screenshot({ path: out, type: 'png' });
      state[spec.out] = hashOf(spec);
      if ((i + 1) % 25 === 0) console.log(`  ${i + 1}/${todo.length}`);
    }
    await browser.close();
  }
  // fuera las imágenes de páginas que ya no existen
  const keep = new Set(specs.map(s => s.out));
  for (const k of Object.keys(state)) if (!keep.has(k)) { delete state[k]; fs.rmSync(path.join(ROOT, k), { force: true }); }
  const sorted = Object.fromEntries(Object.keys(state).sort().map(k => [k, state[k]]));
  fs.writeFileSync(statePath, JSON.stringify(sorted, null, 2) + '\n');
  console.log(`Imágenes para compartir: ${todo.length} dibujadas, ${specs.length} en total`);
  execFileSync(process.execPath, [path.join(ROOT, 'scripts/build.js')], { stdio: 'inherit' });
})().catch(e => { console.error(e); process.exit(1); });
