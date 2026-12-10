// The prerendered <head> (#29): the same tags applyMeta writes in the browser,
// as HTML. Pure, so the build can run it in Node. applyMeta upserts by the same
// selectors, so hydration updates these tags rather than adding a second set.
import { SITE_URL, type PageMeta } from './pageMeta';
import { socialTags } from './socialMeta';
import { serializeJsonLd } from './structuredData';

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const meta = (attr: 'name' | 'property', key: string, content: string) =>
  `<meta ${attr}="${escapeHtml(key)}" content="${escapeHtml(content)}">`;

/**
 * <title>, meta description, canonical, robots noindex (if any), the social card
 * tags plus og:url (if canonical), and the page's JSON-LD under id="structured-data".
 */
export function headHtml(page: PageMeta, data: Record<string, unknown>): string {
  const tags = [
    `<title>${escapeHtml(page.title)}</title>`,
    meta('name', 'description', page.description),
  ];
  if (page.canonical) tags.push(`<link rel="canonical" href="${escapeHtml(SITE_URL + page.canonical)}">`);
  if (page.noindex) tags.push(meta('name', 'robots', 'noindex'));
  for (const { attr, key, content } of socialTags(page)) tags.push(meta(attr, key, content));
  if (page.canonical) tags.push(meta('property', 'og:url', SITE_URL + page.canonical));
  // serializeJsonLd escapes "<", so the JSON can't close the script tag.
  tags.push(`<script type="application/ld+json" id="structured-data">${serializeJsonLd(data)}</script>`);
  return tags.map((tag) => `    ${tag}`).join('\n');
}

/** Matches an attribute anywhere in a tag, quoted either way or unquoted. */
const attr = (name: string, value: string) =>
  String.raw`[^>]*?\s${name}\s*=\s*(?:"${value}"|'${value}'|${value}(?=[\s>/]))`;

/** Tags the page's head replaces, wherever their attributes sit. */
const REPLACED = [
  /<title\b[^>]*>[\s\S]*?<\/title\s*>/gi,
  new RegExp(String.raw`<meta\b${attr('name', 'description')}[^>]*>`, 'gi'),
  new RegExp(String.raw`<link\b${attr('rel', 'canonical')}[^>]*>`, 'gi'),
  new RegExp(String.raw`<meta\b${attr('name', 'robots')}[^>]*>`, 'gi'),
  new RegExp(String.raw`<meta\b${attr('property', String.raw`og:[^"'\s>]*`)}[^>]*>`, 'gi'),
  new RegExp(String.raw`<meta\b${attr('name', String.raw`twitter:[^"'\s>]*`)}[^>]*>`, 'gi'),
  new RegExp(String.raw`<script\b${attr('id', 'structured-data')}[^>]*>[\s\S]*?<\/script\s*>`, 'gi'),
];

/**
 * Strips the template's site-wide title, description, canonical, robots, social
 * and JSON-LD tags from <head>, then puts `head` just before </head>.
 */
export function injectHead(template: string, head: string): string {
  const close = template.search(/<\/head\s*>/i);
  if (close === -1) throw new Error('injectHead: no </head> in the template');
  let before = template.slice(0, close);
  const after = template.slice(close);
  // Each tag goes with its own line's indent and newline, so no blank lines are left.
  for (const pattern of REPLACED) {
    before = before.replace(new RegExp(String.raw`(?:\n[ \t]*)?` + pattern.source, pattern.flags), '');
  }
  before = before.replace(/\s*$/, '\n');
  return `${before}${head}\n${after}`;
}
