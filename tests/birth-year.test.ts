import { birthYears, yearTypingAllowed, yearsMatching } from '@/lib/birth-year';

const YEARS = birthYears(2026);

describe('the years a person can choose', () => {
  it('runs from age 15 to age 110, youngest first', () => {
    expect(YEARS[0]).toBe(2011);
    expect(YEARS.at(-1)).toBe(1916);
    expect(YEARS).toHaveLength(96);
  });
});

describe('typing a year of birth', () => {
  it('allows an empty field and a prefix that can still become an allowed year', () => {
    expect(yearTypingAllowed('', YEARS)).toBe(true);
    expect(yearTypingAllowed('1', YEARS)).toBe(true);
    expect(yearTypingAllowed('19', YEARS)).toBe(true);
    expect(yearTypingAllowed('1990', YEARS)).toBe(true);
    expect(yearTypingAllowed('2011', YEARS)).toBe(true);
  });

  it('refuses digits that cannot become a year in the range', () => {
    expect(yearTypingAllowed('18', YEARS)).toBe(false);
    expect(yearTypingAllowed('2012', YEARS)).toBe(false);
    expect(yearTypingAllowed('3', YEARS)).toBe(false);
    expect(yearTypingAllowed('1915', YEARS)).toBe(false);
  });
});

describe('filtering the year list', () => {
  it('shows every year when nothing is typed', () => {
    expect(yearsMatching('', YEARS)).toEqual(YEARS);
  });

  it('keeps the years that start with the typed digits', () => {
    expect(yearsMatching('199', YEARS)).toEqual([
      1999, 1998, 1997, 1996, 1995, 1994, 1993, 1992, 1991, 1990,
    ]);
    expect(yearsMatching('201', YEARS)).toEqual([2011, 2010]);
  });
});
