// Writes a PageMeta into <head>: title, description, canonical, robots and the
// social card text (#21), plus the page's JSON-LD (#31).
import { SITE_URL, type PageMeta } from './pageMeta';
import { serializeJsonLd } from './structuredData';

function upsert<K extends 'meta' | 'link'>(
  tag: K,
  key: string,
  value: string,
  attr: 'name' | 'property' | 'rel' = tag === 'meta' ? 'name' : 'rel',
): HTMLElementTagNameMap[K] {
  let el = document.head.querySelector<HTMLElementTagNameMap[K]>(`${tag}[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement(tag);
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute(tag === 'meta' ? 'content' : 'href', value);
  return el;
}

function remove(selector: string) {
  document.head.querySelector(selector)?.remove();
}

export function applyMeta(meta: PageMeta): void {
  document.title = meta.title;
  upsert('meta', 'description', meta.description);

  if (meta.canonical) upsert('link', 'canonical', SITE_URL + meta.canonical);
  else remove('link[rel="canonical"]');

  // Social card text, for anything that reads the live DOM. The image and the
  // rest of the card are site-wide and ship in index.html.
  upsert('meta', 'og:title', meta.title, 'property');
  upsert('meta', 'og:description', meta.description, 'property');
  upsert('meta', 'twitter:title', meta.title);
  upsert('meta', 'twitter:description', meta.description);
  if (meta.canonical) upsert('meta', 'og:url', SITE_URL + meta.canonical, 'property');
  else remove('meta[property="og:url"]');

  if (meta.noindex) upsert('meta', 'robots', 'noindex');
  else remove('meta[name="robots"]');
}

/** Replaces the JSON-LD block (index.html ships the site-wide one under the same id). */
export function applyStructuredData(data: Record<string, unknown>): void {
  let el = document.getElementById('structured-data');
  if (!el) {
    el = document.createElement('script');
    el.id = 'structured-data';
    el.setAttribute('type', 'application/ld+json');
    document.head.appendChild(el);
  }
  el.textContent = serializeJsonLd(data);
}
