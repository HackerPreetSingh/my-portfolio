#!/usr/bin/env node
/**
 * Builds the social share card (public/og-image.jpg, 1200×630) from your content:
 * name, headline, current company, tagline, tech from the current job, and your photo.
 * This is the preview shown when the site link is shared on LinkedIn, WhatsApp, X, Slack…
 *
 * Re-run after changing your name, headline, photo or current job:  npm run og-image
 * Uses the Google Chrome already installed on this computer (no download).
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readLocal } from './lib/content-store.mjs';

const CHROME_PATHS = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].filter(Boolean);
const chrome = CHROME_PATHS.find(p => existsSync(p));
if (!chrome) { console.error('✖ Google Chrome not found. Install it, or set CHROME_PATH.'); process.exit(1); }

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const profile = readLocal('profile')[0];
const current = readLocal('experience').filter(e => e.visible !== false).sort((a, b) => a.displayOrder - b.displayOrder).find(e => !e.endDate);
const chips = (current?.techStack ?? []).slice(0, 6);
const photoPath = join(ROOT, 'src', profile.profileImageUrl.replace(/^(\.\.\/|\.\/|\/)+/, ''));
const photo = existsSync(photoPath) ? `data:image/jpeg;base64,${readFileSync(photoPath).toString('base64')}` : '';
const tagline = profile.tagline.length > 200 ? profile.tagline.slice(0, 197).replace(/\s+\S*$/, '') + '…' : profile.tagline;
const initials = profile.name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800&family=JetBrains+Mono:wght@500&display=block">
<style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; font-family: Inter, sans-serif; color: #e8ecf5; background: #0a0f1e; position: relative; }
  .grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(148,163,184,.09) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,.09) 1px, transparent 1px);
          background-size: 48px 48px; mask-image: radial-gradient(ellipse 80% 80% at 40% 40%, #000 30%, transparent 80%); }
  .glow { position: absolute; border-radius: 50%; filter: blur(90px); }
  .g1 { width: 560px; height: 560px; background: rgba(45,212,191,.30); top: -220px; right: -120px; }
  .g2 { width: 520px; height: 520px; background: rgba(129,140,248,.28); bottom: -260px; left: -140px; }
  .wrap { position: absolute; inset: 0; display: flex; align-items: center; gap: 56px; padding: 64px 72px; }
  .copy { flex: 1; display: flex; flex-direction: column; gap: 22px; }
  .brand { display: flex; align-items: center; gap: 14px; font: 500 22px 'JetBrains Mono', monospace; color: #2dd4bf; }
  .logo { width: 52px; height: 52px; border-radius: 14px; display: grid; place-items: center; font: 800 22px Inter; color: #fff;
          background: linear-gradient(135deg, #14b8a6, #6366f1); }
  h1 { font-size: 76px; font-weight: 800; letter-spacing: -0.045em; line-height: 1;
       background: linear-gradient(120deg, #e8ecf5 35%, #2dd4bf 75%, #818cf8); -webkit-background-clip: text; color: transparent; padding-bottom: 6px; }
  .role { font-size: 32px; font-weight: 700; }
  .role span { color: #2dd4bf; }
  .tagline { font-size: 23px; line-height: 1.45; color: #9ba7c0; max-width: 680px; }
  .chips { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px; }
  .chip { font: 500 18px 'JetBrains Mono', monospace; padding: 8px 16px; border-radius: 999px; color: #2dd4bf;
          background: rgba(45,212,191,.12); border: 1px solid rgba(45,212,191,.3); }
  .photo { position: relative; width: 300px; height: 380px; flex-shrink: 0; }
  .ring { position: absolute; inset: -10px; border-radius: 34% 66% 58% 42% / 42% 38% 62% 58%; background: conic-gradient(from 20deg, #14b8a6, #6366f1, #22d3ee, #14b8a6); }
  .photo img { position: relative; width: 100%; height: 100%; object-fit: cover; border-radius: 34% 66% 58% 42% / 42% 38% 62% 58%; border: 8px solid #0a0f1e; }
</style></head><body>
<div class="grid"></div><div class="glow g1"></div><div class="glow g2"></div>
<div class="wrap">
  <div class="copy">
    <div class="brand"><span class="logo">${esc(initials)}</span>singh-hempreet.web.app</div>
    <h1>${esc(profile.name)}</h1>
    <div class="role">${esc(profile.headline)}${current ? ` <span>@ ${esc(current.company)}</span>` : ''}</div>
    <p class="tagline">${esc(tagline)}</p>
    <div class="chips">${chips.map(c => `<span class="chip">${esc(c)}</span>`).join('')}</div>
  </div>
  ${photo ? `<div class="photo"><div class="ring"></div><img src="${photo}" alt=""></div>` : ''}
</div></body></html>`;

const { chromium } = await import('playwright-core');
const browser = await chromium.launch({ executablePath: chrome });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const out = join(ROOT, 'public', 'og-image.jpg');
await page.screenshot({ path: out, type: 'jpeg', quality: 88 });
await browser.close();
console.log(`✔ Share card written to public/og-image.jpg. Deploy to publish it.`);
