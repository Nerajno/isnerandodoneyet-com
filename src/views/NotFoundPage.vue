<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useProgressStore } from '../stores/progress';

const route = useRoute();
const progressStore = useProgressStore();

/** A tracked year the mistyped path seems to point at, e.g. /2025 or /years/2025. */
const suggestedYear = computed(() => {
  const match = route.path.match(/(?:^|\/)(?:years?\/)?(\d{4})(?:\/|$)/);
  if (!match) return null;
  const year = Number(match[1]);
  return progressStore.years.some((y) => y.year === year) ? year : null;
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
    <p class="m-0 mt-4 text-sm text-muted">
      <span class="sr-only">Address requested: </span>
      <code class="nf-path">{{ route.fullPath }}</code>
    </p>

    <nav class="nf-links" aria-label="Where to go next">
      <router-link v-if="suggestedYear" :to="`/year/${suggestedYear}`" class="nf-link nf-link--primary">
        See the {{ suggestedYear }} record
      </router-link>
      <router-link to="/current" class="nf-link" :class="suggestedYear ? 'nf-link--secondary' : 'nf-link--primary'">
        Current year
      </router-link>
      <router-link to="/archives" class="nf-link nf-link--secondary">Archives</router-link>
      <router-link to="/" class="nf-link nf-link--secondary">Home</router-link>
    </nav>
  </div>
</template>

<style scoped>
@reference "../style.css";

.nf {
  @apply py-16 md:py-24;
}

.nf-path {
  @apply rounded-sm bg-surface-alt px-1.5 py-0.5 text-body;
  overflow-wrap: anywhere;
}

.nf-links {
  @apply mt-10 flex flex-wrap gap-3;
}

/* CSS px for the target size: rem is scaled to 0.875 on this surface. */
.nf-link {
  @apply inline-flex min-h-[44px] items-center rounded-lg px-4 text-sm font-bold no-underline transition-colors duration-150;
}
.nf-link:hover {
  text-decoration: none;
}

.nf-link--primary {
  @apply bg-accent text-surface hover:bg-accent-hover;
}

.nf-link--secondary {
  @apply border border-surface-strong text-body hover:bg-surface-alt hover:text-strong;
}
</style>
