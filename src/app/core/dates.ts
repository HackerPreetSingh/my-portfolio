const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2021-10" → { y: 2021, m: 9 } (month is 0-based). */
function parse(ym: string): { y: number; m: number } | null {
  const match = /^(\d{4})-(\d{1,2})/.exec(ym ?? '');
  return match ? { y: +match[1], m: +match[2] - 1 } : null;
}

const now = () => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; };

/** "2021-10" → "Oct 2021"; empty → "Present". */
export function formatMonth(ym?: string | null): string {
  const p = ym ? parse(ym) : null;
  return p ? `${MONTHS[p.m]} ${p.y}` : 'Present';
}

/** Whole months between two "YYYY-MM" values, inclusive of the start month. */
export function monthsBetween(start: string, end?: string | null): number {
  const a = parse(start);
  const b = (end && parse(end)) || now();
  if (!a) return 0;
  return Math.max(1, (b.y - a.y) * 12 + (b.m - a.m) + 1);
}

/** 63 → "5 yrs 3 mos", 2 → "2 mos". */
export function formatDuration(months: number): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const part = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
  return [y ? part(y, 'yr') : '', m ? part(m, 'mo') : ''].filter(Boolean).join(' ') || '1 mo';
}
