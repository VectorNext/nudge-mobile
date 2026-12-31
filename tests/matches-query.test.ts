import { matchesQuery } from '@/lib/matches-query';

describe('matchesQuery', () => {
  it('keeps every row when the query is empty or only spaces', () => {
    expect(matchesQuery('', 'Youth')).toBe(true);
    expect(matchesQuery('   ', 'Youth')).toBe(true);
  });

  it('matches a value without regard to case', () => {
    expect(matchesQuery('  YOUTH ', 'Catholic Youth Parramatta')).toBe(true);
  });

  it('matches any of the given values', () => {
    expect(matchesQuery('mass', 'Bishop’s messages', 'Special Masses')).toBe(true);
  });

  it('ignores a missing value', () => {
    expect(matchesQuery('parish', null, undefined, 'Cathedral')).toBe(false);
    expect(matchesQuery('parish', null, 'Parish news')).toBe(true);
  });

  it('rejects a query that no value contains', () => {
    expect(matchesQuery('cricket', 'Youth', 'Mass times')).toBe(false);
  });
});
