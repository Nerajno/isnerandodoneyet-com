// sitemap.xml and llms.txt, generated at build from the data (#30), so they
// can't go stale. Emitted by the crawl-files plugin in vite.config.ts.
import type { YearlyData } from '../types';
import { dateKey, parseUpdateDate, type ParsedDate } from '../utils/goals';
import { recordAnswer, yearAnswer } from '../utils/answers';
import { SITE_NAME, SITE_URL, indexablePaths, pageMeta } from './pageMeta';

/** "2026-11-12"; a month-only date becomes the 1st, a year-only date Jan 1. */
function isoDate({ year, month, day }: ParsedDate): string {
  const mm = String((month ?? 0) + 1).padStart(2, '0');
  const dd = String(day ?? 1).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function newestIn(data: YearlyData[]): string | null {
  const dates = data.flatMap((y) => y.updates.map(parseUpdateDate));
  if (!dates.length) return null;
  return isoDate(dates.reduce((a, b) => (dateKey(b) > dateKey(a) ? b : a)));
}

function lastmodFor(path: string, years: YearlyData[], currentYear: number): string | null {
  const yearMatch = path.match(/^\/year\/(\d+)$/);
  if (yearMatch) return newestIn(years.filter((y) => y.year === Number(yearMatch[1])));
  if (path === '/current') return newestIn(years.filter((y) => y.year === currentYear));
  if (path === '/' || path === '/archives') return newestIn(years);
  return null; // /history, /privacy: no data-driven date
}

export function sitemapXml(years: YearlyData[], currentYear: number): string {
  const urls = indexablePaths(years, currentYear).map((path) => {
    const lastmod = lastmodFor(path, years, currentYear);
    return `  <url>\n    <loc>${SITE_URL}${path}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

/** llms.txt (llmstxt.org): what the site is, its rules, the standing, and every page. */
export function llmsTxt(years: YearlyData[], currentYear: number): string {
  const home = pageMeta('/', years, currentYear);
  const current = years.find((y) => y.year === currentYear);
  const past = years.filter((y) => y.year !== currentYear).sort((a, b) => b.year - a.year);
  const link = (label: string, path: string, note: string) => `- [${label}](${SITE_URL}${path}): ${note}`;

  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> ${home.description}`,
    '',
    ...(current ? [yearAnswer(current, true), ''] : []),
    recordAnswer(years),
    '',
    'Every item counts only with a public link to the talk, article or project. Each goal is reported as raw counts ("16 of 10"), never a blended percentage, and missed goals stay on the record.',
    '',
    '## Rules',
    '',
    '- Build in public. Progress shared is progress protected. It\'s not supposed to be perfect.',
    '- Measure what matters. Track output, not effort. Consistent shipping compounds into competency.',
    '- Ship. Reflect. Sharpen. Each year ends with a review, not a resolution.',
    '',
    '## Pages',
    '',
    ...(current ? [link(`${currentYear} (current year)`, '/current', pageMeta('/current', years, currentYear).title)] : []),
    link('Archives', '/archives', 'every tracked year, with goals met and items shipped'),
    link('History', '/history', 'how the tracker started and grew'),
    link('About', '/', 'what this is, and how to build your own tracker'),
    link('Privacy', '/privacy', 'no analytics, no cookies, no tracking; what the site stores and sends'),
    '',
    '## Years',
    '',
    ...past.map((y) => link(String(y.year), `/year/${y.year}`, yearAnswer(y, false))),
    '',
    '## Optional',
    '',
    '- [developingdvlpr.com](https://developingdvlpr.com/): Nerando Johnson\'s portfolio, talks and writing',
    '- [Source code](https://github.com/Nerajno/isnerandodoneyet-com): this site',
    '',
  ];
  return lines.join('\n');
}
