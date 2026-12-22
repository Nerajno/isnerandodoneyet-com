<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useThemeStore } from '../../stores/theme';

const theme = useThemeStore();
const route = useRoute();
/** Year pages are reached from Archives, so Archives stays marked there. */
const inArchives = computed(() => route.path.startsWith('/year/'));

// ── Phones: the link row tucks away while scrolling down ──────────────
// Below md the header is fixed over a spacer of its full height, so only the
// header's own height changes: the page underneath never shifts.
const headerEl = ref<HTMLElement | null>(null);
/** Null until mounted: SSR and the first client render leave the spacer to its CSS height. */
const fullHeight = ref<number | null>(null);
const tucked = ref(false);
const focusInside = ref(false);
const linksTucked = computed(() => tucked.value && !focusInside.value);

let lastY = 0;
let frame = 0;
let resizeObserver: ResizeObserver | undefined;
/** Set on mount: there is no window during the prerender. */
let phone: MediaQueryList | undefined;

function onScroll() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    const y = window.scrollY;
    if (!phone?.matches || y < (fullHeight.value ?? 0)) tucked.value = false;
    else if (y > lastY + 4) tucked.value = true;
    else if (y < lastY - 4) tucked.value = false;
    lastY = y;
  });
}

/**
 * The spacer holds the header's expanded height (its bar's height plus the border).
 * CSS already sets the expected height, so the inline value only changes layout when
 * the real height differs (e.g. a wrapped logo or larger user font size).
 */
function measure() {
  const bar = headerEl.value?.querySelector<HTMLElement>('.header-bar');
  if (bar) fullHeight.value = bar.offsetHeight + 1;
}

onMounted(() => {
  phone = window.matchMedia('(max-width: 767.98px)');
  measure();
  lastY = window.scrollY;
  window.addEventListener('scroll', onScroll, { passive: true });
  const bar = headerEl.value?.querySelector('.header-bar');
  if (bar) {
    resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(bar);
  }
  phone.addEventListener('change', onScroll);
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
  phone?.removeEventListener('change', onScroll);
  resizeObserver?.disconnect();
  cancelAnimationFrame(frame);
});
</script>

<template>
  <!-- Phones only: holds the fixed header's full height in the flow. -->
  <div
    class="header-spacer"
    :style="fullHeight === null ? undefined : { height: `${fullHeight}px` }"
    aria-hidden="true"
  ></div>

  <header
    ref="headerEl"
    class="app-header"
    :class="{ 'is-tucked': linksTucked }"
    :style="fullHeight === null ? undefined : { '--header-full': `${fullHeight}px` }"
    @focusin="focusInside = true"
    @focusout="focusInside = false"
  >
    <!-- One nav for every width: a second row under the logo on phones,
         inline between logo and controls from md up. -->
    <div class="header-bar">
      <router-link to="/" class="logo">
        <!-- The site's mark: four tally slots, three filled, one still open. -->
        <svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true">
          <rect x="2" y="2" width="13" height="13" rx="2.5" fill="currentColor" />
          <rect x="17" y="2" width="13" height="13" rx="2.5" fill="currentColor" />
          <rect x="2" y="17" width="13" height="13" rx="2.5" fill="currentColor" />
          <rect x="18" y="18" width="11" height="11" rx="2" fill="none" stroke="var(--border-strong)" stroke-width="2" />
        </svg>
        IsNerandoDoneYet
        <span class="logo-version">v3 alpha</span>
      </router-link>

      <nav class="main-nav" aria-label="Main navigation">
        <router-link to="/" class="nav-link" active-class="nav-link--active" exact-active-class="nav-link--active">
          Home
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
/* Solid surface + hairline: the links never sit over a ghost of the page.
   Phones: fixed (a spacer holds its height); md and up: sticky as before. */
.app-header {
  @apply fixed inset-x-0 top-0 z-50 overflow-hidden border-b border-surface bg-surface;
  @apply md:sticky;
  /* The measured height, so larger text or a wrapped row is never cut off. */
  max-height: var(--header-full, 200px);
  transition: max-height var(--transition-normal) ease-out;
}
/* Tucked (phones, scrolling down): only the logo row stays. */
.app-header.is-tucked {
  max-height: 45px;
}

/* Phones: the prerendered height must match the mounted measure, or main shifts
   down on hydration (CLS). Row one (logo, theme toggle) and row two (nav links) are
   each min-h-[44px], plus the header's 1px border-b: 44 + 44 + 1 = 89px. */
.header-spacer {
  height: calc(44px * 2 + 1px);
  @apply md:hidden;
}

/* Phones: logo + controls on row one, nav on row two.
   md and up: logo · nav · controls on one row. Side padding matches the page (App.vue px-4). */
.header-bar {
  @apply mx-auto flex max-w-7xl flex-wrap items-center px-4;
  @apply md:h-16 md:flex-nowrap md:justify-between;
}

/* ── Logo ─────────────────────────────────────────────── */
.logo {
  @apply order-1 inline-flex min-h-[44px] items-center gap-2 text-lg font-bold tracking-tight text-strong;
  @apply transition-[color] hover:text-accent;
  /* Wraps instead of overflowing when text is enlarged. */
  @apply min-w-0 max-w-full flex-wrap;
  overflow-wrap: anywhere;
  text-decoration: none;
}
.logo-mark {
  @apply size-[18px] shrink-0 text-accent;
}
/* Version tag beside the wordmark; stays muted when the wordmark hovers orange. */
.logo-version {
  @apply shrink-0 whitespace-nowrap rounded-full bg-surface-alt px-2 py-0.5 font-mono text-xs font-bold tracking-normal text-soft;
  /* No room beside the toggle on the narrowest phones. */
  @apply max-[359px]:hidden;
}

/* ── Nav ──────────────────────────────────────────────── */
.main-nav {
  @apply order-3 flex w-full flex-wrap items-center justify-between gap-x-2;
  @apply md:order-2 md:w-auto md:justify-start md:gap-8;
}

.nav-link {
  /* Body size; one step down only on very narrow phones so the four links keep clear gaps. */
  @apply text-base font-medium whitespace-nowrap text-body max-[359px]:text-sm;
  @apply transition-[color] duration-150 hover:text-accent;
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

@media (prefers-reduced-motion: reduce) {
  .app-header {
    transition: none;
  }
}
</style>
