// Static prerender, run after the client build (`vite build`).
// 1. Builds src/entry-server.ts for SSR into dist-ssr/.
// 2. Renders every route from routesToPrerender() into the client template
//    and writes dist/<route>/index.html, so crawlers and no-JS readers get the
//    content and the per-page head without running the app.
//    Each page also links the CSS and JS of the components it rendered (from
//    the client build's dist/.vite/ssr-manifest.json), so its route styles
//    apply at first paint instead of after the route chunk loads (#54).
// 3. Keeps the untouched template as dist/spa.html: the fallback for paths that
//    aren't prerendered (netlify.toml), which the app renders client-side.
// 4. Writes dist/_headers (scripts/headers.mjs, #41) from the final HTML.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { writeHeaders } from './headers.mjs'

const APP_EMPTY = '<div id="app"></div>'
const distDir = resolve('dist')
const manifestDir = join(distDir, '.vite')
const manifestFile = join(manifestDir, 'ssr-manifest.json')

// Reads the client build's ssr-manifest (module id -> ["/assets/…"]) and
// removes dist/.vite, which must not be deployed.
function readSsrManifest() {
  if (!existsSync(manifestFile)) {
    throw new Error(`${manifestFile} is missing: the client build needs build.ssrManifest (vite.config.ts)`)
  }
  const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'))
  rmSync(manifestDir, { recursive: true, force: true })
  return manifest
}

// <link> tags for the files a page's rendered modules need, deduped and minus
// anything the template already links. Hrefs are exactly "/assets/X", the form
// Vite's preload helper looks for, so it won't request them a second time.
// A rendered id matches its own key or its SFC sub-module keys ("id?vue&type=…"):
// src/App.vue, for one, is only listed as its script block. An id with no key
// at all means the two id formats have drifted apart, so it fails the build.
function routeLinks(url, modules, manifest, tpl) {
  const keys = Object.keys(manifest)
  const files = new Set()
  const unknown = []
  for (const id of modules) {
    const matched = keys.filter((k) => k === id || k.startsWith(`${id}?`))
    if (!matched.length) unknown.push(id)
    for (const k of matched) for (const f of manifest[k]) if (!tpl.includes(`"${f}"`)) files.add(f)
  }
  if (unknown.length) {
    throw new Error(`${url}: rendered modules not in the ssr-manifest (id mismatch?): ${unknown.join(', ')}`)
  }
  const list = [...files]
  const css = list.filter((f) => f.endsWith('.css'))
  const js = list.filter((f) => f.endsWith('.js'))
  return {
    css,
    tags: [
      ...css.map((f) => `<link rel="stylesheet" crossorigin href="${f}">`),
      ...js.map((f) => `<link rel="modulepreload" crossorigin href="${f}">`),
    ],
  }
}

async function main() {
  await build({
    build: {
      ssr: 'src/entry-server.ts',
      outDir: 'dist-ssr',
      emptyOutDir: true,
      copyPublicDir: false,
      ssrManifest: false,
    },
    logLevel: 'warn',
  })
  const ssr = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href)

  const tpl = readFileSync(join(distDir, 'index.html'), 'utf8')
  const mounts = tpl.split(APP_EMPTY).length - 1
  if (mounts !== 1) {
    throw new Error(
      `dist/index.html must contain exactly one empty ${APP_EMPTY} (found ${mounts}). ` +
        'Run `vite build` first; the file may already be prerendered.',
    )
  }

  const manifest = readSsrManifest()
  writeFileSync(join(distDir, 'spa.html'), tpl)

  const urls = ssr.routesToPrerender()
  for (const url of urls) {
    const { appHtml, headHtml, modules } = await ssr.render(url)
    const links = routeLinks(url, modules, manifest, tpl)
    if (url === '/archives' && !links.css.length) {
      throw new Error('/archives: the ssr-manifest resolved no route CSS (expected ArchivesPage-*.css)')
    }
    // Route links go last in <head>, after the entry CSS. Replacer functions,
    // so "$" in the rendered HTML is never read as a pattern.
    const html = ssr
      .injectHead(tpl, headHtml)
      .replace(/<\/head\s*>/i, (close) => links.tags.map((t) => `    ${t}\n`).join('') + close)
      .replace(APP_EMPTY, () => `<div id="app">${appHtml}</div>`)
    const file = url === '/' ? join(distDir, 'index.html') : join(distDir, url.replace(/^\/+/, ''), 'index.html')
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, html)
  }

  const { hashes } = writeHeaders(distDir)
  console.log(`prerender: wrote ${urls.length} pages + spa.html to dist/`)
  console.log(`prerender: wrote dist/_headers (script-src ${hashes.join(' ')})`)
}

main().catch((err) => {
  console.error('prerender failed:', err)
  process.exit(1)
})
