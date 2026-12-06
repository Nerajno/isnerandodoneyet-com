import type { ProgressItem, TimelineUpdate } from '../types';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export interface ParsedDate {
  year: number;
  month: number | null; // 0-11; null when the source only names a year
  day: number | null; // null when the source only names a month (or a year)
}

/**
 * Parse the data file's free-form dates: "March 2026", "March 6, 2026",
 * a range such as "September 11-17, 2022" (keeps the first day), or a bare "2022".
 */
export function parseUpdateDate(update: TimelineUpdate): ParsedDate {
  const match = update.date.match(/([A-Za-z]+)\s+(?:(\d{1,2})(?:\s*[-–]\s*\d{1,2})?,\s*)?(\d{4})/);
  const month = match ? MONTHS.indexOf(match[1]) : -1;
  if (match && month !== -1) {
    return { year: Number(match[3]), month, day: match[2] ? Number(match[2]) : null };
  }
  const year = update.date.match(/\b(\d{4})\b/);
  return { year: year ? Number(year[1]) : update.year, month: null, day: null };
}

/**
 * Sort key, ascending in time. Undated parts sort earliest: a month-only date
 * sorts before that month's dated items (so a dated item holds "latest"), and a
 * year-only date sorts before the year's first month.
 */
export function dateKey({ year, month, day }: ParsedDate): number {
  if (month === null) return year * 10000;
  return year * 10000 + (month + 1) * 100 + (day ?? 0);
}

export function monthLabel({ year, month }: ParsedDate): string {
  return month === null ? `${year} · month not recorded` : `${MONTHS[month].slice(0, 3)} ${year}`;
}

/** "Oct 29", "Oct", or "" when only the year is known. */
export function shortDate(parsed: ParsedDate): string {
  if (parsed.month === null) return '';
  const mon = MONTHS[parsed.month].slice(0, 3);
  return parsed.day ? `${mon} ${parsed.day}` : mon;
}

/** "Oct 29, 2026", "Oct 2026", or "2026". */
export function longDate(parsed: ParsedDate): string {
  const short = shortDate(parsed);
  if (!short) return `${parsed.year}`;
  return parsed.day ? `${short}, ${parsed.year}` : `${short} ${parsed.year}`;
}

/** "October 29, 2026", "October 2026", or "2026": full month, for sentences. */
export function fullDate({ year, month, day }: ParsedDate): string {
  if (month === null) return `${year}`;
  return day ? `${MONTHS[month]} ${day}, ${year}` : `${MONTHS[month]} ${year}`;
}

/** A goal's items oldest first, so slot numbers follow the order they shipped. */
export function byDate(items: TimelineUpdate[]): TimelineUpdate[] {
  return items
    .map((item, index) => ({ item, index, key: dateKey(parseUpdateDate(item)) }))
    .sort((a, b) => a.key - b.key || a.index - b.index)
    .map(({ item }) => item);
}

export function sourceHost(update: TimelineUpdate): string | null {
  if (!update.link?.url) return null;
  try {
    return new URL(update.link.url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

/**
 * Talk entries are written "Talk name || Event 2026". Split them so the name
 * reads as the title and the event joins the meta line.
 */
export function splitTitle(update: TimelineUpdate): { title: string; event: string | null } {
  const raw = update.link?.text || update.text;
  const [title, ...rest] = raw.split(/\s*\|\|\s*/);
  return { title, event: rest.length ? rest.join(' · ') : null };
}

export type GoalState = 'met' | 'behind' | 'past';

export interface GoalStanding {
  state: GoalState;
  /** Short status text, e.g. "Goal met", "8 to go", "+6 past goal". */
  label: string;
}

export function goalStanding(item: ProgressItem): GoalStanding {
  if (item.completed > item.total) {
    return { state: 'past', label: `+${item.completed - item.total} past goal` };
  }
  if (item.completed === item.total) {
    return { state: 'met', label: 'Goal met' };
  }
  return { state: 'behind', label: `${item.total - item.completed} to go` };
}

// ── Year-over-year record (Archives) ─────────────────────────────

export interface YearSummary {
  year: number;
  shipped: number;
  met: number;
  goals: number;
}

export function summarizeYear(items: ProgressItem[], year: number): YearSummary {
  return {
    year,
    shipped: items.reduce((sum, g) => sum + g.completed, 0),
    met: items.filter((g) => goalStanding(g).state !== 'behind').length,
    goals: items.length,
  };
}

export interface RecordFacts {
  years: number;
  shipped: number;
  goals: number;
  met: number;
  best: YearSummary;
  lowest: YearSummary;
  /** Category -> years the goal was met, for categories met at least once. */
  metIn: { category: string; years: number[] }[];
  /** Categories never met, with their best showing. */
  neverMet: { category: string; best: number; total: number }[];
}

/** Facts computed from the data, so the record's summary can't drift from it. */
export function recordFacts(years: { year: number; items: ProgressItem[] }[]): RecordFacts {
  const summaries = years.map((y) => summarizeYear(y.items, y.year));
  const byCategory = new Map<string, { metYears: number[]; best: number; total: number }>();
  for (const { year, items } of years) {
    for (const g of items) {
      const entry = byCategory.get(g.title) ?? { metYears: [], best: 0, total: g.total };
      if (goalStanding(g).state !== 'behind') entry.metYears.push(year);
      if (g.completed > entry.best) {
        entry.best = g.completed;
        entry.total = g.total;
      }
      byCategory.set(g.title, entry);
    }
  }
  const categories = [...byCategory.entries()];
  return {
    years: summaries.length,
    shipped: summaries.reduce((sum, s) => sum + s.shipped, 0),
    goals: summaries.reduce((sum, s) => sum + s.goals, 0),
    met: summaries.reduce((sum, s) => sum + s.met, 0),
    best: summaries.reduce((a, b) => (b.shipped > a.shipped ? b : a)),
    lowest: summaries.reduce((a, b) => (b.shipped < a.shipped ? b : a)),
    metIn: categories
      .filter(([, e]) => e.metYears.length > 0)
      .map(([category, e]) => ({ category, years: [...e.metYears].sort((a, b) => a - b) })),
    neverMet: categories
      .filter(([, e]) => e.metYears.length === 0)
      .map(([category, e]) => ({ category, best: e.best, total: e.total })),
  };
}

/** "2022", "2022 and 2026", "2019, 2022 and 2026". */
export function listYears(years: number[]): string {
  if (years.length <= 1) return years.join('');
  return `${years.slice(0, -1).join(', ')} and ${years[years.length - 1]}`;
}

/**
 * Whole days left in `year` after today (Dec 31 → 0). Uses calendar dates in
 * UTC so daylight-saving shifts and leap years never skew the count.
 * Returns null when `year` isn't the current year.
 */
export function daysLeftInYear(year: number, now: Date = new Date()): number | null {
  if (now.getFullYear() !== year) return null;
  const today = Date.UTC(year, now.getMonth(), now.getDate());
  const lastDay = Date.UTC(year, 11, 31);
  return Math.round((lastDay - today) / 86_400_000);
}

/** "29 days left", "1 day left", "last day". */
export function daysLeftLabel(days: number): string {
  if (days <= 0) return 'last day';
  return `${days} ${days === 1 ? 'day' : 'days'} left`;
}
