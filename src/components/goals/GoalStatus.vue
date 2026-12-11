<script setup lang="ts">
import type { GoalStanding } from '../../utils/goals';

defineProps<{ standing: GoalStanding }>();
</script>

<template>
  <!-- Status is carried by text and shape, never by colour alone. -->
  <span class="goal-status" :class="`goal-status--${standing.state}`">
    <svg class="size-2.5 shrink-0" viewBox="0 0 10 10" aria-hidden="true">
      <circle v-if="standing.state === 'met'" cx="5" cy="5" r="4.5" fill="currentColor" />
      <path v-else-if="standing.state === 'behind'" d="M5 0.5 9.6 9.5H0.4Z" fill="currentColor" />
      <path v-else d="M5 0 10 5 5 10 0 5Z" fill="currentColor" />
    </svg>
    {{ standing.label }}
  </span>
</template>

<style scoped>
@reference "../../style.css";

.goal-status {
  @apply inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap;
}
.goal-status--met { @apply bg-success text-on-success; }
.goal-status--behind { @apply bg-warning text-on-warning; }
/* Blueprint Blue, matching the tally's past-goal slots; --bg reads on it in both modes. */
.goal-status--past { @apply bg-accent-2 text-surface; }
</style>
