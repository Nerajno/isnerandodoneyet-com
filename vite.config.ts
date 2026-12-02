import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// Design surface from @nerajno/dialects: portfolio | learn | teach | build
const DIALECT_SURFACE = 'build'

// Inline the dialect's theme-init script at the top of <head> so the theme
// class, data-theme and data-surface are set before first paint (no flash).
// It reads data-surface from its own <script> tag, so it must stay inline.
function dialectThemeInit(): Plugin {
  const require = createRequire(import.meta.url)
  const source = readFileSync(require.resolve('@nerajno/dialects/theme-init.js'), 'utf8')
  return {
    name: 'dialect-theme-init',
    transformIndexHtml: () => [
      {
        tag: 'script',
        attrs: { 'data-surface': DIALECT_SURFACE },
        children: source,
        injectTo: 'head-prepend',
      },
    ],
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
