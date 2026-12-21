#!/usr/bin/env node
/**
 * Firestore → src/content/*.json   (no credentials needed: content is publicly readable)
 *
 * Use it after editing content in the Firebase console, so the bundled copy (what search
 * engines see) matches the live data. Never overwrites local content that is newer than
 * Firestore (i.e. edited locally and not pushed yet).
 *
 * Usage:
 *   node scripts/content-pull.mjs           pull if Firestore is newer
 *   node scripts/content-pull.mjs --check   only report; exit 0 = in sync, 2 = differs
 *   node scripts/content-pull.mjs --force   pull even if local looks newer
 */
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import {
  COLLECTIONS, CONTENT_DIR, PROJECT_ID, SINGLE_DOC, fingerprint, readLocal, readLocalVersion,
  sortItems, writeLocal, writeLocalVersion
} from './lib/content-store.mjs';

const CHECK = process.argv.includes('--check');
const FORCE = process.argv.includes('--force');
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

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

async function readRemote(name) {
  if (SINGLE_DOC[name]) {
    const doc = await fetchJson(`${BASE}/${name}/${SINGLE_DOC[name]}`);
    return doc ? [toItem(doc)] : [];
  }
  const items = [];
  let token = '';
  do {
    const body = await fetchJson(`${BASE}/${name}?pageSize=300${token ? `&pageToken=${token}` : ''}`);
    items.push(...(body?.documents ?? []).map(toItem));
    token = body?.nextPageToken ?? '';
  } while (token);
  return items;
}

const hasUncommitted = name => {
  try {
    return execFileSync('git', ['status', '--porcelain', '--', join(CONTENT_DIR, `${name}.json`)], { encoding: 'utf8' }).trim() !== '';
  } catch { return false; }
};

const meta = await fetchJson(`${BASE}/meta/content`).catch(() => null);
const remoteVersion = meta ? toItem(meta).version ?? '' : '';
const localVersion = readLocalVersion();

const diffs = [];
const remote = {};
for (const name of COLLECTIONS) {
  try {
    remote[name] = await readRemote(name);
    if (fingerprint(remote[name]) !== fingerprint(readLocal(name))) diffs.push(name);
  } catch (e) {
    console.error(`  ✖ ${name}: ${e.message}`);
    process.exit(1);
  }
}

const localNewer = localVersion > remoteVersion;

if (CHECK) {
  if (!diffs.length) { console.log('✔ Local content and Firestore are in sync.'); process.exit(0); }
  console.log(`! Local content and Firestore differ: ${diffs.join(', ')}`);
  console.log(localNewer
    ? '  Local is newer → run "Push content" (menu 9) so the live data matches.'
    : '  Firestore is newer → run "Pull content" (menu 8) so the deployed copy matches.');
  process.exit(2);
}

if (!diffs.length) { console.log('✔ Already in sync. Nothing to pull.'); process.exit(0); }

if (localNewer && !FORCE) {
  console.log(`! Local content (version ${localVersion || 'none'}) is newer than Firestore (${remoteVersion || 'none'}).`);
  console.log('  Nothing pulled. Push it instead (menu 9), or rerun with --force to discard local changes.');
  process.exit(0);
}

console.log(`Pulling content from Firestore (${PROJECT_ID})…`);
for (const name of diffs) {
  if (!remote[name].length) { console.log(`  = ${name}: empty in Firestore, keeping local`); continue; }
  if (hasUncommitted(name) && !FORCE) {
    console.warn(`  ! ${name}: has uncommitted local edits; skipped (commit/push them first, or use --force)`);
    continue;
  }
  writeLocal(name, SINGLE_DOC[name] ? remote[name] : sortItems(remote[name]));
  console.log(`  ✔ ${name}: updated`);
}
if (remoteVersion) writeLocalVersion(remoteVersion);
