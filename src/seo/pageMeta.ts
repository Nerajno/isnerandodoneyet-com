// Title, description and canonical for every route (#30), from the data only.
// Pure: the router applies it in the browser, and the build reuses it for the
// sitemap and llms.txt (and prerendering later, #29).
import type { YearlyData } from '../types';
import { summarizeYear } from '../utils/goals';
import { PERSON, recordAnswer, yearAnswer } from '../utils/answers';

/** Canonical origin: the apex domain, https, no trailing slash. */
export const SITE_URL = 'https://isnerandodoneyet.com';
export const SITE_NAME = 'IsNerandoDoneYet';

export interface PageMeta {
  title: string;
  description: string;
  /** Path only ("/current"); null for pages that shouldn't be indexed. */
  canonical: string | null;
  noindex: boolean;
}

const brand = (title: string) => `${title} · ${SITE_NAME}`;

function standingTitle(data: YearlyData): string {
  const { met, goals } = summarizeYear(data.items, data.year);
  return `${data.year}: ${met} of ${goals} goals met`;
}

const notFound = (title: string, description: string): PageMeta => ({
  title: brand(title),
  description,
  canonical: null,
  noindex: true,
});

/**
 * @param path   the route path, without query or hash ("/year/2025")
 * @param years  the record (src/data/years.ts)
 * @param currentYear  the year in progress; /year/<currentYear> canonicalizes to /current
 */
export function pageMeta(path: string, years: YearlyData[], currentYear: number): PageMeta {
  const span = years.map((y) => y.year);
  const first = Math.min(...span);
  const last = Math.max(...span);
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path;

  if (clean === '/') {
    return {
      title: `${SITE_NAME}: ${PERSON}'s public goals, with proof`,
      description:
        `${PERSON}'s public accountability tracker: yearly goals for talks, articles and projects ` +
        `since ${first}, every item linked to proof.`,
      canonical: '/',
      noindex: false,
    };
  }

  if (clean === '/current') {
    const data = years.find((y) => y.year === currentYear);
    if (!data) {
      return { title: brand(`${currentYear}: nothing tracked yet`), description: `Nothing is tracked for ${currentYear} yet.`, canonical: '/current', noindex: false };
    }
    return { title: brand(standingTitle(data)), description: yearAnswer(data, true), canonical: '/current', noindex: false };
  }

  if (clean === '/archives') {
    return {
      title: brand(`Archives: ${years.length} years of public goals (${first}–${last})`),
      description: recordAnswer(years),
      canonical: '/archives',
      noindex: false,
    };
  }

  if (clean === '/history') {
    return {
      title: brand('History: how the tracker started and grew'),
      description:
        `How ${SITE_NAME} started in ${first} as a one-page prank by fimion and grew into ` +
        `${PERSON}'s public, proof-linked goal tracker.`,
      canonical: '/history',
      noindex: false,
    };
  }

  if (clean === '/privacy') {
    return {
      title: brand('Privacy'),
      description:
        `What ${SITE_NAME} stores and sends: no analytics, no cookies, no tracking. ` +
        'One theme setting stays in your browser.',
      canonical: '/privacy',
      noindex: false,
    };
  }

  const yearMatch = clean.match(/^\/year\/([^/]+)$/);
  if (yearMatch) {
    const year = Number(yearMatch[1]);
    const data = Number.isInteger(year) ? years.find((y) => y.year === year) : undefined;
    if (!data) {
      return notFound('Not in the record', `The record runs from ${first} to ${last}.`);
    }
    const current = year === currentYear;
    return {
      title: brand(standingTitle(data)),
      description: yearAnswer(data, current),
      // The year in progress lives at /current; this URL is a duplicate of it.
      canonical: current ? '/current' : `/year/${year}`,
      noindex: false,
    };
  }

  return notFound('Page not found', `That page isn't on the record. The record runs from ${first} to ${last}.`);
}

/** Every indexable path, for the sitemap: the fixed routes plus each past year. */
export function indexablePaths(years: YearlyData[], currentYear: number): string[] {
  const yearPaths = years
    .map((y) => y.year)
    .filter((y) => y !== currentYear)
    .sort((a, b) => b - a)
    .map((y) => `/year/${y}`);
  return ['/', '/current', '/archives', '/history', '/privacy', ...yearPaths];
}
