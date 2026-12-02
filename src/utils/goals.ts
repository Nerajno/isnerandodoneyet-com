import type { ProgressItem, TimelineUpdate } from '../types';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export interface ParsedDate {
  year: number;
  month: number; // 0-11
  day: number | null; // null when the source only names a month
}

/** Parse the data file's free-form dates: "March 2026" or "March 6, 2026". */
export function parseUpdateDate(update: TimelineUpdate): ParsedDate {
  const match = update.date.match(/([A-Za-z]+)\s+(?:(\d{1,2}),\s*)?(\d{4})/);
  const month = match ? MONTHS.indexOf(match[1]) : -1;
  return {
    year: match ? Number(match[3]) : update.year,
    month: month === -1 ? 0 : month,
    day: match?.[2] ? Number(match[2]) : null,
  };
}

/** Sort key: month-only dates sort after dated items in the same month. */
export function dateKey({ year, month, day }: ParsedDate): number {
  return year * 10000 + month * 100 + (day ?? 99);
}

export function monthLabel({ year, month }: ParsedDate): string {
  return `${MONTHS[month].slice(0, 3)} ${year}`;
}

export function shortDate(parsed: ParsedDate): string {
  const mon = MONTHS[parsed.month].slice(0, 3);
  return parsed.day ? `${mon} ${parsed.day}` : mon;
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
