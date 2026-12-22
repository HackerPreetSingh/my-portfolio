export interface ImpactItem {
  /** Text before the number, e.g. "$" or "~". */
  prefix: string;
  /** The number to count up to (NaN when the value isn't numeric, e.g. "Top 1%"). */
  target: number;
  /** Decimals to show while counting. */
  decimals: number;
  /** Text after the number, e.g. "K+", "%", "x". */
  suffix: string;
  /** The value exactly as written. */
  raw: string;
  label: string;
}

/** "200K+ | order updates per month" → { prefix: '', target: 200, suffix: 'K+', label: '…' } */
export function parseImpact(line: string): ImpactItem | null {
  const [rawValue, ...rest] = line.split('|');
  const raw = (rawValue ?? '').trim();
  const label = rest.join('|').trim();
  if (!raw || !label) return null;
  const m = /^([^\d]*?)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(raw);
  if (!m) return { prefix: '', target: NaN, decimals: 0, suffix: '', raw, label };
  const num = m[2].replace(/,/g, '');
  return {
    prefix: m[1],
    target: Number(num),
    decimals: num.includes('.') ? num.split('.')[1].length : 0,
    suffix: m[3],
    raw,
    label,
  };
}

export function formatImpact(item: ImpactItem, value: number): string {
  if (Number.isNaN(item.target)) return item.raw;
  const n = item.decimals ? value.toFixed(item.decimals) : Math.round(value).toLocaleString('en-US');
  return `${item.prefix}${n}${item.suffix}`;
}
