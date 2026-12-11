<script setup lang="ts">
import AppHeader from './components/layout/AppHeader.vue';
import AppFooter from './components/layout/AppFooter.vue';
import { onMounted } from 'vue';
import { useThemeStore } from './stores/theme';

// init() reads localStorage and matchMedia and writes <html>, so it waits for the
// browser: the prerendered HTML and the first client render then agree (the inline
// theme script has already set the <html> class before paint).
const theme = useThemeStore();
onMounted(() => theme.init());

/** Skip link (#57): focus <main> directly instead of following the hash, so Vue
 *  Router never sees a navigation and the URL stays clean. Without JS the plain
 *  href still jumps to the content. */
function skipToContent(event: MouseEvent) {
  const main = document.getElementById('main-content');
  if (!main) return;
  event.preventDefault();
  main.focus();
}
</script>

<template>
  <!-- Column layout: main grows, so the footer sits at the bottom on short pages. -->
  <div class="min-h-dvh flex flex-col" style="background-color: var(--bg);">
    <!-- First focusable element on every page (#57). -->
    <a href="#main-content" class="skip-link" @click="skipToContent">Skip to content</a>
    <app-header />
    <!-- isolate: page z-indexes stay inside main, so nothing can paint over the header.
         id + tabindex="-1": the one skip-link target for every page; never reached by Tab,
         so outline-none is safe. -->
    <main id="main-content" tabindex="-1" class="isolate flex-1 w-full max-w-7xl mx-auto px-4 py-8 outline-none">
      <router-view />
    </main>
    <app-footer />
  </div>
</template>

<style scoped>
@reference "./style.css";

/* Visually hidden (sr-only) until focused; fixed, so showing it never moves layout.
   Sits above the header (z-50). */
.skip-link {
  @apply sr-only;
}
.skip-link:focus {
  @apply not-sr-only fixed top-3 left-3 z-[60] rounded-md border border-surface bg-surface-card px-4 py-2 text-sm font-bold text-strong no-underline shadow-md;
  outline: 2px solid var(--focus);
  outline-offset: 2px;
}
</style>
