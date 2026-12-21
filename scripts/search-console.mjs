#!/usr/bin/env node
/**
 * Adds (or replaces) the Google Search Console verification tag in src/index.html.
 * Accepts the whole tag  <meta name="google-site-verification" content="abc…" />  or just the code.
 *
 * Usage: node scripts/search-console.mjs "<code or meta tag>"
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const input = process.argv.slice(2).join(' ').trim();
const code = (input.match(/content=["']([^"']+)["']/)?.[1] ?? input).trim();
if (!/^[A-Za-z0-9_-]{20,}$/.test(code)) {
  console.error('✖ That does not look like a Search Console verification code.\n  Paste the full <meta name="google-site-verification" …> tag or just its content value.');
  process.exit(1);
}

const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'index.html');
let html = readFileSync(file, 'utf8');
const tag = `<meta name="google-site-verification" content="${code}">`;
html = /<meta name="google-site-verification"[^>]*>/.test(html)
  ? html.replace(/<meta name="google-site-verification"[^>]*>/, tag)
  : html.replace('<meta name="author"', `${tag}\n  <meta name="author"`);
writeFileSync(file, html);
console.log(`✔ Verification tag added to src/index.html.\n  Next: deploy the website, then click "Verify" in Search Console.`);
