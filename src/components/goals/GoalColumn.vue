<script setup lang="ts">
import { computed, ref } from 'vue';
import type { ProgressItem, TimelineUpdate } from '../../types';
import { goalStanding, longDate, parseUpdateDate, sourceHost, splitTitle } from '../../utils/goals';
import GoalTally from './GoalTally.vue';
import GoalStatus from './GoalStatus.vue';

const props = defineProps<{
  goal: ProgressItem;
  /** This goal's items in the data file's (chronological) order. */
  items: TimelineUpdate[];
  /** In the current year open slots are still to fill; in past years they were missed. */
  current?: boolean;
  /** Tally rows in the board's tallest column, reserved so headers line up side by side. */
  tallyRows?: number;
}>();

const headingId = computed(() => `goal-${props.goal.category.toLowerCase()}`);
const standing = computed(() => {
  const s = goalStanding(props.goal);
  // A finished year can't have slots "to go": it ended short.
  return !props.current && s.state === 'behind'
    ? { ...s, label: `${props.goal.total - props.goal.completed} short` }
    : s;
});

/** Newest first; `slot` is the item's 1-based place in the tally. */
const cards = computed(() =>
  props.items
    .map((item, i) => {
      const parsed = parseUpdateDate(item);
      const { title, event } = splitTitle(item);
      return {
        item,
        slot: i + 1,
        pastGoal: i + 1 > props.goal.total,
        title,
        event,
        when: longDate(parsed),
        host: sourceHost(item),
      };
    })
    .reverse()
);

const openSlots = computed(() => Math.max(props.goal.total - props.goal.completed, 0));
const activeSlot = ref<number | null>(null);

/** Below md the columns stack, so each shows its newest few until expanded. */
const MOBILE_PREVIEW = 3;
const expanded = ref(false);
const hiddenOnMobile = computed(() => Math.max(cards.value.length - MOBILE_PREVIEW, 0));
</script>

<template>
  <section class="goal-column" :aria-labelledby="headingId">
    <header class="goal-head">
      <div class="flex items-baseline justify-between gap-4">
        <h2 :id="headingId" class="goal-name">{{ goal.title }}</h2>
        <p class="goal-count">
          {{ goal.completed }}<span class="goal-total">/{{ goal.total }}</span>
        </p>
      </div>
      <GoalTally
        class="goal-tally mt-4 mb-3"
        :style="tallyRows ? { '--tally-rows': tallyRows } : undefined"
        :total="goal.total"
        :completed="goal.completed"
        :active="activeSlot"
      />
      <GoalStatus :standing="standing" />
    </header>

    <ol :id="`${headingId}-items`" class="goal-items" reversed>
      <li
        v-for="(card, i) in cards"
        :key="card.slot"
        :class="{ 'max-md:hidden': !expanded && i >= MOBILE_PREVIEW }"
        @mouseenter="activeSlot = card.slot"
        @mouseleave="activeSlot = null"
        @focusin="activeSlot = card.slot"
        @focusout="activeSlot = null"
      >
        <component
          :is="card.item.link?.url ? 'a' : 'div'"
          class="goal-row"
          v-bind="card.item.link?.url ? { href: card.item.link.url, target: '_blank', rel: 'noopener noreferrer' } : {}"
        >
          <span class="goal-row-title">
            {{ card.title }}
            <template v-if="card.item.link?.url">
              <svg class="inline size-3 align-[-1px] text-muted" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                <path d="M4.5 2.5h5v5M9.5 2.5 3 9" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span class="sr-only">(opens in a new tab)</span>
            </template>
          </span>
          <span class="goal-row-slot" :class="card.pastGoal ? 'text-accent-2' : 'text-soft'">
            <span class="md:max-lg:sr-only">slot </span>{{ card.slot }}/{{ goal.total }}
          </span>
          <span class="goal-row-meta">
            <span v-if="i === 0" class="font-bold text-accent">latest</span>
            <span v-if="!card.item.link?.url" class="goal-row-nosource">no source</span>
            <span v-if="card.event">{{ card.event }} ·</span>
            <span>{{ card.when }}{{ !card.event && card.host ? ' ·' : '' }}</span>
            <span v-if="!card.event && card.host">{{ card.host }}</span>
          </span>
        </component>
      </li>
    </ol>

    <button
      v-if="hiddenOnMobile > 0"
      type="button"
      class="goal-more md:hidden"
      :aria-expanded="expanded"
      :aria-controls="`${headingId}-items`"
      @click="expanded = !expanded"
    >
      {{ expanded ? 'Show fewer' : `Show all ${cards.length} ${goal.title.toLowerCase()}` }}
    </button>

    <p v-if="openSlots > 0" class="goal-open" :class="{ 'goal-open--closed': !current }">
      <template v-if="current">
        {{ openSlots }} open {{ openSlots === 1 ? 'slot' : 'slots' }}. The next shipped
        {{ goal.title.toLowerCase().replace(/s$/, '') }} lands here.
      </template>
      <template v-else-if="goal.completed === 0">
        No {{ goal.title.toLowerCase() }} shipped this year; the goal was {{ goal.total }}.
      </template>
      <template v-else>
        Finished {{ openSlots }} short of the goal of {{ goal.total }}.
      </template>
    </p>
  </section>
</template>

<style scoped>
@reference "../../style.css";

.goal-column {
  @apply flex flex-col overflow-hidden rounded-xl border border-surface bg-surface-alt;
}

.goal-head {
  @apply border-b border-surface bg-surface-card p-5;
}

/* Side by side, every column reserves the tallest tally's rows, so the
   status pills and item lists start level even when one goal overflows. */
@media (min-width: 768px) {
  .goal-tally {
    min-height: calc(var(--tally-rows, 1) * 1.25rem + (var(--tally-rows, 1) - 1) * 4px);
    align-content: start;
  }
}

.goal-name {
  @apply m-0 text-lg font-bold text-strong;
  letter-spacing: 0;
}

.goal-count {
  @apply m-0 text-3xl leading-none font-extrabold text-strong;
  font-variant-numeric: tabular-nums;
}

.goal-total {
  @apply text-base font-medium text-muted;
}

/* Rows, not nested cards: hairline dividers on the column ground. */
.goal-items {
  @apply m-0 flex list-none flex-col divide-y divide-surface p-0;
}

.goal-row {
  @apply grid items-baseline gap-x-3 gap-y-0.5 px-5 py-3 no-underline transition-colors duration-150;
  grid-template-columns: minmax(0, 1fr) auto;
}

a.goal-row:hover {
  @apply bg-surface-card no-underline;
}

a.goal-row:focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: -2px;
  border-radius: 0;
}

.goal-row-title {
  @apply text-sm font-medium text-strong;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.goal-row-meta {
  @apply col-span-2 flex flex-wrap items-baseline gap-x-1.5 text-xs text-muted;
}

.goal-row-meta > span {
  @apply min-w-0;
  overflow-wrap: anywhere;
}

.goal-row-slot {
  @apply text-xs whitespace-nowrap;
  font-variant-numeric: tabular-nums;
}

.goal-more {
  @apply mx-3 my-3 min-h-[44px] rounded-lg border border-surface-strong bg-surface-card py-2.5 text-sm font-medium text-strong;
  @apply transition-colors duration-150 hover:bg-surface;
}

/* Dashed = still open (current year). A past year's shortfall is closed: solid hairline. */
.goal-open {
  @apply m-3 rounded-lg border border-dashed border-surface-strong px-4 py-4 text-center text-xs text-soft;
  text-wrap: balance;
}
.goal-open--closed {
  @apply border-solid border-surface;
}

/* An item with no link doesn't meet the "proof by link" rule: say so on the row. */
.goal-row-nosource {
  @apply rounded-sm border border-surface-strong px-1 text-xs font-bold tracking-wide text-soft uppercase;
}
</style>
