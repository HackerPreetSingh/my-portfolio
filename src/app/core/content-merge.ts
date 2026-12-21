/**
 * One merge rule, shared in spirit with scripts/content-pull.mjs:
 *  - Firestore collection empty or unreachable → use the bundled snapshot.
 *  - Otherwise Firestore decides WHICH items exist; each item is layered over the
 *    snapshot item with the same id, so fields not yet in Firestore (e.g. a new
 *    `category`) still come from the snapshot.
 */
export function mergeCollection<T extends { id: string }>(snapshot: T[], live: T[] | null | undefined): T[] {
  if (!live || live.length === 0) return snapshot;
  const byId = new Map(snapshot.map(item => [item.id, item]));
  return live.map(item => ({ ...(byId.get(item.id) ?? {}), ...item }) as T);
}

export function mergeDocument<T extends object>(snapshot: T, live: Partial<T> | null | undefined): T {
  return live ? { ...snapshot, ...live } : snapshot;
}

/** Visible items, sorted by displayOrder. */
export function ordered<T extends { displayOrder: number; visible?: boolean }>(items: T[]): T[] {
  return items
    .filter(i => i.visible !== false)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

/** Normalises legacy relative paths ("../../../assets/x.jpg") to "assets/x.jpg". */
export function assetUrl(path: string | undefined | null): string {
  if (!path) return '';
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;
  return path.replace(/^(\.\.\/|\.\/|\/)+/, '');
}
