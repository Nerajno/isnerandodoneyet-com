// Plain, quotable sentences about the record, built only from the data so
// they can't drift from it. Used for page descriptions (search snippets),
// the answer line on the pages, and llms.txt (#30).
import type { YearlyData } from '../types';
import { byDate, fullDate, parseUpdateDate, recordFacts, summarizeYear, type ParsedDate } from './goals';

export const PERSON = 'Nerando Johnson';

/** The newest logged item's parsed date; null if nothing is logged. */
function newestDate(data: YearlyData): ParsedDate | null {
  const sorted = byDate(data.updates);
  const newest = sorted[sorted.length - 1];
  return newest ? parseUpdateDate(newest) : null;
}

/** The newest logged item's date, e.g. "December 2026"; null if nothing is logged. */
export function lastUpdated(data: YearlyData): string | null {
  const parsed = newestDate(data);
  return parsed ? fullDate(parsed) : null;
}

/**
 * The same date as lastUpdated, as an ISO value of matching precision for
 * <time datetime>: "2026-12-04", "2026-12" or "2026"; null if nothing is logged.
 */
export function lastUpdatedIso(data: YearlyData): string | null {
  const parsed = newestDate(data);
  if (!parsed) return null;
  const { year, month, day } = parsed;
  if (month === null) return `${year}`;
  const mm = String(month + 1).padStart(2, '0');
  return day ? `${year}-${mm}-${String(day).padStart(2, '0')}` : `${year}-${mm}`;
}

/** "talks 10 of 10, projects 4 of 10, articles 16 of 10": raw counts, never a blended %. */
export function goalCounts(data: YearlyData): string {
  return data.items.map((g) => `${g.title.toLowerCase()} ${g.completed} of ${g.total}`).join(', ');
}

/**
 * The year's standing as one self-contained sentence.
 * Current: "As of December 2026, Nerando Johnson has met 2 of 3 goals for 2026: talks 10 of 10, …"
 * Past:    "In 2025, Nerando Johnson met 1 of 3 goals: talks 12 of 10, …"
 */
export function yearAnswer(data: YearlyData, current: boolean): string {
  const { met, goals } = summarizeYear(data.items, data.year);
  if (goals === 0) return `Nothing is tracked for ${data.year} yet.`;
  const counts = goalCounts(data);
  if (current) {
    const asOf = lastUpdated(data);
    const lead = asOf ? `As of ${asOf}, ${PERSON}` : PERSON;
    return `${lead} has met ${met} of ${goals} goals for ${data.year}: ${counts}.`;
  }
  return `In ${data.year}, ${PERSON} met ${met} of ${goals} goals: ${counts}.`;
}

/** The whole record in one sentence, for Archives. */
export function recordAnswer(years: YearlyData[]): string {
  const facts = recordFacts(years);
  const span = years.map((y) => y.year);
  const first = Math.min(...span);
  const last = Math.max(...span);
  return (
    `From ${first} to ${last}, ${PERSON} tracked ${facts.years} years of public goals: ` +
    `${facts.shipped} items shipped and ${facts.met} of ${facts.goals} yearly goals met, each item linked to proof.`
  );
}
