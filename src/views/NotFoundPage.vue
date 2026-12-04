<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useProgressStore } from '../stores/progress';

const route = useRoute();
const progressStore = useProgressStore();

const trackedYears = computed(() => progressStore.years.map((y) => y.year).sort((a, b) => a - b));

/** A tracked year the mistyped path seems to point at, e.g. /2025 or /years/2025. */
const suggestedYear = computed(() => {
  const match = route.path.match(/(?:^|\/)(?:years?\/)?(\d{4})(?:\/|$)/);
  if (!match) return null;
  const year = Number(match[1]);
  return trackedYears.value.includes(year) ? year : null;
});

/** Per-page title and noindex, restored on leave so other pages keep theirs. */
let previousTitle = '';
let robots: HTMLMetaElement | null = null;

onMounted(() => {
  previousTitle = document.title;
  document.title = 'Not found · IsNerandoDoneYet';
  robots = document.createElement('meta');
  robots.name = 'robots';
  robots.content = 'noindex';
  document.head.appendChild(robots);
});

onBeforeUnmount(() => {
  document.title = previousTitle;
  robots?.remove();
});
</script>

<template>
  <div class="nf">
    <h1 class="m-0 text-3xl font-extrabold text-strong md:text-4xl">Nothing here.</h1>
    <p class="m-0 mt-3 max-w-prose text-soft">
      That page isn’t on the record. Check the address, or pick up from one of these.
    </p>

    <!-- A terminal session reporting the miss: the build world's own voice for "route not found". -->
    <section class="term" aria-label="Request log">
      <div class="term-bar">
        <span>isnerandodoneyet · zsh</span>
        <span class="term-status">404</span>
      </div>

      <div class="term-body">
        <p class="term-line">
          <span class="term-prompt" aria-hidden="true">$</span>
          <span><span class="sr-only">Requested: </span>open <span class="term-path">{{ route.fullPath }}</span></span>
        </p>

        <dl class="term-kv">
          <dt>status</dt>
          <dd><strong class="font-bold text-strong">404</strong> · route not on the record</dd>
          <dt>record</dt>
          <dd>{{ trackedYears[0] }}–{{ trackedYears[trackedYears.length - 1] }} · {{ trackedYears.length }} years tracked</dd>
        </dl>

        <p class="term-line term-line--next">
          <span class="term-prompt" aria-hidden="true">$</span>
          <span>isnerandodoneyet help</span>
        </p>

        <nav class="term-links" aria-label="Where to go next">
          <router-link v-if="suggestedYear" :to="`/year/${suggestedYear}`" class="term-link term-link--primary">
            See the {{ suggestedYear }} record
          </router-link>
          <router-link
            to="/current"
            class="term-link"
            :class="suggestedYear ? 'term-link--secondary' : 'term-link--primary'"
          >
            Current year
          </router-link>
          <router-link to="/archives" class="term-link term-link--secondary">Archives</router-link>
          <router-link to="/" class="term-link term-link--secondary">Home</router-link>
        </nav>
      </div>
    </section>
  </div>
</template>

<style scoped>
@reference "../style.css";

.nf {
  @apply py-12 md:py-20;
}

.term {
  @apply mt-10 max-w-3xl overflow-hidden rounded-xl border border-surface-strong bg-surface-alt;
}

.term-bar {
  @apply flex items-center justify-between gap-4 border-b border-surface px-4 py-2.5 text-xs text-muted;
}

.term-status {
  @apply rounded-sm border border-accent px-1.5 py-px text-xs font-bold text-accent;
}

.term-body {
  @apply px-4 py-5 text-sm md:px-6 md:py-6;
}

.term-line {
  @apply m-0 flex gap-2 text-body;
}

.term-line--next {
  @apply mt-6;
}

.term-prompt {
  @apply font-bold text-accent select-none;
}

.term-path {
  @apply text-strong;
  overflow-wrap: anywhere;
}

/* Key/value pairs, indented under the command like real output. */
.term-kv {
  @apply m-0 mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 pl-4 text-soft;
}
.term-kv dt {
  @apply text-muted;
}
.term-kv dd {
  @apply m-0;
}

.term-links {
  @apply mt-3 flex flex-wrap gap-3 pl-4;
}

/* CSS px for the target size: rem is scaled to 0.875 on this surface. */
.term-link {
  @apply inline-flex min-h-[44px] items-center rounded-lg px-4 text-sm font-bold no-underline transition-colors duration-150;
}
.term-link:hover {
  text-decoration: none;
}

.term-link--primary {
  @apply bg-accent text-surface hover:bg-accent-hover;
}

.term-link--secondary {
  @apply border border-surface-strong bg-surface text-body hover:text-strong;
}
</style>
