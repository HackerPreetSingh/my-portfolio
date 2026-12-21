#!/usr/bin/env node
/**
 * src/content/*.json → Firestore. Makes Firestore match the local files exactly
 * (documents that are not in the JSON are deleted) and stamps a new content version.
 * Needs the service-account key (see scripts/lib/content-store.mjs → KEY_HELP).
 *
 * Usage: node scripts/content-push.mjs [--yes]
 */
import {
  COLLECTIONS, PROJECT_ID, newVersion, openFirestore, readLocal, replaceRemoteCollection,
  writeLocalVersion, writeRemoteVersion
} from './lib/content-store.mjs';

let db;
try { db = await openFirestore(); } catch (e) { console.error(`✖ ${e.message}`); process.exit(1); }

console.log(`Pushing src/content → Firestore (${PROJECT_ID})…`);
for (const name of COLLECTIONS) {
  const { written, deleted } = await replaceRemoteCollection(db, name, readLocal(name));
  console.log(`  ✔ ${name}: ${written} written${deleted ? `, ${deleted} removed` : ''}`);
}
const version = newVersion();
await writeRemoteVersion(db, version);
writeLocalVersion(version);
console.log(`Done. Content version ${version}. Live immediately; deploy to refresh what search engines see.`);
