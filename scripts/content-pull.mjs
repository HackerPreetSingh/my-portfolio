#!/usr/bin/env node
/**
 * Firestore → src/content/*.json   (no credentials needed: content is publicly readable)
 *
 * Keeps the bundled snapshot in sync with what you edited in the Firebase console, so the
 * prerendered HTML (what Google indexes) matches the live data.
 *
 * Merge rule (same as the app):
 *   - Firestore collection empty → keep the local file (not pushed yet).
 *   - Otherwise Firestore decides which items exist; each item is layered over the local
 *     item with the same id, so local-only fields survive until pushed.
 * Safety: a file with uncommitted local edits that would change is skipped (use --force).
 *
 * Usage: node scripts/content-pull.mjs [--force]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = join(ROOT, 'src', 'content');
const FORCE = process.argv.includes('--force');
const projectId = JSON.parse(readFileSync(join(ROOT, '.firebaserc'), 'utf8')).projects.default;
const BASE = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
const COLLECTIONS = ['skills', 'education', 'experience', 'projects', 'awards', 'certifications'];

const decodeValue = v => {
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values ?? []).map(decodeValue);
  if ('mapValue' in v) return decodeFields(v.mapValue.fields ?? {});
  return v.referenceValue ?? v.geoPointValue ?? null;
};
const decodeFields = f => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, decodeValue(v)]));
const toItem = d => ({ id: d.name.split('/').pop(), ...decodeFields(d.fields ?? {}) });

async function fetchJson(url) {
  const res = await fetch(url);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function listCollection(name) {
  const items = [];
  let token = '';
  do {
    const body = await fetchJson(`${BASE}/${name}?pageSize=300${token ? `&pageToken=${token}` : ''}`);
    items.push(...(body?.documents ?? []).map(toItem));
    token = body?.nextPageToken ?? '';
  } while (token);
  return items;
}

const hasLocalEdits = file => {
  try {
    return execFileSync('git', ['status', '--porcelain', '--', file], { cwd: ROOT, encoding: 'utf8' }).trim() !== '';
  } catch { return false; }
};

function save(name, next) {
  const file = join(CONTENT, `${name}.json`);
  const before = readFileSync(file, 'utf8');
  const after = JSON.stringify(next, null, 2) + '\n';
  if (before === after) return console.log(`  = ${name}: up to date`);
  if (hasLocalEdits(file) && !FORCE) {
    return console.warn(`  ! ${name}: has uncommitted local edits; skipped (push them first, or rerun with --force)`);
  }
  writeFileSync(file, after);
  console.log(`  ✔ ${name}: updated`);
}

const read = name => JSON.parse(readFileSync(join(CONTENT, `${name}.json`), 'utf8'));

console.log(`Pulling content from Firestore (${projectId})…`);
let failed = false;

try {
  const live = await fetchJson(`${BASE}/profile/main`);
  save('profile', live ? { ...read('profile'), ...toItem(live) } : read('profile'));
} catch (e) { failed = true; console.error(`  ✖ profile: ${e.message}`); }

for (const name of COLLECTIONS) {
  try {
    const local = read(name);
    const live = await listCollection(name);
    if (live.length === 0) { console.log(`  = ${name}: not in Firestore yet, keeping local`); continue; }
    const byId = new Map(local.map(i => [i.id, i]));
    const merged = live
      .map(i => ({ ...(byId.get(i.id) ?? {}), ...i }))
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
    save(name, merged);
  } catch (e) { failed = true; console.error(`  ✖ ${name}: ${e.message}`); }
}

process.exit(failed ? 1 : 0);
