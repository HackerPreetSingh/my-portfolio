#!/usr/bin/env node
/**
 * Portfolio admin: a local web UI to add / edit / delete / reorder portfolio content.
 * Every change is written to BOTH places the website reads from:
 *   • Firestore (live immediately)  • src/content/*.json (bundled copy, used for prerendering)
 * Also: contact-form inbox, image uploads into src/assets/images, push/pull sync.
 *
 * Runs only on 127.0.0.1 and every API call needs the one-time token printed at start-up.
 * Usage: npm run admin
 */
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import {
  ASSETS_DIR, COLLECTIONS, KEY_HELP, PROJECT_ID, SINGLE_DOC, deleteRemoteItem, fingerprint, hasKey, newVersion,
  openFirestore, readLocal, readLocalVersion, readRemote, readRemoteVersion, replaceRemoteCollection, saveRemoteItem,
  sortItems, writeLocal, writeLocalVersion, writeRemoteVersion
} from '../lib/content-store.mjs';
import { SCHEMA, schemaForClient } from './schema.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.ADMIN_PORT) || 4321;
const TOKEN = randomBytes(18).toString('base64url');
const IMAGE_TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif' };

// ---------- helpers ----------

const send = (res, status, body, type = 'application/json') => {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
};

async function readBody(req, limit = 8 * 1024 * 1024) {
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > limit) throw new Error('Request too large'); chunks.push(c); }
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
}

const slug = s => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

function assertCollection(name) {
  if (!COLLECTIONS.includes(name)) throw new Error(`Unknown collection "${name}"`);
}

/** Cleans an item according to the schema: trims strings, drops empty optional values, coerces types. */
function clean(name, item) {
  const out = { ...item };
  for (const f of SCHEMA[name].fields) {
    let v = out[f.key];
    if (f.type === 'number') v = v === '' || v == null ? undefined : Number(v);
    else if (f.type === 'bool') v = Boolean(v);
    else if (f.type === 'list' || f.type === 'tags') v = (Array.isArray(v) ? v : []).map(s => String(s).trim()).filter(Boolean);
    else if (f.type === 'json') {
      if (typeof v === 'string') {
        if (!v.trim()) v = undefined;
        else { try { v = JSON.parse(v); } catch (e) { throw new Error(`"${f.label || f.key}" is not valid JSON: ${e.message}`); } }
      }
    }
    else if (f.type === 'socials') v = (Array.isArray(v) ? v : []).filter(s => s && s.url).map(s => ({ platform: s.platform, label: s.label || s.platform, url: s.url.trim() }));
    else if (typeof v === 'string') v = v.trim();
    if (f.required && (v === undefined || v === '' || (Array.isArray(v) && !v.length))) throw new Error(`"${f.label || f.key}" is required`);
    if (f.key === 'endDate' && !v) v = null;
    out[f.key] = v;
  }
  if (!SINGLE_DOC[name]) {
    out.displayOrder = Number(out.displayOrder) || 0;
    if (out.visible === undefined) out.visible = true;
  }
  for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k];
  return out;
}

/** Both copies + version bump, so the site and the tools agree on what is newest. */
async function commit(name, items, changed) {
  const db = await openFirestore();
  const version = newVersion();
  await changed(db);
  writeLocal(name, items);
  await writeRemoteVersion(db, version);
  writeLocalVersion(version);
  return { items: SINGLE_DOC[name] ? items : sortItems(items), version };
}

async function syncStatus() {
  const db = await openFirestore();
  const [remoteVersion, perCollection] = await Promise.all([
    readRemoteVersion(db),
    Promise.all(COLLECTIONS.map(async n => [n, fingerprint(await readRemote(db, n)) === fingerprint(readLocal(n))])),
  ]);
  const differs = perCollection.filter(([, same]) => !same).map(([n]) => n);
  const localVersion = readLocalVersion();
  return { inSync: differs.length === 0, differs, localVersion, remoteVersion, localNewer: localVersion > remoteVersion };
}

// ---------- API ----------

const routes = {
  'GET /api/state': async () => {
    if (!hasKey()) return { needsKey: true, help: KEY_HELP, projectId: PROJECT_ID };
    const collections = Object.fromEntries(COLLECTIONS.map(n => [n, SINGLE_DOC[n] ? readLocal(n) : sortItems(readLocal(n))]));
    return { projectId: PROJECT_ID, schema: schemaForClient(), collections, sync: await syncStatus() };
  },

  'POST /api/save': async ({ collection, item, originalId }) => {
    assertCollection(collection);
    const items = readLocal(collection);
    let data = clean(collection, item);
    if (SINGLE_DOC[collection]) data.id = SINGLE_DOC[collection];
    else {
      data.id = slug(data.id) || slug(data[SCHEMA[collection].idFrom]) || randomBytes(4).toString('hex');
      if (!originalId && items.some(i => i.id === data.id)) data.id = `${data.id}-${randomBytes(2).toString('hex')}`;
      if (!originalId && !item.displayOrder) data.displayOrder = Math.max(0, ...items.map(i => i.displayOrder ?? 0)) + 1;
    }
    const renamed = originalId && originalId !== data.id;
    if (renamed && items.some(i => i.id === data.id)) throw new Error(`An item with id "${data.id}" already exists`);
    const next = items.filter(i => i.id !== (originalId ?? data.id) && i.id !== data.id).concat(data);
    return commit(collection, next, async db => {
      await saveRemoteItem(db, collection, data);
      if (renamed) await deleteRemoteItem(db, collection, originalId);
    });
  },

  'POST /api/delete': async ({ collection, id }) => {
    assertCollection(collection);
    if (SINGLE_DOC[collection]) throw new Error('The profile cannot be deleted');
    return commit(collection, readLocal(collection).filter(i => i.id !== id), db => deleteRemoteItem(db, collection, id));
  },

  'POST /api/reorder': async ({ collection, ids }) => {
    assertCollection(collection);
    const pos = new Map(ids.map((id, i) => [id, i + 1]));
    const items = readLocal(collection).map(i => pos.has(i.id) ? { ...i, displayOrder: pos.get(i.id) } : i);
    return commit(collection, items, async db => {
      const batch = db.batch();
      for (const i of items) { const { id, ...f } = i; batch.set(db.collection(collection).doc(id), f); }
      await batch.commit();
    });
  },

  'POST /api/push': async () => {
    const db = await openFirestore();
    const report = {};
    for (const n of COLLECTIONS) report[n] = await replaceRemoteCollection(db, n, readLocal(n));
    const version = newVersion();
    await writeRemoteVersion(db, version); writeLocalVersion(version);
    return { report, sync: await syncStatus() };
  },

  'POST /api/pull': async () => {
    const db = await openFirestore();
    for (const n of COLLECTIONS) {
      const remote = await readRemote(db, n);
      if (remote.length) writeLocal(n, remote);
    }
    const v = await readRemoteVersion(db);
    if (v) writeLocalVersion(v);
    return { sync: await syncStatus() };
  },

  'GET /api/messages': async () => {
    const db = await openFirestore();
    const snap = await db.collection('messages').get();
    return snap.docs.map(d => {
      const m = d.data();
      return { id: d.id, name: m.name, email: m.email, message: m.message, page: m.page ?? '', sentAt: m.sentAt?.toDate?.().toISOString?.() ?? '' };
    }).sort((a, b) => b.sentAt.localeCompare(a.sentAt));
  },

  'POST /api/messages/delete': async ({ id }) => {
    const db = await openFirestore();
    await db.collection('messages').doc(String(id)).delete();
    return { ok: true };
  },

  'POST /api/upload': async ({ folder, filename, data }) => {
    const ext = extname(String(filename)).toLowerCase();
    if (!IMAGE_TYPES[ext]) throw new Error('Only jpg, png, webp, gif or svg images');
    const safeFolder = slug(folder) === slug('educationInstitutions') ? 'educationInstitutions' : slug(folder) || 'uploads';
    const name = `${slug(filename.slice(0, -ext.length)) || 'image'}${ext}`;
    const dir = join(ASSETS_DIR, 'images', safeFolder);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, name), Buffer.from(String(data).replace(/^data:[^,]+,/, ''), 'base64'));
    return { path: `assets/images/${safeFolder}/${name}` };
  },
};

// ---------- server ----------

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (url.pathname === '/' || url.pathname === '/index.html') {
      return send(res, 200, readFileSync(join(HERE, 'index.html'), 'utf8'), 'text/html; charset=utf-8');
    }
    if (url.pathname.startsWith('/assets/')) { // image previews
      const path = normalize(join(ASSETS_DIR, decodeURIComponent(url.pathname.slice('/assets/'.length))));
      if (!path.startsWith(ASSETS_DIR + sep) || !existsSync(path)) return send(res, 404, { error: 'Not found' });
      return send(res, 200, readFileSync(path), IMAGE_TYPES[extname(path).toLowerCase()] ?? 'application/octet-stream');
    }
    const handler = routes[`${req.method} ${url.pathname}`];
    if (!handler) return send(res, 404, { error: 'Not found' });
    if (req.headers['x-admin-token'] !== TOKEN) return send(res, 401, { error: 'Invalid admin token. Restart with npm run admin and use the printed link.' });
    const body = req.method === 'POST' ? await readBody(req) : {};
    send(res, 200, await handler(body));
  } catch (err) {
    send(res, err.code === 'NO_KEY' ? 412 : 400, { error: err.message });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  const link = `http://127.0.0.1:${PORT}/#token=${TOKEN}`;
  console.log(`\n  Portfolio admin running (project: ${PROJECT_ID})\n  → ${link}\n\n  Press Ctrl+C to stop.\n`);
  if (!hasKey()) console.log(`  ! ${KEY_HELP.split('\n').join('\n    ')}\n`);
  if (!process.env.NO_OPEN) execFile(process.platform === 'darwin' ? 'open' : 'xdg-open', [link], () => {});
});
