<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  year: number;
  notes?: string;
  recap?: string[];
  /** The year still in progress is reviewed "so far". */
  current?: boolean;
}>();

const headingId = computed(() => `review-${props.year}`);
const hasRecap = computed(() => (props.recap?.length ?? 0) > 0);
</script>

<template>
  <!-- One heading names the section; notes and takeaways need no labels of their own. -->
  <section class="review" :aria-labelledby="headingId">
    <h2 :id="headingId" class="review-heading">
      {{ current ? `${year} so far` : `${year} in review` }}
    </h2>

    <p v-if="notes" class="review-notes">{{ notes }}</p>

    <template v-if="hasRecap">
      <!-- A subheading only when the list follows notes; alone, the section heading covers it. -->
      <h3 v-if="notes" class="review-subheading">Takeaways</h3>
      <ul class="review-list">
        <li v-for="(point, i) in recap" :key="i">{{ point }}</li>
      </ul>
    </template>
  </section>
</template>

<style scoped>
@reference "../style.css";

.review {
  @apply mt-16 border-t border-surface pt-8;
}

.review-heading {
  @apply m-0 mb-4 text-lg font-bold text-strong;
  letter-spacing: 0;
}

.review-notes {
  @apply m-0 max-w-[65ch] text-base leading-relaxed text-body;
  text-wrap: pretty;
}

.review-subheading {
  @apply m-0 mt-8 mb-3 text-sm font-bold text-strong;
}

.review-list {
  @apply m-0 flex max-w-[65ch] list-none flex-col gap-2.5 p-0;
}

.review-list li {
  @apply relative pl-5 text-sm leading-relaxed text-body;
  text-wrap: pretty;
}

/* Marker: a small filled slot, the board's own unit. */
.review-list li::before {
  content: '';
  @apply absolute top-[0.55em] left-0 size-2 rounded-[2px] bg-accent;
}
</style>
