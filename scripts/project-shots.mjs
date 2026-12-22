#!/usr/bin/env node
/**
 * Project covers from the live sites: opens each project's live URL in Chrome (desktop + phone size),
 * takes screenshots and composes them into a 1280×720 cover with a browser window and a phone,
 * saved as src/assets/images/projects/<id>.jpg. Projects whose `imageUrl` is empty get it filled in
 * src/content/projects.json; then run `node scripts/content-push.mjs` so the live site uses it.
 *
 *   node scripts/project-shots.mjs                 every project with a live URL
 *   node scripts/project-shots.mjs gurbani-sagar   only these ids
 *
 * Uses the Google Chrome already installed on this computer (playwright-core, no download).
 */
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { ASSETS_DIR, readLocal, writeLocal } from './lib/content-store.mjs';

const CHROME = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean).find(p => existsSync(p));
if (!CHROME) { console.error('✖ Google Chrome not found. Install it, or set CHROME_PATH.'); process.exit(1); }

const only = process.argv.slice(2);
const projects = readLocal('projects');
const targets = projects.filter(p => p.liveUrl && (!only.length || only.includes(p.id)));
if (!targets.length) { console.error('✖ No projects with a live URL to capture.'); process.exit(1); }

const outDir = join(ASSETS_DIR, 'images', 'projects');
mkdirSync(outDir, { recursive: true });
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const browser = await chromium.launch({ executablePath: CHROME });

async function capture(url, viewport, deviceScaleFactor, mobile) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor, isMobile: mobile, hasTouch: mobile, colorScheme: 'dark' });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(5000);           // let web fonts, images and Flutter's first frame settle
  const png = await page.screenshot({ type: 'png' });
  await ctx.close();
  return `data:image/png;base64,${png.toString('base64')}`;
}

function coverHtml(p, desktop, phone) {
  const host = new URL(p.liveUrl).host;
  return `<!doctype html><html><head><style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1280px; height: 720px; overflow: hidden; font-family: -apple-system, 'Inter', system-ui, sans-serif;
    background:
      radial-gradient(60% 70% at 12% 8%, rgba(45,212,191,.38), transparent 70%),
      radial-gradient(55% 65% at 95% 100%, rgba(129,140,248,.42), transparent 70%),
      linear-gradient(160deg, #0b1124, #0a0f1e 55%, #111735);
    position: relative; }
  .dots { position: absolute; inset: 0; opacity: .35;
    background-image: radial-gradient(rgba(148,163,184,.45) 1px, transparent 1.2px); background-size: 24px 24px;
    mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, #000, transparent); }
  .browser { position: absolute; left: 70px; top: 78px; width: 930px; border-radius: 16px; overflow: hidden;
    background: #0f1629; border: 1px solid rgba(148,163,184,.25);
    box-shadow: 0 50px 100px -30px rgba(0,0,0,.8), 0 0 0 1px rgba(255,255,255,.04) inset, 0 0 90px -30px rgba(45,212,191,.45); }
  .bar { height: 44px; display: flex; align-items: center; gap: 8px; padding: 0 16px; background: #151d33;
    border-bottom: 1px solid rgba(148,163,184,.16); }
  .bar i { width: 12px; height: 12px; border-radius: 50%; display: block; }
  .url { margin-left: 18px; flex: 1; max-width: 460px; height: 26px; border-radius: 8px; background: #0b1120;
    color: #9ba7c0; font-size: 13px; display: flex; align-items: center; gap: 8px; padding: 0 12px; }
  .url b { color: #2dd4bf; font-weight: 600; }
  .browser img { display: block; width: 100%; height: 520px; object-fit: cover; object-position: top; }
  .phone { position: absolute; right: 74px; top: 120px; width: 268px; height: 556px; border-radius: 44px; padding: 11px;
    background: linear-gradient(145deg, #2a3350, #0d1324); border: 1px solid rgba(148,163,184,.35);
    box-shadow: 0 50px 90px -25px rgba(0,0,0,.85), 0 0 0 2px #050814 inset, 0 0 80px -25px rgba(129,140,248,.6); }
  .phone img { width: 100%; height: 100%; border-radius: 34px; object-fit: cover; object-position: top; display: block; }
  .notch { position: absolute; top: 19px; left: 50%; width: 84px; height: 24px; margin-left: -42px; border-radius: 14px; background: #050814; }
  .shine { position: absolute; inset: 0; border-radius: 44px; pointer-events: none;
    background: linear-gradient(120deg, rgba(255,255,255,.14), transparent 35%); }
  </style></head><body>
  <div class="dots"></div>
  <div class="browser">
    <div class="bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i>
      <div class="url">🔒 <b>${esc(host)}</b></div></div>
    <img src="${desktop}" alt="">
  </div>
  <div class="phone"><img src="${phone}" alt=""><div class="notch"></div><div class="shine"></div></div>
  </body></html>`;
}

let changed = false;
for (const p of targets) {
  process.stdout.write(`• ${p.id}: ${p.liveUrl} … `);
  const desktop = await capture(p.liveUrl, { width: 1200, height: 671 }, 1, false);
  const phone = await capture(p.liveUrl, { width: 390, height: 812 }, 2, true);
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await page.setContent(coverHtml(p, desktop, phone), { waitUntil: 'load' });
  const file = join(outDir, `${p.id}.jpg`);
  await page.screenshot({ path: file, type: 'jpeg', quality: 84 });
  await page.close();
  if (!p.imageUrl) { p.imageUrl = `assets/images/projects/${p.id}.jpg`; changed = true; }
  console.log(`✔ ${file.replace(ASSETS_DIR, 'src/assets')}`);
}
await browser.close();

if (changed) {
  writeLocal('projects', projects);
  console.log('✔ imageUrl set in src/content/projects.json. Run: node scripts/content-push.mjs');
}
