/**
 * Shared helpers for the content tools (admin UI, push script).
 * Local copy:  src/content/<collection>.json  (+ meta.json → { version })
 * Firestore:   <collection>/<id>              (+ meta/content → { version })
 *
 * `version` (ISO timestamp) tells the site and the tools which side is newer:
 * the website only layers Firestore data over the bundled copy when Firestore's
 * version is the same or newer.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const CONTENT_DIR = join(ROOT, 'src', 'content');
export const ASSETS_DIR = join(ROOT, 'src', 'assets');
export const PROJECT_ID = JSON.parse(readFileSync(join(ROOT, '.firebaserc'), 'utf8')).projects.default;

/** Collections managed as portfolio content. `profile` is a single document (`profile/main`). */
export const COLLECTIONS = ['profile', 'experience', 'projects', 'skills', 'education', 'awards', 'certifications', 'testimonials'];
export const SINGLE_DOC = { profile: 'main' };

export const KEY_PATH = process.env.GOOGLE_APPLICATION_CREDENTIALS
  || join(homedir(), '.config', 'portfolio', 'service-account.json');

export const KEY_HELP = `A Firebase service-account key is needed to write to Firestore (free, one-time setup):
  1. Open https://console.firebase.google.com/project/${PROJECT_ID}/settings/serviceaccounts/adminsdk
  2. Click "Generate new private key" → "Generate key" (a .json file downloads)
  3. Move it to ${KEY_PATH}
     e.g.  mkdir -p ~/.config/portfolio && mv ~/Downloads/${PROJECT_ID}-*.json ${KEY_PATH}
  Keep this file private and never put it inside the repo.`;

// ---------- local files ----------

const file = name => join(CONTENT_DIR, `${name}.json`);

/** Items of a collection as an array (`profile` → one item with id "main"). */
export function readLocal(name) {
  const data = JSON.parse(readFileSync(file(name), 'utf8'));
  return Array.isArray(data) ? data : [{ id: SINGLE_DOC[name] ?? 'main', ...data }];
}

export function writeLocal(name, items) {
  const sorted = SINGLE_DOC[name] ? items : sortItems(items);
  const data = SINGLE_DOC[name] ? { ...sorted[0], id: SINGLE_DOC[name] } : sorted;
  writeFileSync(file(name), JSON.stringify(data, null, 2) + '\n');
}

export function readLocalVersion() {
  try { return JSON.parse(readFileSync(file('meta'), 'utf8')).version ?? ''; } catch { return ''; }
}

export function writeLocalVersion(version) {
  writeFileSync(file('meta'), JSON.stringify({ version }, null, 2) + '\n');
}

export const newVersion = () => new Date().toISOString();

export function sortItems(items) {
  return [...items].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0) || String(a.id).localeCompare(String(b.id)));
}

/** Stable string for comparing two copies of a collection. */
export function fingerprint(items) {
  const canon = v => Array.isArray(v) ? v.map(canon)
    : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])]))
    : v;
  return JSON.stringify([...items].sort((a, b) => String(a.id).localeCompare(String(b.id))).map(canon));
}

// ---------- Firestore (Admin SDK) ----------

let dbPromise = null;

/** FIRESTORE_EMULATOR_HOST (local testing) needs no key. */
export function hasKey() { return Boolean(process.env.FIRESTORE_EMULATOR_HOST) || existsSync(KEY_PATH); }

/** Opens Firestore with the service-account key, or throws with setup instructions. */
export function openFirestore() {
  return dbPromise ??= (async () => {
    const { initializeApp, cert } = await import('firebase-admin/app');
    const { getFirestore } = await import('firebase-admin/firestore');
    if (process.env.FIRESTORE_EMULATOR_HOST) return getFirestore(initializeApp({ projectId: PROJECT_ID }, 'portfolio-tools'));
    if (!hasKey()) throw Object.assign(new Error(KEY_HELP), { code: 'NO_KEY' });
    const key = JSON.parse(readFileSync(KEY_PATH, 'utf8'));
    if (key.project_id !== PROJECT_ID) {
      throw new Error(`The key at ${KEY_PATH} is for project "${key.project_id}", but this site uses "${PROJECT_ID}".`);
    }
    return getFirestore(initializeApp({ credential: cert(key), projectId: PROJECT_ID }, 'portfolio-tools'));
  })().catch(err => { dbPromise = null; throw err; });
}

const plain = v => {
  if (v && typeof v.toDate === 'function') return v.toDate().toISOString();
  if (Array.isArray(v)) return v.map(plain);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x)]));
  return v;
};

export async function readRemote(db, name) {
  const snap = await db.collection(name).get();
  return snap.docs.map(d => ({ id: d.id, ...plain(d.data()) }));
}

export async function readRemoteVersion(db) {
  const doc = await db.doc('meta/content').get();
  return doc.exists ? doc.get('version') ?? '' : '';
}

export async function writeRemoteVersion(db, version) {
  await db.doc('meta/content').set({ version });
}

/** Writes one item (full replace). */
export async function saveRemoteItem(db, name, item) {
  const { id, ...fields } = item;
  await db.collection(name).doc(String(id)).set(fields);
}

export async function deleteRemoteItem(db, name, id) {
  await db.collection(name).doc(String(id)).delete();
}

/** Makes a Firestore collection exactly match `items` (deletes documents not in the list). */
export async function replaceRemoteCollection(db, name, items) {
  const existing = await db.collection(name).listDocuments();
  const keep = new Set(items.map(i => String(i.id)));
  let batch = db.batch(), ops = 0;
  const flush = async () => { if (ops) { await batch.commit(); batch = db.batch(); ops = 0; } };
  for (const ref of existing) if (!keep.has(ref.id)) { batch.delete(ref); if (++ops >= 400) await flush(); }
  for (const { id, ...fields } of items) { batch.set(db.collection(name).doc(String(id)), fields); if (++ops >= 400) await flush(); }
  await flush();
  return { written: items.length, deleted: existing.filter(r => !keep.has(r.id)).length };
}
