// JSON-LD (#31): the record as schema.org data, built only from years.ts and
// pageMeta so it can't drift. One @graph per page. The Person is the same
// entity developingdvlpr.com defines (shared @id), so engines join the two sites.
import type { TimelineUpdate, YearlyData } from '../types';
import { byDate, parseUpdateDate, type ParsedDate } from '../utils/goals';
import { PERSON } from '../utils/answers';
import { SITE_NAME, SITE_URL, pageMeta } from './pageMeta';

type Node = Record<string, unknown>;

const PERSON_ID = 'https://developingdvlpr.com/#nerando-johnson';
const WEBSITE_ID = `${SITE_URL}/#website`;
const person = { '@id': PERSON_ID };

/** ISO 8601 at the precision the data has: "2026-03-06", "2026-03" or "2026". */
export function isoPartial({ year, month, day }: ParsedDate): string {
  if (month === null) return `${year}`;
  const mm = String(month + 1).padStart(2, '0');
  return day ? `${year}-${mm}-${String(day).padStart(2, '0')}` : `${year}-${mm}`;
}

function siteNodes(): Node[] {
  return [
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: PERSON,
      alternateName: 'Nerajno',
      url: 'https://developingdvlpr.com',
      sameAs: [
        'https://developingdvlpr.com',
        'https://github.com/Nerajno',
        'https://bsky.app/profile/nerajno.bsky.social',
        'https://twitter.com/nerajno',
        'https://www.linkedin.com/in/nerando-johnson/',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      name: SITE_NAME,
      alternateName: 'Is Nerando Done Yet?',
      url: `${SITE_URL}/`,
      inLanguage: 'en',
      author: person,
      publisher: person,
    },
  ];
}

/**
 * The item's own words, from its text (not the shorter link label):
 * "Published: Title" loses the prefix; a bare lead-in that ends in a
 * preposition ("Talk accepted to") gets the link label appended.
 */
function itemText(update: TimelineUpdate): string {
  const text = update.text.trim().replace(/^(Published|Featured):\s*/, '');
  const label = update.link?.text?.trim();
  return label && /\b(to|on|at|for|in|with)$/i.test(text) ? `${text} ${label}` : text;
}

/**
 * One logged item as schema.org. Articles are posts; projects are works
 * (source code when the link is a GitHub repo); talks in the "Title || Event"
 * form are events. Older talk lines ("Talk accepted to MagnoliaJS",
 * "Created a list of talks on Sessionize") aren't all a talk given, so they
 * stay a generic CreativeWork tagged with the category.
 */
function itemNode(update: TimelineUpdate): Node {
  const date = isoPartial(parseUpdateDate(update));
  const url = update.link?.url;
  const text = itemText(update);
  const [title, ...rest] = text.split(/\s*\|\|\s*/);
  const event = rest.length ? rest[rest.length - 1] : null;

  if (update.category === 'Talks' && event) {
    const talk = rest.length > 1 ? `${title}: ${rest.slice(0, -1).join(': ')}` : title;
    return {
      '@type': 'Event',
      name: `${talk} (${event})`,
      startDate: date,
      ...(url && { url }),
      performer: person,
      superEvent: { '@type': 'Event', name: event },
    };
  }

  switch (update.category) {
    case 'Articles':
      return { '@type': 'BlogPosting', headline: title, datePublished: date, ...(url && { url }), author: person };
    case 'Projects': {
      const [name, ...about] = title.split(/\s+-\s+/);
      const repo = url && /^https:\/\/github\.com\/[^/]+\/[^/]+/.test(url);
      return {
        '@type': repo ? 'SoftwareSourceCode' : 'CreativeWork',
        name,
        ...(about.length && { description: about.join(' - ') }),
        dateCreated: date,
        ...(url && { url }),
        ...(repo && { codeRepository: url }),
        creator: person,
      };
    }
    default: // Media, and older talk lines without an event
      return { '@type': 'CreativeWork', name: title, dateCreated: date, ...(url && { url }), creator: person, genre: update.category };
  }
}

function breadcrumbs(pageUrl: string, trail: { name: string; path: string }[]): Node {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumbs`,
    itemListElement: trail.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.path}`,
    })),
  };
}

/** Site-wide only (Person + WebSite): baked into index.html at build. */
export function siteGraph(): Node {
  return { '@context': 'https://schema.org', '@graph': siteNodes() };
}

/** JSON for a <script type="application/ld+json">: "<" escaped so no string can close the tag. */
export function serializeJsonLd(data: Node): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/**
 * The page's JSON-LD @graph. Pages that shouldn't be indexed (404, unknown
 * years) get only the site-wide Person and WebSite.
 */
export function structuredData(path: string, years: YearlyData[], currentYear: number): Node {
  const meta = pageMeta(path, years, currentYear);
  const graph: Node[] = siteNodes();
  if (meta.noindex || !meta.canonical) return siteGraph();

  const pageUrl = `${SITE_URL}${meta.canonical}`;
  const page: Node = {
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: meta.title,
    description: meta.description,
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    about: person,
  };
  graph.push(page);

  // /current and /year/:year: the year's standing and everything it shipped.
  const yearNum = meta.canonical === '/current' ? currentYear : Number(meta.canonical.match(/^\/year\/(\d+)$/)?.[1]);
  const data = Number.isInteger(yearNum) ? years.find((y) => y.year === yearNum) : undefined;
  if (data) {
    const items = byDate(data.updates);
    const newest = items[items.length - 1];
    if (newest) page.dateModified = isoPartial(parseUpdateDate(newest));
    const listId = `${pageUrl}#shipped`;
    page.mainEntity = { '@id': listId };
    graph.push({
      '@type': 'ItemList',
      '@id': listId,
      name: `What ${PERSON} shipped in ${data.year}`,
      numberOfItems: items.length,
      itemListOrder: 'https://schema.org/ItemListOrderAscending',
      itemListElement: items.map((u, i) => ({ '@type': 'ListItem', position: i + 1, item: itemNode(u) })),
    });
    page.breadcrumb = { '@id': `${pageUrl}#breadcrumbs` };
    graph.push(
      breadcrumbs(
        pageUrl,
        meta.canonical === '/current'
          ? [{ name: 'Home', path: '/' }, { name: `${data.year} (current year)`, path: '/current' }]
          : [{ name: 'Home', path: '/' }, { name: 'Archives', path: '/archives' }, { name: String(data.year), path: meta.canonical }],
      ),
    );
  }

  // /archives: a collection of every year page.
  if (meta.canonical === '/archives') {
    page['@type'] = 'CollectionPage';
    const sorted = [...years].sort((a, b) => b.year - a.year);
    page.mainEntity = {
      '@type': 'ItemList',
      numberOfItems: sorted.length,
      itemListElement: sorted.map((y, i) => {
        const p = y.year === currentYear ? '/current' : `/year/${y.year}`;
        return { '@type': 'ListItem', position: i + 1, url: `${SITE_URL}${p}`, name: pageMeta(p, years, currentYear).title };
      }),
    };
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}
