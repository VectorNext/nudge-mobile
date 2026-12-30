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

/** True when the typed digits are empty, or some allowed year still starts with them. */
export function yearTypingAllowed(typed: string, years: number[]): boolean {
  return typed === '' || years.some((year) => String(year).startsWith(typed));
}

/** Years whose digits start with what was typed. An empty field shows every year. */
export function yearsMatching(typed: string, years: number[]): number[] {
  return typed === '' ? years : years.filter((year) => String(year).startsWith(typed));
}
