<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useThemeStore } from '../../stores/theme';

const theme = useThemeStore();
const route = useRoute();
/** Year pages are reached from Archives, so Archives stays marked there. */
const inArchives = computed(() => route.path.startsWith('/year/'));
</script>

<template>
  <header class="app-header">
    <!-- One nav for every width: a second row under the logo on phones,
         inline between logo and controls from md up. -->
    <div class="header-bar">

      <!-- Logo -->
      <router-link to="/" class="logo">IsNerandoDoneYet</router-link>

      <nav class="main-nav" aria-label="Main navigation">
        <router-link to="/" class="nav-link" active-class="nav-link--active" exact-active-class="nav-link--active">
          About
        </router-link>
        <router-link to="/current" class="nav-link" active-class="nav-link--active">
          Current Year
        </router-link>
        <router-link to="/archives" class="nav-link" active-class="nav-link--active" :class="{ 'nav-link--active': inArchives }">
          Archives
        </router-link>
        <router-link to="/history" class="nav-link" active-class="nav-link--active">
          History
        </router-link>
      </nav>

      <!-- Right-side controls -->
      <div class="header-controls">
        <button
          type="button"
          class="theme-toggle"
          :aria-label="theme.isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'"
          :title="theme.isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="theme.toggle()"
        >
          <!-- Sun icon — shown in dark mode -->
          <svg v-if="theme.isDarkMode" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <!-- Moon icon — shown in light mode -->
          <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        </button>
      </div>

    </div>
  </header>
</template>

<style scoped>
@reference "../../style.css";

/* ── Header shell ─────────────────────────────────────── */
.app-header {
  @apply sticky top-0 z-10;
  @apply bg-surface/80 backdrop-blur-md;
  @apply border-b border-surface;
}

/* Phones: logo + controls on row one, nav on row two.
   md and up: logo · nav · controls on one row. */
.header-bar {
  @apply mx-auto flex max-w-7xl flex-wrap items-center px-4 sm:px-6;
  @apply md:h-16 md:flex-nowrap md:justify-between;
}

/* ── Logo ─────────────────────────────────────────────── */
.logo {
  @apply order-1 py-2 text-lg font-bold tracking-tight text-strong md:py-0;
  @apply transition-colors hover:text-accent;
  @apply min-w-0 shrink-0;
  text-decoration: none;
}

/* ── Nav ──────────────────────────────────────────────── */
.main-nav {
  @apply order-3 flex w-full items-center gap-5 overflow-x-auto;
  @apply md:order-2 md:w-auto md:gap-8 md:overflow-visible;
}

.nav-link {
  @apply text-sm font-medium whitespace-nowrap text-body;
  @apply transition-colors duration-150 hover:text-accent;
  /* 44px tall touch target on phones; the bottom border marks the active page */
  @apply flex min-h-[44px] items-center border-b-2 border-transparent md:min-h-0 md:py-1;
  text-decoration: none;
}
.nav-link:hover {
  text-decoration: none;
}

.nav-link--active {
  @apply border-accent text-accent;
}

/* ── Controls ─────────────────────────────────────────── */
.header-controls {
  @apply order-2 ml-auto flex items-center gap-2 md:order-3 md:ml-0;
}

.theme-toggle {
  /* 44×44 CSS px touch target: px, not rem, because the build surface scales rem to 0.875 */
  @apply flex size-[44px] items-center justify-center rounded-full text-soft;
  @apply transition-colors hover:bg-surface-alt hover:text-strong;
  background-color: transparent;
  border: none;
  box-shadow: none;
}

</style>
