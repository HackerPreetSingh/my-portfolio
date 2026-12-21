import { formatDuration, formatMonth, monthsBetween } from './dates';

describe('dates', () => {
  it('formats YYYY-MM as "Mon YYYY" and empty as Present', () => {
    expect(formatMonth('2021-10')).toBe('Oct 2021');
    expect(formatMonth(null)).toBe('Present');
    expect(formatMonth('')).toBe('Present');
  });

  it('counts months inclusive of the start month', () => {
    expect(monthsBetween('2021-06', '2021-09')).toBe(4);
    expect(monthsBetween('2019-06', '2019-07')).toBe(2);
    expect(monthsBetween('2020-01', '2020-01')).toBe(1);
  });

  it('counts up to today for current roles', () => {
    const d = new Date();
    const thisMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    expect(monthsBetween(thisMonth)).toBe(1);
  });

  it('formats durations', () => {
    expect(formatDuration(1)).toBe('1 mo');
    expect(formatDuration(4)).toBe('4 mos');
    expect(formatDuration(12)).toBe('1 yr');
    expect(formatDuration(63)).toBe('5 yrs 3 mos');
  });
});
