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
</script>

<template>
  <!-- Column layout: main grows, so the footer sits at the bottom on short pages. -->
  <div class="min-h-dvh flex flex-col" style="background-color: var(--bg);">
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
