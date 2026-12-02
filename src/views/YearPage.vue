<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useProgressStore } from '../stores/progress';
import YearBoard from '../components/goals/YearBoard.vue';

const props = defineProps<{ year: number }>();
const progressStore = useProgressStore();

const yearData = computed(() => progressStore.getYearData(props.year));
const isCurrent = computed(() => props.year === new Date().getFullYear());

/** Neighbouring tracked years, for stepping through the record. */
const trackedYears = computed(() => progressStore.years.map((y) => y.year).sort((a, b) => a - b));
const prevYear = computed(() => [...trackedYears.value].reverse().find((y) => y < props.year));
const nextYear = computed(() => trackedYears.value.find((y) => y > props.year));

/** Stepping between years keeps the reader's Board/Log choice. */
const route = useRoute();
const yearLink = (y: number) => ({ path: `/year/${y}`, query: route.query });
</script>

<template>
  <div>
    <nav class="year-nav" aria-label="Year">
      <router-link to="/archives" class="year-nav-link">
        <svg class="size-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
          <path d="M10 3 5 8l5 5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        Archives
      </router-link>

      <div class="flex items-center gap-1">
        <router-link
          v-if="prevYear"
          :to="yearLink(prevYear)"
          class="year-nav-link"
          :aria-label="`Previous year, ${prevYear}`"
        >
          <svg class="size-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <path d="M10 3 5 8l5 5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          {{ prevYear }}
        </router-link>
        <router-link
          v-if="nextYear"
          :to="yearLink(nextYear)"
          class="year-nav-link"
          :aria-label="`Next year, ${nextYear}`"
        >
          {{ nextYear }}
          <svg class="size-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <path d="m6 3 5 5-5 5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </router-link>
      </div>
    </nav>

    <!-- Keyed by year so switching years resets the view and replays nothing stale. -->
    <YearBoard v-if="yearData" :key="year" :data="yearData" :current="isCurrent" />

    <div v-else class="py-24 text-center">
      <h1 class="m-0 text-2xl font-bold text-strong">
        {{ Number.isFinite(year) ? `Nothing tracked for ${year}` : 'That isn’t a year in the record' }}
      </h1>
      <p class="mt-3 text-soft">
        The record runs from {{ trackedYears[0] }} to {{ trackedYears[trackedYears.length - 1] }}.
      </p>
    </div>
  </div>
</template>

<style scoped>
@reference "../style.css";

.year-nav {
  @apply mb-6 flex items-center justify-between gap-4;
}

.year-nav-link {
  @apply inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-2 text-sm font-medium text-soft;
  @apply no-underline transition-colors duration-150 hover:bg-surface-alt hover:text-strong;
}
.year-nav-link:hover {
  text-decoration: none;
}
</style>
