// Writes a PageMeta into <head>: title, description, canonical and robots,
// plus the page's JSON-LD (#31).
import { SITE_URL, type PageMeta } from './pageMeta';
import { serializeJsonLd } from './structuredData';

function upsert<K extends 'meta' | 'link'>(tag: K, key: string, value: string): HTMLElementTagNameMap[K] {
  const [attr, name] = tag === 'meta' ? ['name', key] : ['rel', key];
  let el = document.head.querySelector<HTMLElementTagNameMap[K]>(`${tag}[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement(tag);
    el.setAttribute(attr, name);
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
