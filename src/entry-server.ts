// The prerender's entry (#29): renders one route to HTML in Node, with its <head>.
import { createMemoryHistory } from 'vue-router';
import { renderToString } from 'vue/server-renderer';
import { createApp } from './app';
import { initialYears } from './data/years';
import { indexablePaths, pageMeta } from './seo/pageMeta';
import { structuredData } from './seo/structuredData';
import { headHtml } from './seo/headHtml';

/** Every page worth an HTML file: the indexable paths, as in the sitemap. */
export function routesToPrerender(): string[] {
  return indexablePaths(initialYears, new Date().getFullYear());
}

export async function render(url: string): Promise<{ appHtml: string; headHtml: string }> {
  const { app, router } = createApp({ ssr: true, history: createMemoryHistory() });
  await router.push(url);
  await router.isReady();
  const appHtml = await renderToString(app);
  // The resolved path, so a redirect (/year/<current> to /current) gets its target's head.
  const path = router.currentRoute.value.path;
  const currentYear = new Date().getFullYear();
  return {
    appHtml,
    headHtml: headHtml(pageMeta(path, initialYears, currentYear), structuredData(path, initialYears, currentYear)),
  };
}

export { injectHead } from './seo/headHtml';
