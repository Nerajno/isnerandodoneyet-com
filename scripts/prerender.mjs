// Static prerender, run after the client build (`vite build`).
// 1. Builds src/entry-server.ts for SSR into dist-ssr/.
// 2. Renders every route from routesToPrerender() into the client template
//    and writes dist/<route>/index.html, so crawlers and no-JS readers get the
//    content and the per-page head without running the app.
// 3. Keeps the untouched template as dist/spa.html: the fallback for paths that
//    aren't prerendered (netlify.toml), which the app renders client-side.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

const APP_EMPTY = '<div id="app"></div>'
const distDir = resolve('dist')

async function main() {
  await build({
    build: { ssr: 'src/entry-server.ts', outDir: 'dist-ssr', emptyOutDir: true, copyPublicDir: false },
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

  writeFileSync(join(distDir, 'spa.html'), tpl)

  const urls = ssr.routesToPrerender()
  for (const url of urls) {
    const { appHtml, headHtml } = await ssr.render(url)
    // Replacer function, so "$" in the rendered HTML is never read as a pattern.
    const html = ssr.injectHead(tpl, headHtml).replace(APP_EMPTY, () => `<div id="app">${appHtml}</div>`)
    const file = url === '/' ? join(distDir, 'index.html') : join(distDir, url.replace(/^\/+/, ''), 'index.html')
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, html)
  }

  console.log(`prerender: wrote ${urls.length} pages + spa.html to dist/`)
}

main().catch((err) => {
  console.error('prerender failed:', err)
  process.exit(1)
})
