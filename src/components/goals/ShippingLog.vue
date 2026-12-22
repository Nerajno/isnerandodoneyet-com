<script setup lang="ts">
import { computed, ref } from 'vue';
import type { ProgressItem, TimelineUpdate } from '../../types';
import { dateKey, monthLabel, parseUpdateDate, sourceHost, splitTitle } from '../../utils/goals';

const props = defineProps<{
  goals: ProgressItem[];
  updates: TimelineUpdate[];
}>();

/** Category → its singular tag and colour role in the log. */
const TAG: Record<string, { label: string; tone: string }> = {
  Talks: { label: 'Talk', tone: 'tone-talk' },
  Projects: { label: 'Project', tone: 'tone-project' },
  Articles: { label: 'Article', tone: 'tone-article' },
};
const tagFor = (category: string) => TAG[category] ?? { label: category, tone: 'tone-other' };

const filter = ref<string>('all');

const entries = computed(() =>
  props.updates
    .map((item, index) => ({ item, index, parsed: parseUpdateDate(item), ...splitTitle(item) }))
    // newest first; ties keep the data file's order reversed
    .sort((a, b) => dateKey(b.parsed) - dateKey(a.parsed) || b.index - a.index)
);

const visible = computed(() =>
  filter.value === 'all' ? entries.value : entries.value.filter((e) => e.item.category === filter.value)
);

/** Announced after a filter change; empty until then so nothing is read on load. */
const filterStatus = ref('');
function setFilter(value: string) {
  filter.value = value;
  filterStatus.value = `${visible.value.length} ${visible.value.length === 1 ? 'item' : 'items'} shown`;
}

const months = computed(() => {
  const groups: { label: string; entries: typeof entries.value }[] = [];
  for (const entry of visible.value) {
    const label = monthLabel(entry.parsed);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.entries.push(entry);
    else groups.push({ label, entries: [entry] });
  }
  return groups;
});

const filters = computed(() => [
  { value: 'all', label: 'All', count: props.updates.length },
  ...props.goals.map((g) => ({
    value: g.category,
    label: g.title,
    count: props.updates.filter((u) => u.category === g.category).length,
  })),
]);
</script>

<template>
  <section aria-labelledby="log-heading">
    <div class="mb-5 flex flex-wrap items-baseline justify-between gap-4">
      <h2 id="log-heading" class="m-0 text-lg font-bold text-strong">Shipping log</h2>
      <div class="flex flex-wrap gap-2" role="group" aria-label="Filter the log by goal">
        <button
          v-for="f in filters"
          :key="f.value"
          type="button"
          class="log-filter"
          :aria-pressed="filter === f.value"
          @click="setFilter(f.value)"
        >
          {{ f.label }} <span class="log-filter-count">{{ f.count }}</span>
        </button>
      </div>
    </div>

    <p class="sr-only" role="status">{{ filterStatus }}</p>
    <p v-if="months.length === 0" class="log-empty">Nothing shipped in this goal yet.</p>

    <ol class="log">
      <li v-for="month in months" :key="month.label" class="log-month">
        <div class="log-month-head">
          <h3 class="log-month-label">{{ month.label }}</h3>
          <!-- Tick ruler: one tick per shipped item; the tag text below names each. -->
          <div class="log-ticks" aria-hidden="true">
            <span
              v-for="entry in month.entries"
              :key="entry.index"
              class="log-tick"
              :class="tagFor(entry.item.category).tone"
            ></span>
          </div>
          <p class="log-month-count">{{ month.entries.length }} shipped</p>
        </div>

        <ul class="log-entries">
          <li v-for="entry in month.entries" :key="entry.index" class="log-entry">
            <span class="log-tag" :class="tagFor(entry.item.category).tone">
              {{ tagFor(entry.item.category).label }}
            </span>
            <span class="log-title">
            <a
              v-if="entry.item.link?.url"
              class="log-link"
              :href="entry.item.link.url"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ entry.title }}
              <svg class="inline size-3 align-[-1px]" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                <path d="M4.5 2.5h5v5M9.5 2.5 3 9" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span class="sr-only">(opens in a new tab)</span>
            </a>
            <span v-else>{{ entry.title }} <span class="log-nosource">no source</span></span>
            <span v-if="entry.event" class="log-event">{{ entry.event }}</span>
            </span>
            <span class="log-host">{{ sourceHost(entry.item) }}</span>
            <!-- The month heading already names the month: show the day only. -->
            <span class="log-date">{{ entry.parsed.day ?? '' }}</span>
          </li>
        </ul>
      </li>
    </ol>
  </section>
</template>

<style scoped>
@reference "../../style.css";

.log-filter {
  @apply rounded-full border border-surface-strong bg-surface-card px-3 py-1.5 text-xs font-medium text-body;
  @apply transition-colors duration-150 hover:bg-surface-alt max-md:min-h-[44px];
}
.log-filter[aria-pressed='true'] {
  @apply border-strong bg-strong text-surface;
}
.log-filter-count {
  @apply ml-1 font-bold;
  font-variant-numeric: tabular-nums;
}

.log {
  @apply m-0 list-none rounded-xl border border-surface bg-surface-card p-0;
}

.log-month {
  @apply grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-2 border-b border-surface px-5 py-4 last:border-b-0 md:grid-cols-[11rem_minmax(0,1fr)];
}

.log-month-label {
  @apply m-0 text-sm font-bold text-strong;
}

.log-ticks {
  @apply mt-2 flex flex-wrap gap-[3px];
}
.log-tick {
  @apply h-3.5 w-1.5 rounded-[1px];
  background: var(--tone);
}

.log-month-count {
  @apply m-0 mt-1.5 text-xs text-muted;
}

.log-entries {
  @apply m-0 flex list-none flex-col p-0;
}

.log-entry {
  @apply grid items-baseline gap-x-4 gap-y-0.5 py-1.5 text-sm;
  grid-template-columns: 5.5rem minmax(0, 1fr) auto;
  grid-template-areas: 'tag title date' '. host host';
}
/* rem, so a larger browser text size keeps the stacked layout */
@media (min-width: 64rem) {
  .log-entry {
    grid-template-columns: 5.5rem minmax(0, 1fr) 14rem 2.5rem;
    grid-template-areas: 'tag title host date';
  }
}

.log-tag {
  grid-area: tag;
  @apply text-xs font-bold tracking-wider uppercase;
  color: var(--tone);
}
.log-title {
  grid-area: title;
  @apply flex flex-col font-medium text-strong;
  overflow-wrap: anywhere;
  text-wrap: pretty;
}
.log-link {
  @apply text-strong;
}
.log-link:hover {
  @apply text-accent;
}
.log-nosource {
  @apply ml-1 rounded-sm border border-surface-strong px-1 text-xs font-bold tracking-wide text-soft uppercase;
}
.log-event {
  @apply text-xs font-normal text-soft;
}
.log-host {
  grid-area: host;
  @apply truncate text-xs text-muted;
}
.log-date {
  grid-area: date;
  @apply text-right text-xs text-muted;
  font-variant-numeric: tabular-nums;
}

.log-empty {
  @apply rounded-xl border border-dashed border-surface-strong p-6 text-center text-sm text-soft;
}

/* Category colours: each tag also names its category in text. */
.tone-talk { --tone: var(--accent); }
.tone-article { --tone: var(--accent-2); }
.tone-project { --tone: var(--text-strong); }
.tone-other { --tone: var(--text-soft); }
</style>
