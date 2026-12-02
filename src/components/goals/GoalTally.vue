<script lang="ts">
// The fill animation plays once per page load: tallies that mount again on a
// Board/Log switch render already filled.
let hasPlayed = false;
</script>

<script setup lang="ts">
import { computed, onMounted } from 'vue';

const props = defineProps<{
  total: number;
  completed: number;
  /** 1-based slot to light up (the item being hovered or focused). */
  active?: number | null;
  /** Small, static rendition for summary rows (Archives). */
  compact?: boolean;
}>();

const animate = !hasPlayed && !props.compact;
onMounted(() => {
  hasPlayed = true;
});

/** One slot per goal unit; shipped items past the goal add overflow slots. */
const slots = computed(() =>
  Array.from({ length: Math.max(props.total, props.completed) }, (_, i) => {
    const n = i + 1;
    return { n, filled: n <= props.completed, overflow: n > props.total };
  })
);
</script>

<template>
  <!-- Decorative: the count and status text carry the same information. -->
  <div
    class="tally"
    :class="{ 'has-active': active != null, 'is-animated': animate, 'is-compact': compact }"
    aria-hidden="true"
  >
    <span
      v-for="slot in slots"
      :key="slot.n"
      class="tally-slot"
      :class="{
        'is-filled': slot.filled,
        'is-overflow': slot.overflow,
        'is-active': active === slot.n,
      }"
      :style="{ '--i': slot.n }"
    ></span>
  </div>
</template>

<style scoped>
.tally {
  display: grid;
  /* Always ten tracks, so one slot is the same size in every column:
     a goal of 5 fills half a row; overflow past ten wraps below. */
  grid-template-columns: repeat(10, minmax(0, 1fr));
  gap: 4px;
}

/* The slot frame is always visible; only the fill animates in. */
.tally-slot {
  position: relative;
  height: 1.25rem;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  overflow: hidden;
  transition:
    opacity var(--transition-normal),
    transform var(--transition-fast);
}

.tally-slot::before {
  content: '';
  position: absolute;
  inset: 0;
  transform-origin: bottom;
  transform: scaleY(0);
}

.is-compact {
  gap: 2px;
}
.is-compact .tally-slot {
  height: 0.5rem;
  border-radius: 1px;
}

.tally-slot.is-filled {
  border-color: var(--accent);
}
.tally-slot.is-filled::before {
  background: var(--accent);
  transform: scaleY(1);
}
.tally-slot.is-overflow {
  border-color: var(--accent-2);
}
.tally-slot.is-overflow::before {
  background: var(--accent-2);
}

.is-animated .tally-slot.is-filled::before {
  animation: slot-fill 420ms cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: calc(var(--i) * 45ms);
}

/* Signature: the hovered item's slot stays lit while the rest step back. */
.has-active .tally-slot:not(.is-active) {
  opacity: 0.3;
}
.tally-slot.is-active {
  transform: translateY(-3px);
  outline: 2px solid var(--text-strong);
  outline-offset: 2px;
}

@keyframes slot-fill {
  from {
    transform: scaleY(0);
  }
  to {
    transform: scaleY(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .is-animated .tally-slot.is-filled::before {
    animation: none;
  }
  .tally-slot {
    transition: none;
  }
  .tally-slot.is-active {
    transform: none;
  }
}
</style>
