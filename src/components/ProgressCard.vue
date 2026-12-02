<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { ProgressItem } from '../types';
import ProgressBar from './ProgressBar.vue';

const props = defineProps<{ item: ProgressItem }>();

const circumference = 2 * Math.PI * 40;
const dashOffset = ref(circumference);

const progressPercentage = computed(() => {
  return Math.round((props.item.completed / props.item.total) * 100);
});

const formattedTitle = computed(() => {
  return props.item.title.replace('\n', '<br />');
});

onMounted(() => {
  setTimeout(() => {
    dashOffset.value = circumference - (Math.min(progressPercentage.value, 100) / 100) * circumference;
  }, 100);
});
</script>

<template>
  <div class="progress-card" role="region" :aria-label="`${item.title} progress card`" tabindex="0">
    <div class="mb-4">
      <svg class="w-full h-32" viewBox="0 0 100 100" role="img"
        :aria-label="`${progressPercentage}% complete for ${item.title}`" :aria-describedby="`progress-desc-${item.title}`">
        <circle class="text-surface-strong stroke-current" stroke-width="8" cx="50" cy="50" r="40"
          fill="transparent"></circle>
        <circle class="progress-ring stroke-current text-accent" stroke-width="8"
          :stroke-dasharray="circumference" :stroke-dashoffset="dashOffset" stroke-linecap="round" cx="50" cy="50"
          r="40" fill="transparent"></circle>
        <text x="50" y="50" font-size="20" text-anchor="middle" alignment-baseline="middle"
          class="font-bold fill-current text-strong">
          {{ item.completed }}/{{ item.total }}
        </text>
        <desc :id="`progress-desc-${item.title}`">{{ progressPercentage }}% complete for {{ item.title }}</desc>
      </svg>
    </div>
    <div class="text-xl text-center font-medium text-strong" v-html="formattedTitle"></div>
    <div class="mt-2 text-center text-sm text-soft mb-3">
      {{ progressPercentage }}% Complete
    </div>
    <progress-bar :percentage="progressPercentage" color="var(--accent)" />
  </div>
</template>

<style scoped>
@reference "../style.css";

.progress-card {
  @apply p-8 md:p-12 lg:p-20 text-center shadow-card rounded-xl bg-surface-card border border-surface transition-all duration-300 hover:shadow-card-lg transform hover:-translate-y-1;
}
</style>
