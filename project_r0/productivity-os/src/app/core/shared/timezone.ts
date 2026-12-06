// timezone.utils.ts

export function getUserTimezone(): string {
  return sessionStorage.getItem('userTimezone') ?? 'Asia/Kolkata';
}

export function setUserTimezone(tz: string): void {
  sessionStorage.setItem('userTimezone', tz);
}

export function formatDate(
  value: string | Date,
  options: Intl.DateTimeFormatOptions = {},
  locale = 'en-GB'
): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: getUserTimezone(),
    ...options,
  }).format(new Date(value));
}

export function formatDateKey(value: string | Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: getUserTimezone(),
    year:  'numeric',
    month: '2-digit',
    day:   '2-digit',
  }).formatToParts(new Date(value));

  const v = Object.fromEntries(
    parts
      .filter(p => p.type !== 'literal')
      .map(p => [p.type, p.value])
  );

  return `${v['year']}-${v['month']}-${v['day']}`;
}

export function dateKeyToDate(dateKey: string): Date {
  if (!dateKey) return new Date();
  return new Date(`${dateKey}T12:00:00Z`); // ✅ UTC noon
}

export function getTodayKey(): string {
  return formatDateKey(new Date());
}

export function getWeekRangeKeys(): { from: string; to: string } {
  const todayKey = getTodayKey();
  const today    = dateKeyToDate(todayKey);
  const dow      = today.getUTCDay();
  const offset   = (dow + 6) % 7;

  const monday = new Date(today);
  monday.setUTCDate(today.getUTCDate() - offset);

  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);

  return {
    from: formatDateKey(monday),
    to:   formatDateKey(sunday),
  };
}

export function getMonthRangeKeys(): { from: string; to: string } {
  const todayKey      = getTodayKey();
  const [year, month] = todayKey.split('-').map(Number);

  const first = new Date(Date.UTC(year, month - 1, 1, 12));
  const last  = new Date(Date.UTC(year, month,     0, 12));

  return {
    from: formatDateKey(first),
    to:   formatDateKey(last),
  };
}

export function getLast30RangeKeys(): { from: string; to: string } {
  const todayKey = getTodayKey();
  const today    = dateKeyToDate(todayKey);

  const from = new Date(today);
  from.setUTCDate(today.getUTCDate() - 29);

  return {
    from: formatDateKey(from),
    to:   formatDateKey(today),
  };
}