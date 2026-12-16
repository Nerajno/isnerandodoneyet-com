import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { initialYears } from './src/data/years'
import { llmsTxt, sitemapXml } from './src/seo/crawlFiles'
import { serializeJsonLd, siteGraph } from './src/seo/structuredData'
import { pageMeta } from './src/seo/pageMeta'
import { socialTags } from './src/seo/socialMeta'

// Design surface from @nerajno/dialects: portfolio | learn | teach | build
const DIALECT_SURFACE = 'build'

// Inline the dialect's theme-init script so the theme class, data-theme and
// data-surface are set before first paint (no flash). It reads data-surface
// from its own <script> tag, so it must stay inline.
// It goes right after the viewport meta, not at the top of <head>: browsers
// only look for <meta charset> in the first 1024 bytes, and the ~1 KB script
// pushed it past that (#50). Still ahead of the stylesheet and the app.
function dialectThemeInit(): Plugin {
  const require = createRequire(import.meta.url)
  const source = readFileSync(require.resolve('@nerajno/dialects/theme-init.js'), 'utf8')
  const viewportMeta = /<meta\s+name="viewport"[^>]*>/
  return {
    name: 'dialect-theme-init',
    transformIndexHtml(html) {
      if (!viewportMeta.test(html)) {
        throw new Error('dialect-theme-init: no <meta name="viewport"> in index.html to place the theme script after')
      }
      // A replacer function, so "$" in the script source is never read as a pattern.
      return html.replace(
        viewportMeta,
        (meta) => `${meta}\n    <script data-surface="${DIALECT_SURFACE}">\n${source}</script>`,
      )
    },
  }
}

// sitemap.xml and llms.txt, generated from src/data/years.ts at build (and
// served the same way in dev), so they always match the record (#30).
// robots.txt is static, in public/.
// _redirects sends /year/<current year> to /current with a 301: the year in
// progress isn't prerendered there, so without it crawlers get the SPA shell
// with the default head and no canonical (#30). Netlify applies _redirects
// before netlify.toml's rules. Written at build, so it moves on with the year
// at the first build after Jan 1.
const currentYearRedirect = (year: number) => `/year/${year}  /current  301\n`

function crawlFiles(): Plugin {
  const files = () => {
    const currentYear = new Date().getFullYear()
    return {
      'sitemap.xml': { type: 'application/xml; charset=utf-8', body: sitemapXml(initialYears, currentYear) },
      'llms.txt': { type: 'text/plain; charset=utf-8', body: llmsTxt(initialYears, currentYear) },
    }
  }
  // The SSR build (scripts/prerender.mjs) loads this config too; the crawl
  // files belong to the client build in dist/, not dist-ssr/.
  let isSsr = false
  return {
    name: 'crawl-files',
    configResolved(config) {
      isSsr = !!config.build.ssr
    },
    // Site-wide JSON-LD (Person + WebSite) and the social card tags in the
    // served HTML, for crawlers and scrapers that don't run JS; the router
    // swaps in the per-page graph (#31) and card text (#21).
    transformIndexHtml: () => [
      ...socialTags(pageMeta('/', initialYears, new Date().getFullYear())).map(({ attr, key, content }) => ({
        tag: 'meta',
        attrs: { [attr]: key, content },
        injectTo: 'head' as const,
      })),
      {
        tag: 'script',
        attrs: { type: 'application/ld+json', id: 'structured-data' },
        children: serializeJsonLd(siteGraph()),
        injectTo: 'head',
      },
    ],
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = files()[(req.url ?? '').split('?')[0].slice(1) as 'sitemap.xml' | 'llms.txt']
        if (!file) return next()
        res.setHeader('Content-Type', file.type)
        res.end(file.body)
      })
    },
    generateBundle() {
      if (isSsr) return
      for (const [fileName, { body }] of Object.entries(files())) {
        this.emitFile({ type: 'asset', fileName, source: body })
      }
      this.emitFile({
        type: 'asset',
        fileName: '_redirects',
        source: `# Generated at build (vite.config.ts, #30).\n${currentYearRedirect(new Date().getFullYear())}`,
      })
    },
  }
}

// `vite preview` only: paths with no prerendered file get dist/spa.html, the
// unrendered shell, the same way Netlify's fallback does (netlify.toml).
// /year/<current year> gets the same 301 to /current as dist/_redirects.
function previewSpaFallback(): Plugin {
  return {
    name: 'preview-spa-fallback',
    configurePreviewServer(server) {
      const outDir = resolve(server.config.root, server.config.build.outDir)
      const isFile = (file: string) => existsSync(file) && statSync(file).isFile()
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' || !req.url) return next()
        let path: string
        try {
          path = decodeURIComponent(req.url.split('?')[0])
        } catch {
          return next()
        }
        if (extname(path)) return next()
        const rel = path.replace(/^\/+|\/+$/g, '')
        if (rel === `year/${new Date().getFullYear()}`) {
          res.statusCode = 301
          res.setHeader('Location', '/current')
          return res.end()
        }
        // Vite's own fallback would send /current to the root index.html, so
        // point a prerendered route at its file explicitly, as Netlify does.
        if (isFile(join(outDir, rel, 'index.html'))) req.url = rel ? `/${rel}/index.html` : '/index.html'
        else if (!isFile(join(outDir, rel))) req.url = '/spa.html'
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [dialectThemeInit(), vue(), tailwindcss(), crawlFiles(), previewSpaFallback()],
  server: {
    //devpost
    port: 2222,
  },
  build: {
    // dist/.vite/ssr-manifest.json maps each source module to its chunk and CSS,
    // so the prerender can link a route's CSS in that page's <head> (#54: no
    // unstyled first paint while the route chunk loads). The prerender reads
    // it, then deletes dist/.vite.
    ssrManifest: true,
    // Never inline fonts as data: URIs: the CSP's font-src is 'self' (#41).
    assetsInlineLimit: (file) => (/\.(woff2?|ttf|otf|eot)(\?.*)?$/i.test(file) ? false : undefined),
  },
})
