/** True when the query is empty, or when any value contains it, ignoring case. */
export function matchesQuery(query: string, ...values: (string | null | undefined)[]): boolean {
  const needle = query.trim().toLowerCase();

  if (needle === '') {
    return true;
  }

  return values.some((value) => (value ?? '').toLowerCase().includes(needle));
}
