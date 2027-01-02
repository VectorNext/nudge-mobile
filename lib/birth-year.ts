export const MIN_AGE = 15;
export const MAX_AGE = 110;

/** Years a person aged 15 to 110 could have been born in, youngest first. */
export function birthYears(now = new Date().getFullYear()): number[] {
  const youngest = now - MIN_AGE;
  const oldest = now - MAX_AGE;
  const years: number[] = [];

  for (let year = youngest; year >= oldest; year -= 1) {
    years.push(year);
  }

  return years;
}

/** The oldest and youngest years a person aged 15 to 110 could have been born in. */
export function birthYearBounds(now = new Date().getFullYear()): {
  oldest: number;
  youngest: number;
} {
  return { oldest: now - MAX_AGE, youngest: now - MIN_AGE };
}

/** True when the year is one a person aged 15 to 110 could have been born in. */
export function isBirthYear(year: number, now = new Date().getFullYear()): boolean {
  return birthYears(now).includes(year);
}
