import { formatImpact, parseImpact } from './impact-parse';

describe('impact numbers', () => {
  it('splits value and label and keeps prefix/suffix', () => {
    const item = parseImpact('200K+ | order updates per month');
    expect(item?.prefix).toBe('');
    expect(item?.target).toBe(200);
    expect(item?.suffix).toBe('K+');
    expect(item?.label).toBe('order updates per month');
    expect(formatImpact(item!, 100)).toBe('100K+');
    expect(formatImpact(item!, 200)).toBe('200K+');
  });

  it('handles prefixes, decimals and thousands separators', () => {
    expect(formatImpact(parseImpact('$1.5M | saved')!, 1.5)).toBe('$1.5M');
    expect(formatImpact(parseImpact('10,000+ | TPS')!, 10000)).toBe('10,000+');
    expect(formatImpact(parseImpact('Top 1% | of engineers')!, 1)).toBe('Top 1%');
  });

  it('shows non-numeric values as written, and ignores lines without a label', () => {
    expect(formatImpact(parseImpact('Many | happy users')!, 0)).toBe('Many');
    expect(parseImpact('42')).toBeNull();
  });
});
