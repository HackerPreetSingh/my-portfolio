#!/usr/bin/env node
/**
 * src/content/*.json → Firestore   (needs a service-account key; the free Spark plan is fine)
 *
 * One-time setup:
 *   Firebase console → Project settings → Service accounts → "Generate new private key"
 *   Save the file OUTSIDE the repo as  ~/.config/portfolio/service-account.json
 *   (or point GOOGLE_APPLICATION_CREDENTIALS at it).
 *
 * Upserts every document (merge), so fields that exist only in Firestore are kept.
 * Documents that exist only in Firestore are NOT deleted: remove those in the console,
 * or set "visible": false.
 *
 * Usage: node scripts/content-push.mjs [collection ...]
 */
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = join(ROOT, 'src', 'content');
const ALL = ['profile', 'skills', 'education', 'experience', 'projects', 'awards', 'certifications'];
const projectId = JSON.parse(readFileSync(join(ROOT, '.firebaserc'), 'utf8')).projects.default;

const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || join(homedir(), '.config', 'portfolio', 'service-account.json');
if (!existsSync(keyPath)) {
  console.error(`✖ Service-account key not found at ${keyPath}

  Firebase console → Project settings → Service accounts → "Generate new private key",
  then save it as ~/.config/portfolio/service-account.json (never inside the repo).`);
  process.exit(1);
}

const key = JSON.parse(readFileSync(keyPath, 'utf8'));
if (key.project_id !== projectId) {
  console.error(`✖ Key is for project "${key.project_id}" but .firebaserc targets "${projectId}".`);
  process.exit(1);
}

initializeApp({ credential: cert(key), projectId });
const db = getFirestore();

const wanted = process.argv.slice(2).filter(a => !a.startsWith('-'));
const targets = wanted.length ? wanted : ALL;

console.log(`Pushing content to Firestore (${projectId})…`);
for (const name of targets) {
  if (!ALL.includes(name)) { console.warn(`  ! unknown collection "${name}"`); continue; }
  const data = JSON.parse(readFileSync(join(CONTENT, `${name}.json`), 'utf8'));
  const items = Array.isArray(data) ? data : [data];
  const batch = db.batch();
  for (const { id, ...fields } of items) {
    if (!id) throw new Error(`${name}: every item needs an "id"`);
    batch.set(db.collection(name).doc(String(id)), fields, { merge: true });
  }
  await batch.commit();
  console.log(`  ✔ ${name}: ${items.length} document(s)`);
}
console.log('Done. Changes are live immediately (no redeploy needed).');
