import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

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

// https://vite.dev/config/
export default defineConfig({
  plugins: [dialectThemeInit(), vue(), tailwindcss()],
  server: {
    //devpost
    port: 2222,
  },
})
