<script setup lang="ts">
import AppHeader from './components/layout/AppHeader.vue';
import AppFooter from './components/layout/AppFooter.vue';
import { useThemeStore } from './stores/theme';

const theme = useThemeStore();
theme.init();
</script>

<template>
  <!-- Column layout: main grows, so the footer sits at the bottom on short pages. -->
  <div class="min-h-dvh flex flex-col" style="background-color: var(--bg);">
    <app-header />
    <!-- isolate: page z-indexes stay inside main, so nothing can paint over the header -->
    <main class="isolate flex-1 w-full max-w-7xl mx-auto px-4 py-8">
      <router-view />
    </main>
    <app-footer />
  </div>
</template>
