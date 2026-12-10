// The prerender's entry (#29): renders one route to HTML in Node, with its <head>.
import { createMemoryHistory } from 'vue-router';
import { renderToString, type SSRContext } from 'vue/server-renderer';
import { createApp } from './app';
import { initialYears } from './data/years';
import { indexablePaths, pageMeta } from './seo/pageMeta';
import { structuredData } from './seo/structuredData';
import { headHtml } from './seo/headHtml';

/** Every page worth an HTML file: the indexable paths, as in the sitemap. */
export function routesToPrerender(): string[] {
  return indexablePaths(initialYears, new Date().getFullYear());
}

/**
 * `modules` are the source ids (root-relative, e.g. src/views/ArchivesPage.vue)
 * that @vitejs/plugin-vue recorded while rendering: the keys of the client
 * build's ssr-manifest.json, which the prerender maps to the route's CSS/JS.
 */
export async function render(url: string): Promise<{ appHtml: string; headHtml: string; modules: string[] }> {
  const { app, router } = createApp({ ssr: true, history: createMemoryHistory() });
  await router.push(url);
  await router.isReady();
  const ctx: SSRContext = {};
  const appHtml = await renderToString(app, ctx);
  // The resolved path, so a redirect (/year/<current> to /current) gets its target's head.
  const path = router.currentRoute.value.path;
  const currentYear = new Date().getFullYear();
  return {
    appHtml,
    modules: [...((ctx.modules as Set<string> | undefined) ?? [])],
    headHtml: headHtml(pageMeta(path, initialYears, currentYear), structuredData(path, initialYears, currentYear)),
  };
}

export { injectHead } from './seo/headHtml';
