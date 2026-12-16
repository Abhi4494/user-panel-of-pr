// Canonical user-facing date format across every service: "08 Sep 2026"
// (two-digit day, three-letter month, four-digit year). Keep this the single
// source of truth so the format can't drift per service.
export function formatDate(value: string | number | Date | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
