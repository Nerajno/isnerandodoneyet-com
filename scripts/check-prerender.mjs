#!/usr/bin/env node
// Verifies the static prerender output in dist/ against the acceptance criteria.
// No dependencies: node: built-ins only, and src/data/years.ts is read as text.
//
// Usage: node scripts/check-prerender.mjs [distDir=dist] [netlifyToml=netlify.toml]
// Paths are relative to the cwd (the repo root). Exit 0 when every check passes, 1 otherwise.
//
// Title normalization (AC4/AC5): the page shows an update's title as
// `link.text || text`, cut at the first "||" (see splitTitle in src/utils/goals.ts).
// This script takes that string, cuts it again at the first " - " or ":" and trims it,
// then looks for it in the #app text after tags are stripped, basic entities decoded
// and whitespace collapsed. The comparison is case-sensitive.
//
// AC30.x labels are issue #30's criteria (SEO basics): AC30.2 "Last updated" dates,
// AC30.3 one brand name, AC30.4 unique titles across every HTML file, AC30.5 crawl files,
// AC30.6 the 301 from /year/<current year> to /current in dist/_redirects.
// The expected "Last updated" date mirrors lastUpdated/lastUpdatedIso in src/utils/answers.ts.
//
// AC75.x labels are issue #75's criteria (privacy page): AC75.2 page copy, AC75.3 head
// tags and sitemap entry, AC75.4 a footer link to /privacy on every prerendered page.
//
// AC54.x labels are issue #54's criteria (Lighthouse fixes, incl. #41's headers):
// AC54.3 each page links its route CSS in <head> and every local href/src exists,
// AC54.5 dist/_headers carries the exact security and Cache-Control headers,
// AC54.6 no built CSS inlines a font as a data: URI (the CSP's font-src is 'self'),
// AC54.7 its script-src hashes equal sha256 of every inline executable script in
// every dist HTML file. AC54.7 recomputes them here, independently of scripts/headers.mjs.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import process from 'node:process';

const SITE = 'https://isnerandodoneyet.com';
const distDir = process.argv[2] || 'dist';
const tomlPath = process.argv[3] || 'netlify.toml';
const yearsPath = 'src/data/years.ts';
const currentYear = new Date().getFullYear();

const failures = new Map(); // AC -> string[]
const ACS = ['AC1', 'AC3', 'AC4', 'AC5', 'AC6', 'AC7', 'AC8', 'AC30.2', 'AC30.3', 'AC30.4', 'AC30.5', 'AC30.6', 'AC75.2', 'AC75.3', 'AC75.4', 'AC54.3', 'AC54.5', 'AC54.6', 'AC54.7'];
for (const ac of ACS) failures.set(ac, []);
const fail = (ac, msg) => failures.get(ac).push(msg);

// ── helpers ──────────────────────────────────────────────────────────────────
const decode = (s) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&amp;/g, '&');
const collapse = (s) => s.replace(/\s+/g, ' ').trim();
const textOf = (html) =>
  collapse(decode(html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]*>/g, ' ')));

function appInner(html) {
  const open = '<div id="app">';
  const start = html.indexOf(open);
  if (start < 0) return null;
  const from = start + open.length;
  const ends = [html.indexOf('<script type="module"', from), html.indexOf('</body>', from)].filter(
    (i) => i >= 0,
  );
  const end = ends.length ? Math.min(...ends) : html.length;
  return html
    .slice(from, end)
    .trim()
    .replace(/<\/div>\s*$/, '')
    .trim();
}

const headOf = (html) => {
  const i = html.indexOf('</head>');
  return i < 0 ? html : html.slice(0, i);
};
const count = (s, re) => (s.match(re) || []).length;
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'));
  return m ? (m[2] ?? m[3]) : null;
};
const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) || [];

function hasHref(html, url) {
  return html.includes(`href="${url}"`) || html.includes(`href="${url.replace(/&/g, '&amp;')}"`);
}

function shortTitle(raw) {
  const base = raw.split(/\s*\|\|\s*/)[0];
  const cut = base.split(/ - |:/)[0].trim();
  return collapse(cut || base);
}

// ── years.ts (text parse) ────────────────────────────────────────────────────
const STR = String.raw`'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|\x60((?:[^\x60\\]|\\.)*)\x60`;
const unescape = (s) => s.replace(/\\(.)/g, '$1');
const strAfter = (src, key) => {
  const m = src.match(new RegExp(`\\b${key}\\s*:\\s*(?:${STR})`));
  return m ? unescape(m[1] ?? m[2] ?? m[3]) : null;
};

// Mirrors parseUpdateDate / dateKey / fullDate in src/utils/goals.ts.
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
function parseDate(date, fallbackYear) {
  const m = date.match(/([A-Za-z]+)\s+(?:(\d{1,2})(?:\s*[-–]\s*\d{1,2})?,\s*)?(\d{4})/);
  const month = m ? MONTHS.indexOf(m[1]) : -1;
  if (m && month !== -1) return { year: Number(m[3]), month, day: m[2] ? Number(m[2]) : null };
  const y = date.match(/\b(\d{4})\b/);
  return { year: y ? Number(y[1]) : fallbackYear, month: null, day: null };
}
const dateKey = ({ year, month, day }) => (month === null ? year * 10000 : year * 10000 + (month + 1) * 100 + (day ?? 0));
const fullDate = ({ year, month, day }) =>
  month === null ? `${year}` : day ? `${MONTHS[month]} ${day}, ${year}` : `${MONTHS[month]} ${year}`;
const pad = (n) => String(n).padStart(2, '0');
const isoDate = ({ year, month, day }) =>
  month === null ? `${year}` : day ? `${year}-${pad(month + 1)}-${pad(day)}` : `${year}-${pad(month + 1)}`;

/** The newest logged item (latest key; on a tie, the later one in the file), as byDate picks it. */
function lastUpdatedOf(updates) {
  let best = null;
  for (const u of updates) if (u.parsed && (!best || dateKey(u.parsed) >= dateKey(best))) best = u.parsed;
  return best ? { label: fullDate(best), iso: isoDate(best) } : null;
}

function parseYears(src) {
  const clean = src.replace(/^\s*\/\/.*$/gm, '');
  const heads = [...clean.matchAll(/^ {2}\{\s*\n\s*year:\s*(\d{4})/gm)];
  return heads.map((h, i) => {
    const block = clean.slice(h.index, i + 1 < heads.length ? heads[i + 1].index : clean.length);
    const u = block.indexOf('updates:');
    const updates = [];
    if (u >= 0) {
      const items = block.slice(u).split(/^ {6}\{/m).slice(1);
      for (const item of items) {
        const linkM = item.match(/\blink\s*:\s*\{([\s\S]*?)\}/);
        const rest = linkM ? item.replace(linkM[0], '') : item;
        const text = strAfter(rest, 'text');
        const url = linkM ? strAfter(linkM[1], 'url') : null;
        const linkText = linkM ? strAfter(linkM[1], 'text') : null;
        const raw = linkText || text;
        const date = strAfter(rest, 'date');
        const ownYear = rest.match(/\byear\s*:\s*(\d{4})/);
        const parsed = date !== null ? parseDate(date, ownYear ? Number(ownYear[1]) : Number(h[1])) : null;
        if (raw || parsed) updates.push({ title: raw ? shortTitle(raw) : null, url, parsed });
      }
    }
    return { year: Number(h[1]), updates };
  });
}

// ── run ──────────────────────────────────────────────────────────────────────
if (!existsSync(distDir) || !statSync(distDir).isDirectory() || readdirSync(distDir).length === 0) {
  console.log(`FAIL [AC1] dist directory "${distDir}" is missing or empty; run npm run build first`);
  console.log('Summary: 1 failure (no dist to check)');
  process.exit(1);
}

let years = [];
try {
  years = parseYears(readFileSync(yearsPath, 'utf8'));
} catch (e) {
  fail('AC1', `cannot read ${yearsPath}: ${e.message}`);
}
if (!years.length) fail('AC1', `no tracked years parsed from ${yearsPath}`);
const pastYears = years.filter((y) => y.year !== currentYear);
const current = years.find((y) => y.year === currentYear);

const read = (rel) => {
  const p = join(distDir, rel);
  return existsSync(p) ? readFileSync(p, 'utf8') : null;
};

// Prerendered pages: route -> { file, h1 expectation }
const pages = [
  { route: '/', file: 'index.html', h1: 'Is Nerando done yet?' },
  { route: '/current', file: 'current/index.html', h1: `${currentYear}:` },
  { route: '/archives', file: 'archives/index.html', h1: 'Archives' },
  { route: '/history', file: 'history/index.html', h1: null },
  { route: '/privacy', file: 'privacy/index.html', h1: 'Privacy' },
  ...pastYears.map((y) => ({ route: `/year/${y.year}`, file: `year/${y.year}/index.html`, h1: `${y.year}:`, data: y })),
];

// AC1: files exist
for (const p of pages) if (!existsSync(join(distDir, p.file))) fail('AC1', `missing ${p.file} (${p.route})`);
if (!existsSync(join(distDir, 'spa.html'))) fail('AC1', 'missing spa.html');
if (existsSync(join(distDir, 'year', String(currentYear))))
  fail('AC1', `year/${currentYear}/ must not exist (current year lives at /current)`);

for (const p of pages) {
  p.html = read(p.file);
  p.app = p.html ? appInner(p.html) : null;
  p.text = p.app ? textOf(p.app) : '';
}
const present = pages.filter((p) => p.html);

// AC3: one non-empty h1 with the expected text
for (const p of present) {
  if (!p.app) {
    fail('AC3', `${p.file}: #app is empty or missing`);
    continue;
  }
  const n = count(p.app, /<h1[\s>]/gi);
  if (n !== 1) {
    fail('AC3', `${p.file}: expected exactly one <h1> in #app, found ${n}`);
    continue;
  }
  const m = p.app.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const h1 = m ? textOf(m[1]) : '';
  if (!h1) fail('AC3', `${p.file}: <h1> is empty`);
  else if (p.h1 && !h1.includes(p.h1)) fail('AC3', `${p.file}: <h1> "${h1}" does not contain "${p.h1}"`);
}

function checkItems(ac, p, updates) {
  for (const u of updates) {
    if (u.url && !hasHref(p.app, u.url)) fail(ac, `${p.file}: no <a href="${u.url}">`);
    if (u.title && !p.text.includes(u.title)) fail(ac, `${p.file}: title text "${u.title}" not found`);
  }
}

// AC4: current-year page
const cur = present.find((p) => p.route === '/current');
if (cur && cur.app) {
  if (!/has met \d+ of \d+ goals/.test(cur.text)) fail('AC4', `${cur.file}: no "has met N of M goals" sentence`);
  if (!/\d+\/\d+|of \d+/.test(cur.text)) fail('AC4', `${cur.file}: no "N/M" or "of N" count`);
  if (current) checkItems('AC4', cur, current.updates);
} else if (!cur) fail('AC4', 'current/index.html missing');

// AC5: past-year pages + archives links
for (const p of present.filter((x) => x.data)) {
  if (!p.app) continue;
  if (!/met \d+ of \d+ goals/.test(p.text)) fail('AC5', `${p.file}: no "met N of M goals" sentence`);
  if (!/\d+\/\d+|of \d+/.test(p.text)) fail('AC5', `${p.file}: no "N/M" or "of N" count`);
  checkItems('AC5', p, p.data.updates);
}
const arch = present.find((p) => p.route === '/archives');
if (arch) {
  for (const y of pastYears) if (!arch.html.includes(`href="/year/${y.year}"`)) fail('AC5', `archives: no href="/year/${y.year}"`);
  if (current && !arch.html.includes('href="/current"')) fail('AC5', 'archives: no href="/current" for the current year');
}

// AC6: per-page head
const titles = new Map();
for (const p of present) {
  const head = headOf(p.html);
  const f = p.file;
  const tc = count(head, /<title[\s>]/gi);
  if (tc !== 1) fail('AC6', `${f}: expected one <title>, found ${tc}`);
  const tm = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = tm ? collapse(decode(tm[1])) : '';
  if (title) {
    if (titles.has(title)) fail('AC6', `${f}: <title> "${title}" duplicates ${titles.get(title)}`);
    else titles.set(title, f);
  }
  const metas = tags(head, 'meta');
  const desc = metas.filter((t) => (attr(t, 'name') || '').toLowerCase() === 'description');
  if (desc.length !== 1) fail('AC6', `${f}: expected one meta description, found ${desc.length}`);
  const canon = tags(head, 'link').filter((t) => (attr(t, 'rel') || '').toLowerCase() === 'canonical');
  if (canon.length !== 1) fail('AC6', `${f}: expected one canonical link, found ${canon.length}`);
  else if (!(attr(canon[0], 'href') || '').startsWith(SITE))
    fail('AC6', `${f}: canonical href "${attr(canon[0], 'href')}" does not start with ${SITE}`);
  for (const prop of ['og:title', 'og:description']) {
    const n = metas.filter((t) => attr(t, 'property') === prop).length;
    if (n !== 1) fail('AC6', `${f}: expected one property="${prop}", found ${n}`);
  }
  const ogt = metas.find((t) => attr(t, 'property') === 'og:title');
  if (ogt && title && decode(attr(ogt, 'content') || '') !== title)
    fail('AC6', `${f}: og:title "${decode(attr(ogt, 'content') || '')}" != <title> "${title}"`);
  const ld = [...head.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(
    (m) => (attr(m[0], 'type') || '') === 'application/ld+json' && attr(m[0], 'id') === 'structured-data',
  );
  if (ld.length !== 1) fail('AC6', `${f}: expected one ld+json#structured-data script, found ${ld.length}`);
  else {
    try {
      JSON.parse(ld[0][2]);
    } catch (e) {
      fail('AC6', `${f}: structured-data JSON does not parse (${e.message})`);
    }
  }
}

// AC7: every HTML file in dist
const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : n.endsWith('.html') ? [p] : [];
  });
for (const file of walk(distDir)) {
  const html = readFileSync(file, 'utf8');
  const rel = relative(distDir, file);
  const ci = html.toLowerCase().indexOf('<meta charset');
  if (ci < 0 || ci >= 1024) fail('AC7', `${rel}: <meta charset at byte ${ci} (must be 0..1023)`);
  const si = html.indexOf('<script data-surface=');
  const hi = html.indexOf('</head>');
  if (si < 0 || hi < 0 || si > hi) fail('AC7', `${rel}: no <script data-surface= before </head>`);
}

// AC8: SPA shell + fallback redirect
const spa = read('spa.html');
const index = read('index.html');
if (spa) {
  if (!spa.includes('<div id="app"></div>')) fail('AC8', 'spa.html: does not contain an empty <div id="app"></div>');
  if (index) {
    const assets = (html) => ({
      js: tags(html, 'script')
        .filter((t) => attr(t, 'type') === 'module' && attr(t, 'src'))
        .map((t) => attr(t, 'src'))
        .sort(),
      css: tags(html, 'link')
        .filter((t) => (attr(t, 'rel') || '').toLowerCase() === 'stylesheet')
        .map((t) => attr(t, 'href'))
        .sort(),
    });
    const a = assets(spa);
    const b = assets(index);
    if (a.js.join() !== b.js.join()) fail('AC8', `spa.html module scripts [${a.js}] != index.html [${b.js}]`);
    // index.html also links its route CSS (#54, checked under AC54.3); spa.html must
    // carry the template's entry stylesheets, which every prerendered page shares.
    const missing = a.css.filter((h) => !b.css.includes(h));
    if (!a.css.length || missing.length) fail('AC8', `spa.html stylesheets [${a.css}] not all in index.html [${b.css}]`);
    const extra = b.css.filter((h) => !a.css.includes(h) && !/^\/assets\/[^/]+\.css$/.test(h));
    if (extra.length) fail('AC8', `index.html links non-asset stylesheets beyond spa.html: [${extra}]`);
  }
} else fail('AC8', 'spa.html missing');
if (existsSync(tomlPath)) {
  const toml = readFileSync(tomlPath, 'utf8');
  if (!/to\s*=\s*"\/spa\.html"/.test(toml)) fail('AC8', `${tomlPath}: no to = "/spa.html"`);
  if (!/status\s*=\s*200\b/.test(toml)) fail('AC8', `${tomlPath}: no status = 200`);
} else fail('AC8', `${tomlPath} missing`);

// AC30.6: the year in progress isn't prerendered at /year/<current>; Netlify must 301 it to /current
const redirects = read('_redirects');
if (!redirects) fail('AC30.6', '_redirects missing');
else if (!new RegExp(`^/year/${currentYear}\\s+/current\\s+301\\s*$`, 'm').test(redirects))
  fail('AC30.6', `_redirects: no "/year/${currentYear} /current 301" line`);
if (existsSync(join(distDir, 'year', String(currentYear), 'index.html')))
  fail('AC30.6', `year/${currentYear}/index.html exists: a static file would shadow the redirect`);

// AC30.2: "Last updated <time datetime=…>" on /current and every year page, from the data
for (const p of present.filter((x) => x.route === '/current' || x.data)) {
  if (!p.app) continue;
  const data = p.data || current;
  const want = data ? lastUpdatedOf(data.updates) : null;
  const m = p.app.match(/Last updated\s*<time\b([^>]*)>([\s\S]*?)<\/time>/);
  if (!want) {
    if (/Last updated/.test(p.text)) fail('AC30.2', `${p.file}: shows "Last updated" but no items are logged`);
    continue;
  }
  if (!m) {
    fail('AC30.2', `${p.file}: no "Last updated <time datetime=…>" (expected ${want.label})`);
    continue;
  }
  const dt = attr(`<time${m[1]}>`, 'datetime');
  const label = textOf(m[2]);
  if (dt !== want.iso) fail('AC30.2', `${p.file}: <time datetime="${dt}"> != expected "${want.iso}"`);
  if (label !== want.label) fail('AC30.2', `${p.file}: "Last updated" text "${label}" != expected "${want.label}"`);
}

// Every file under a directory (for whole-output text checks).
const walkAll = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walkAll(p) : [p];
  });
const TEXT_EXT = /\.(html|js|mjs|css|json|txt|xml|svg|webmanifest|map)$/i;

// AC30.3: one brand name. "Is Nerando Done Yet" (case-sensitive) is not used as a name anywhere.
const BAD_NAME = 'Is Nerando Done Yet';
const HOME_TITLE = "IsNerandoDoneYet: Nerando Johnson's public goals, with proof";
const nameScan = [
  ...walkAll(distDir).filter((f) => TEXT_EXT.test(f)),
  ...(existsSync('index.html') ? ['index.html'] : []),
  ...(existsSync('src') ? walkAll('src').filter((f) => /\.(ts|vue|js|css|html|json)$/.test(f)) : []),
];
for (const f of nameScan) if (readFileSync(f, 'utf8').includes(BAD_NAME)) fail('AC30.3', `${f}: contains "${BAD_NAME}"`);
const home = present.find((p) => p.route === '/');
if (home) {
  const tm = headOf(home.html).match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const t = tm ? collapse(decode(tm[1])) : '';
  if (t !== HOME_TITLE) fail('AC30.3', `index.html: home <title> "${t}" != "${HOME_TITLE}"`);
  const ld = headOf(home.html).match(/<script\b[^>]*id="structured-data"[^>]*>([\s\S]*?)<\/script>/i);
  let graph = [];
  try {
    const json = ld ? JSON.parse(ld[1]) : null;
    graph = json ? (Array.isArray(json['@graph']) ? json['@graph'] : [json]) : [];
  } catch {
    // unparseable JSON-LD is reported under AC6
  }
  const site = graph.find((n) => n && n['@type'] === 'WebSite');
  if (!site) fail('AC30.3', 'index.html: no WebSite node in structured data');
  else if (site.alternateName !== undefined) fail('AC30.3', `index.html: WebSite has alternateName ${JSON.stringify(site.alternateName)}`);
  if (home.app && !textOf(home.app).includes('Is Nerando done yet?')) fail('AC30.3', 'index.html: H1 question "Is Nerando done yet?" is gone');
}

// AC30.4: every prerendered HTML file has a unique <title>, a description and a canonical
const allTitles = new Map();
for (const file of walk(distDir)) {
  const rel = relative(distDir, file);
  if (rel === 'spa.html') continue; // the SPA fallback shell is not a page of its own
  const head = headOf(readFileSync(file, 'utf8'));
  const tm = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = tm ? collapse(decode(tm[1])) : '';
  if (!title) fail('AC30.4', `${rel}: no <title>`);
  else if (allTitles.has(title)) fail('AC30.4', `${rel}: <title> "${title}" duplicates ${allTitles.get(title)}`);
  else allTitles.set(title, rel);
  const desc = tags(head, 'meta').filter((t) => (attr(t, 'name') || '').toLowerCase() === 'description');
  if (desc.length !== 1 || !(attr(desc[0], 'content') || '').trim()) fail('AC30.4', `${rel}: no single non-empty meta description`);
  const canon = tags(head, 'link').filter((t) => (attr(t, 'rel') || '').toLowerCase() === 'canonical');
  if (canon.length !== 1 || !attr(canon[0], 'href')) fail('AC30.4', `${rel}: no single canonical link`);
}

// AC30.5: crawl files
const robots = read('robots.txt');
if (robots === null) fail('AC30.5', 'robots.txt missing');
else {
  if (!/^User-agent:\s*\*\s*$/m.test(robots)) fail('AC30.5', 'robots.txt: no "User-agent: *" line');
  if (!robots.split(/\r?\n/).some((l) => l.trim() === `Sitemap: ${SITE}/sitemap.xml`))
    fail('AC30.5', `robots.txt: no "Sitemap: ${SITE}/sitemap.xml" line`);
}
const sitemap = read('sitemap.xml');
if (sitemap === null) fail('AC30.5', 'sitemap.xml missing');
else {
  if (!/^<\?xml\b[^>]*\?>\s*<urlset\b[^>]*xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"[^>]*>[\s\S]*<\/urlset>\s*$/.test(sitemap))
    fail('AC30.5', 'sitemap.xml: not an <?xml?> + sitemaps.org <urlset>…</urlset> document');
  const locs = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1].trim());
  const urlCount = count(sitemap, /<url>/g);
  if (urlCount !== locs.length) fail('AC30.5', `sitemap.xml: ${urlCount} <url> but ${locs.length} <loc>`);
  for (const p of pages) {
    const url = `${SITE}${p.route}`;
    const n = locs.filter((l) => l === url).length;
    if (n !== 1) fail('AC30.5', `sitemap.xml: expected one <loc>${url}</loc>, found ${n}`);
  }
  if (locs.some((l) => l === `${SITE}/year/${currentYear}`))
    fail('AC30.5', `sitemap.xml: lists /year/${currentYear} (the current year lives at /current)`);
}
const llms = read('llms.txt');
if (llms === null || !llms.trim()) fail('AC30.5', 'llms.txt missing or empty');
else
  for (const path of ['/current', '/archives', '/history', '/privacy'])
    if (!llms.includes(`(${SITE}${path})`)) fail('AC30.5', `llms.txt: no link to ${SITE}${path}`);

// AC75.2–AC75.4: the privacy page (#75)
const PRIVACY_TITLE = 'Privacy · IsNerandoDoneYet';
const privacy = present.find((p) => p.route === '/privacy');
if (!privacy) fail('AC75.2', 'privacy/index.html missing');
else if (privacy.app) {
  const h1s = [...privacy.app.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => textOf(m[1]));
  if (h1s.length !== 1 || h1s[0] !== 'Privacy') fail('AC75.2', `privacy: expected one <h1> "Privacy", found ${JSON.stringify(h1s)}`);
  const want = [
    ['no analytics', /no analytics/i],
    ['no cookies', /no cookies/i],
    ['theme setting', /\btheme\b/],
    ['local storage', /local storage/i],
    ['prompt builder', /prompt builder/i],
    ['clipboard', /clipboard/i],
    ['Netlify', /Netlify/],
    ['external links', /other sites/i],
    ['GitHub', /GitHub/],
    ['Bluesky', /Bluesky/],
  ];
  for (const [label, re] of want) if (!re.test(privacy.text)) fail('AC75.2', `privacy: copy for "${label}" not found`);
  if (!/Last updated\s*<time\b[^>]*\bdatetime="2026-12-10"[^>]*>\s*December 10, 2026\s*<\/time>/.test(privacy.app))
    fail('AC75.2', 'privacy: no "Last updated <time datetime="2026-12-10">December 10, 2026</time>"');
  for (const url of ['https://www.netlify.com/privacy/', 'https://github.com/Nerajno/isnerandodoneyet-com/issues']) {
    const a = tags(privacy.app, 'a').find((t) => attr(t, 'href') === url);
    if (!a) fail('AC75.2', `privacy: no <a href="${url}">`);
    else if (attr(a, 'target') !== '_blank' || !/noopener/.test(attr(a, 'rel') || '') || !/noreferrer/.test(attr(a, 'rel') || ''))
      fail('AC75.2', `privacy: ${url} needs target="_blank" rel="noopener noreferrer"`);
  }
  if (/@[a-z0-9-]+\.[a-z]/i.test(privacy.text)) fail('AC75.2', 'privacy: contains an email address');
}
if (privacy && privacy.html) {
  const head = headOf(privacy.html);
  const tm = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const t = tm ? collapse(decode(tm[1])) : '';
  if (t !== PRIVACY_TITLE) fail('AC75.3', `privacy: <title> "${t}" != "${PRIVACY_TITLE}"`);
  const canon = tags(head, 'link').filter((x) => (attr(x, 'rel') || '').toLowerCase() === 'canonical');
  if (canon.length !== 1 || attr(canon[0], 'href') !== `${SITE}/privacy`)
    fail('AC75.3', `privacy: expected one canonical ${SITE}/privacy`);
  if (tags(head, 'meta').some((x) => (attr(x, 'name') || '').toLowerCase() === 'robots' && /noindex/i.test(attr(x, 'content') || '')))
    fail('AC75.3', 'privacy: marked noindex');
}
if (sitemap !== null && !sitemap.includes(`<loc>${SITE}/privacy</loc>`)) fail('AC75.3', 'sitemap.xml: no /privacy entry');
for (const p of present) {
  if (!p.app) continue;
  const footer = p.app.match(/<footer\b[\s\S]*?<\/footer>/i);
  if (!footer || !tags(footer[0], 'a').some((t) => attr(t, 'href') === '/privacy'))
    fail('AC75.4', `${p.file}: footer has no <a href="/privacy">`);
}

// AC54.3: route CSS in each prerendered page's <head>; every local href/src exists
const ROUTE_CSS = (route) =>
  route === '/'
    ? 'AboutPage'
    : route === '/archives'
      ? 'ArchivesPage'
      : route === '/current' || route.startsWith('/year/')
        ? 'YearBoard'
        : null;
const spaCss = spa
  ? tags(headOf(spa), 'link')
      .filter((t) => (attr(t, 'rel') || '').toLowerCase() === 'stylesheet')
      .map((t) => attr(t, 'href'))
  : [];
for (const p of present) {
  const head = headOf(p.html);
  const css = tags(head, 'link')
    .filter((t) => (attr(t, 'rel') || '').toLowerCase() === 'stylesheet')
    .map((t) => attr(t, 'href'));
  const name = ROUTE_CSS(p.route);
  if (name && !css.some((h) => new RegExp(`^/assets/${name}-[\\w-]+\\.css$`).test(h)))
    fail('AC54.3', `${p.file}: no <link rel="stylesheet" href="/assets/${name}-*.css"> in <head>`);
  const dupes = css.filter((h, i) => css.indexOf(h) !== i);
  if (dupes.length) fail('AC54.3', `${p.file}: stylesheet linked twice: ${dupes.join(', ')}`);
  // Route CSS comes after the entry CSS the template links.
  const lastEntry = Math.max(...spaCss.map((h) => css.indexOf(h)));
  const routeOnly = css.filter((h) => !spaCss.includes(h));
  if (routeOnly.some((h) => css.indexOf(h) < lastEntry)) fail('AC54.3', `${p.file}: route CSS linked before the entry CSS`);
}
for (const file of walk(distDir)) {
  const rel = relative(distDir, file);
  const html = readFileSync(file, 'utf8');
  const refs = [
    ...tags(html, 'link').map((t) => attr(t, 'href')),
    ...tags(html, 'script').map((t) => attr(t, 'src')),
  ].filter((u) => u && u.startsWith('/') && !u.startsWith('//'));
  for (const u of refs) {
    const path = join(distDir, decodeURIComponent(u.split(/[?#]/)[0]));
    if (!existsSync(path) || !statSync(path).isFile()) fail('AC54.3', `${rel}: links ${u}, which is not in ${distDir}`);
  }
}

// AC54.5: dist/_headers present with the exact headers
const headersTxt = read('_headers');
const rules = new Map(); // path -> Map(lowercased name -> value[])
if (headersTxt === null) fail('AC54.5', '_headers missing');
else {
  let cur = null;
  for (const line of headersTxt.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      if (rules.has(line.trim())) fail('AC54.5', `_headers: path ${line.trim()} listed twice`);
      cur = new Map();
      rules.set(line.trim(), cur);
      continue;
    }
    const m = line.trim().match(/^([^:]+):\s*(.*)$/);
    if (!cur || !m) {
      fail('AC54.5', `_headers: cannot parse line "${line}"`);
      continue;
    }
    const key = m[1].trim().toLowerCase();
    cur.set(key, [...(cur.get(key) || []), m[2].trim()]);
  }
  const want = (path, name, value) => {
    const got = rules.get(path)?.get(name.toLowerCase());
    if (!got) fail('AC54.5', `_headers: ${path} has no ${name}`);
    else if (got.length !== 1 || (value instanceof RegExp ? !value.test(got[0]) : got[0] !== value))
      fail('AC54.5', `_headers: ${path} ${name} is "${got.join(' | ')}", expected ${value}`);
  };
  const HASH = String.raw`'sha256-[A-Za-z0-9+/]{43}='`;
  want(
    '/*',
    'Content-Security-Policy',
    new RegExp(
      String.raw`^default-src 'self'; script-src 'self'(?: ${HASH})+; style-src 'self' 'unsafe-inline'; img-src 'self' data:; ` +
        String.raw`font-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'$`,
    ),
  );
  want('/*', 'X-Content-Type-Options', 'nosniff');
  want('/*', 'Referrer-Policy', 'strict-origin-when-cross-origin');
  want(
    '/*',
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), hid=(), magnetometer=(), gyroscope=(), accelerometer=(), midi=()',
  );
  want('/*', 'Cross-Origin-Opener-Policy', 'same-origin');
  want('/*', 'Strict-Transport-Security', 'max-age=31536000');
  if (/clipboard-write/i.test(rules.get('/*')?.get('permissions-policy')?.join() || ''))
    fail('AC54.5', '_headers: Permissions-Policy restricts clipboard-write');
  // Netlify merges same-named headers from overlapping rules: no caching on /*.
  if (rules.get('/*')?.has('cache-control')) fail('AC54.5', '_headers: /* sets Cache-Control');
  want('/assets/*', 'Cache-Control', 'public, max-age=31536000, immutable');
  const htmlPaths = ['/', '/index.html', '/spa.html', ...pages.flatMap((p) => (p.route === '/' ? [] : [p.route, `${p.route}/`]))];
  for (const path of htmlPaths) want(path, 'Cache-Control', 'public, max-age=0, must-revalidate');
}

// AC54.6: no data: fonts in built CSS (font-src 'self' would block them)
const assetsDir = join(distDir, 'assets');
if (existsSync(assetsDir))
  for (const f of readdirSync(assetsDir).filter((n) => n.endsWith('.css')))
    if (/url\(\s*["']?data:(?:font|application\/(?:x-)?font)/i.test(readFileSync(join(assetsDir, f), 'utf8')))
      fail('AC54.6', `assets/${f}: inlines a font as a data: URI`);

// AC54.7: script-src hashes == sha256 of every inline executable script, recomputed here
const scriptSrc = (rules.get('/*')?.get('content-security-policy') || [''])[0]
  .split(';')
  .map((d) => d.trim())
  .find((d) => d.startsWith('script-src '));
const cspHashes = new Set((scriptSrc || '').split(/\s+/).filter((t) => t.startsWith("'sha256-")));
if (!cspHashes.size) fail('AC54.7', '_headers: no sha256 sources in script-src');
const seen = new Set();
for (const file of walk(distDir)) {
  const rel = relative(distDir, file);
  const html = readFileSync(file, 'utf8');
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    const open = `<script${m[1]}>`;
    if (attr(open, 'src') !== null) continue;
    const type = (attr(open, 'type') || '').trim().toLowerCase();
    if (type === 'application/ld+json' || type === 'application/json') continue;
    if (!['', 'text/javascript', 'application/javascript', 'module'].includes(type)) {
      fail('AC54.7', `${rel}: inline <script type="${type}"> is not hashable`);
      continue;
    }
    const h = `'sha256-${createHash('sha256').update(m[2], 'utf8').digest('base64')}'`;
    seen.add(h);
    if (!cspHashes.has(h)) fail('AC54.7', `${rel}: inline script ${h} is not in script-src`);
  }
}
for (const h of cspHashes) if (!seen.has(h)) fail('AC54.7', `script-src ${h} matches no inline script in ${distDir}`);

// ── report ───────────────────────────────────────────────────────────────────
let total = 0;
for (const ac of ACS) {
  const list = failures.get(ac);
  total += list.length;
  if (list.length) for (const m of list) console.log(`FAIL [${ac}] ${m}`);
  else console.log(`ok [${ac}]`);
}
console.log(
  total
    ? `Summary: ${total} failure(s) across ${ACS.filter((a) => failures.get(a).length).join(', ')}`
    : `Summary: all checks passed (${present.length} prerendered pages, years ${years.map((y) => y.year).join(', ')})`,
);
process.exit(total ? 1 : 0);
