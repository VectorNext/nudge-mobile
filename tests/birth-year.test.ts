import { birthYearBounds, birthYears, isBirthYear } from '@/lib/birth-year';

const YEARS = birthYears(2026);

describe('the years a person can enter', () => {
  it('runs from age 15 to age 110, youngest first', () => {
    expect(YEARS[0]).toBe(2011);
    expect(YEARS.at(-1)).toBe(1916);
    expect(YEARS).toHaveLength(96);
  });

  it('names the oldest and youngest years in that range', () => {
    expect(birthYearBounds(2026)).toEqual({ oldest: 1916, youngest: 2011 });
  });

  it('accepts a year in the range and refuses one outside it', () => {
    expect(isBirthYear(1990, 2026)).toBe(true);
    expect(isBirthYear(2011, 2026)).toBe(true);
    expect(isBirthYear(1916, 2026)).toBe(true);
    expect(isBirthYear(2012, 2026)).toBe(false);
    expect(isBirthYear(1915, 2026)).toBe(false);
  });
});
