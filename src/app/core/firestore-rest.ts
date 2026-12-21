/**
 * Minimal Firestore REST client (read public collections, create documents).
 * Replaces the ~300 kB Firebase JS SDK: the portfolio only needs plain reads and one create.
 * Access is governed by firestore.rules, exactly as with the SDK.
 */
import { environment } from '../../environments/environment';

const { projectId, apiKey } = environment.firebase;
export const FIRESTORE_BASE =
  `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

type FsValue = Record<string, any>;
interface FsDocument { name: string; fields?: Record<string, FsValue>; }

function withKey(url: string): string {
  return apiKey ? `${url}${url.includes('?') ? '&' : '?'}key=${apiKey}` : url;
}

export function decodeValue(v: FsValue): unknown {
  if ('stringValue' in v) return v['stringValue'];
  if ('integerValue' in v) return Number(v['integerValue']);
  if ('doubleValue' in v) return Number(v['doubleValue']);
  if ('booleanValue' in v) return v['booleanValue'];
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v['timestampValue'];
  if ('referenceValue' in v) return v['referenceValue'];
  if ('geoPointValue' in v) return v['geoPointValue'];
  if ('arrayValue' in v) return (v['arrayValue'].values ?? []).map(decodeValue);
  if ('mapValue' in v) return decodeFields(v['mapValue'].fields ?? {});
  return null;
}

export function decodeFields(fields: Record<string, FsValue>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) out[k] = decodeValue(v);
  return out;
}

export function encodeValue(v: unknown): FsValue {
  if (v === null || v === undefined) return { nullValue: null };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(encodeValue) } };
  switch (typeof v) {
    case 'string': return { stringValue: v };
    case 'boolean': return { booleanValue: v };
    case 'number': return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
    case 'object': return { mapValue: { fields: encodeFields(v as Record<string, unknown>) } };
    default: return { stringValue: String(v) };
  }
}

export function encodeFields(obj: Record<string, unknown>): Record<string, FsValue> {
  const out: Record<string, FsValue> = {};
  for (const [k, v] of Object.entries(obj)) if (v !== undefined) out[k] = encodeValue(v);
  return out;
}

const docId = (d: FsDocument) => d.name.substring(d.name.lastIndexOf('/') + 1);

/** Lists every document in a collection as `{ id, ...fields }`. */
export async function listCollection<T>(collection: string, signal?: AbortSignal): Promise<T[]> {
  const items: T[] = [];
  let pageToken = '';
  do {
    const url = `${FIRESTORE_BASE}/${collection}?pageSize=300${pageToken ? `&pageToken=${pageToken}` : ''}`;
    const res = await fetch(withKey(url), { signal });
    if (!res.ok) throw new Error(`Firestore ${collection}: HTTP ${res.status}`);
    const body: { documents?: FsDocument[]; nextPageToken?: string } = await res.json();
    for (const d of body.documents ?? []) items.push({ id: docId(d), ...decodeFields(d.fields ?? {}) } as T);
    pageToken = body.nextPageToken ?? '';
  } while (pageToken);
  return items;
}

/** Reads one document, or `null` if it does not exist. */
export async function getDocument<T>(collection: string, id: string, signal?: AbortSignal): Promise<T | null> {
  const res = await fetch(withKey(`${FIRESTORE_BASE}/${collection}/${id}`), { signal });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Firestore ${collection}/${id}: HTTP ${res.status}`);
  const d: FsDocument = await res.json();
  return { id: docId(d), ...decodeFields(d.fields ?? {}) } as T;
}

/** Creates a document with an auto-generated id. */
export async function createDocument(collection: string, data: Record<string, unknown>): Promise<void> {
  const res = await fetch(withKey(`${FIRESTORE_BASE}/${collection}`), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: encodeFields(data) })
  });
  if (!res.ok) throw new Error(`Firestore create ${collection}: HTTP ${res.status}`);
}
