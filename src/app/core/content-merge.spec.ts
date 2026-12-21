import { assetUrl, mergeCollection, mergeDocument, ordered } from './content-merge';

describe('content-merge', () => {
  const snapshot = [
    { id: '1', name: 'Java', category: 'Languages', displayOrder: 1 },
    { id: '2', name: 'Kafka', category: 'Data', displayOrder: 2 },
  ];

  it('uses the snapshot when Firestore is empty or unreachable', () => {
    expect(mergeCollection(snapshot, [])).toBe(snapshot);
    expect(mergeCollection(snapshot, null)).toBe(snapshot);
  });

  it('lets Firestore decide which items exist, keeping snapshot-only fields', () => {
    const merged = mergeCollection(snapshot, [{ id: '1', name: 'Java 21', displayOrder: 1 } as any]);
    expect(merged.length).toBe(1);
    expect(merged[0]).toEqual({ id: '1', name: 'Java 21', category: 'Languages', displayOrder: 1 });
  });

  it('adds items that only exist in Firestore', () => {
    const merged = mergeCollection(snapshot, [...snapshot, { id: '3', name: 'Redis', displayOrder: 3 } as any]);
    expect(merged.map(s => s.id)).toEqual(['1', '2', '3']);
  });

  it('layers a live document over the snapshot', () => {
    expect(mergeDocument({ a: 1, b: 2 }, { b: 3 })).toEqual({ a: 1, b: 3 });
    expect(mergeDocument({ a: 1 }, null)).toEqual({ a: 1 });
  });

  it('sorts by displayOrder and drops hidden items', () => {
    const items = [
      { id: 'b', displayOrder: 2 },
      { id: 'x', displayOrder: 0, visible: false },
      { id: 'a', displayOrder: 1 },
    ];
    expect(ordered(items).map(i => i.id)).toEqual(['a', 'b']);
  });

  it('normalises legacy relative asset paths', () => {
    expect(assetUrl('../../../assets/images/self/own.jpg')).toBe('assets/images/self/own.jpg');
    expect(assetUrl('/assets/x.png')).toBe('assets/x.png');
    expect(assetUrl('https://example.com/x.png')).toBe('https://example.com/x.png');
    expect(assetUrl(undefined)).toBe('');
  });
});
