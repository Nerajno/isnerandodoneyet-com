<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { YearlyData } from '../../types';
import { byDate, daysLeftInYear, daysLeftLabel, goalStanding } from '../../utils/goals';
import { lastUpdated, lastUpdatedIso, yearAnswer } from '../../utils/answers';
import GoalColumn from './GoalColumn.vue';
import ShippingLog from './ShippingLog.vue';
import PostOpSection from '../PostOpSection.vue';

const props = defineProps<{
  data: YearlyData;
  /** The year still in progress reads "not done yet"; past years count goals met. */
  current?: boolean;
}>();

const route = useRoute();
const router = useRouter();

const goals = computed(() => props.data.items);
const updates = computed(() => props.data.updates);
/** Oldest first, so slot numbers, "latest" and newest-first order all follow real dates. */
const itemsFor = (category: string) => byDate(updates.value.filter((u) => u.category === category));

const standings = computed(() => goals.value.map((g) => ({ goal: g, ...goalStanding(g) })));
const shipped = computed(() => goals.value.reduce((sum, g) => sum + g.completed, 0));
const metCount = computed(() => standings.value.filter((s) => s.state !== 'behind').length);

const verdict = computed(() => {
  if (props.current) return metCount.value === goals.value.length ? 'done.' : 'not done yet.';
  return `${metCount.value} of ${goals.value.length} goals met.`;
});

/** One clause per goal, in plain words: "talks met", "projects 8 short"… */
const summary = computed(() =>
  standings.value.map(({ goal: g, state }) => {
    const name = g.title.toLowerCase();
    const text =
      state === 'met'
        ? `${name} met`
        : state === 'past'
          ? `${name} ${g.completed - g.total} past goal`
          : `${name} ${g.total - g.completed} short`;
    return { text, state };
  })
);

/** The standing as one quotable, dated sentence (#30): the same text as the page description. */
const answer = computed(() => yearAnswer(props.data, !!props.current));

/** "Last updated" date: the newest logged item, the same source as the answer (#30). */
const updatedLabel = computed(() => lastUpdated(props.data));
const updatedIso = computed(() => lastUpdatedIso(props.data));

/** Time left is a fact about the year in progress only; past years show none. */
const daysLeft = computed(() => (props.current ? daysLeftInYear(props.data.year) : null));

/** Tally rows in the tallest column (ten slots a row), so the columns line up. */
const tallyRows = computed(() =>
  Math.max(1, ...goals.value.map((g) => Math.ceil(Math.max(g.total, g.completed) / 10)))
);

/** Three goals sit in three columns; four go two-up, then four across on wide screens. */
const gridClass = computed(() =>
  goals.value.length >= 4 ? 'md:grid-cols-2 xl:grid-cols-4' : 'md:grid-cols-3'
);

// ── Board / Log view, kept in the URL (?view=log) so it can be linked ──
type View = 'board' | 'log';
const views: { id: View; label: string; hint: string }[] = [
  { id: 'board', label: 'Board', hint: '(by goal)' },
  { id: 'log', label: 'Log', hint: '(by month)' },
];
const view = computed<View>(() => (route.query.view === 'log' ? 'log' : 'board'));
const tabRefs = ref<HTMLButtonElement[]>([]);

function selectView(next: View) {
  router.replace({ query: { ...route.query, view: next === 'board' ? undefined : next } });
}

async function onTabKey(e: KeyboardEvent) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
  e.preventDefault();
  const i = views.findIndex((v) => v.id === view.value);
  const next =
    e.key === 'Home'
      ? 0
      : e.key === 'End'
        ? views.length - 1
        : (i + (e.key === 'ArrowRight' ? 1 : -1) + views.length) % views.length;
  selectView(views[next].id);
  await nextTick();
  tabRefs.value[next]?.focus();
}
</script>

<template>
  <div>
    <header class="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div>
        <h1 class="m-0 text-3xl font-extrabold text-strong md:text-4xl">
          {{ data.year }}: {{ verdict }}
        </h1>
        <p class="m-0 mt-2 text-sm text-soft">
          {{ shipped }} shipped
          <template v-for="clause in summary" :key="clause.text">
            ·
            <strong v-if="clause.state === 'behind'" class="font-bold text-strong">{{ clause.text }}</strong>
            <template v-else>{{ clause.text }}</template>
          </template>
          <!-- The prerendered count is from build day; the browser shows today's (#54). -->
          <template v-if="daysLeft !== null">
            · <strong class="font-bold text-strong" data-allow-mismatch="text">{{ daysLeftLabel(daysLeft) }}</strong>
          </template>
        </p>
        <p class="m-0 mt-1 max-w-prose text-sm text-soft">{{ answer }}</p>
        <p v-if="updatedLabel && updatedIso" class="m-0 mt-1 text-sm text-soft">
          Last updated <time :datetime="updatedIso">{{ updatedLabel }}</time>
        </p>
      </div>

      <div role="tablist" aria-label="View" class="view-tabs">
        <button
          v-for="v in views"
          :id="`tab-${v.id}`"
          :key="v.id"
          ref="tabRefs"
          type="button"
          role="tab"
          class="view-tab"
          :aria-selected="view === v.id"
          :aria-controls="view === v.id ? `panel-${v.id}` : undefined"
          :tabindex="view === v.id ? 0 : -1"
          @click="selectView(v.id)"
          @keydown="onTabKey"
        >
          {{ v.label }}
          <span class="sr-only">{{ v.hint }}</span>
        </button>
      </div>
    </header>

    <div
      v-if="view === 'board'"
      id="panel-board"
      role="tabpanel"
      aria-labelledby="tab-board"
      class="grid grid-cols-1 items-start gap-5"
      :class="gridClass"
    >
      <GoalColumn
        v-for="goal in goals"
        :key="goal.category"
        :goal="goal"
        :items="itemsFor(goal.category)"
        :current="current"
        :tally-rows="tallyRows"
      />
    </div>

    <div v-else id="panel-log" role="tabpanel" aria-labelledby="tab-log">
      <ShippingLog :goals="goals" :updates="updates" />
    </div>

    <PostOpSection
      v-if="data.notes || data.recap?.length"
      :year="data.year"
      :notes="data.notes"
      :recap="data.recap"
      :current="current"
    />
  </div>
</template>

<style scoped>
@reference "../../style.css";

.view-tabs {
  @apply inline-flex rounded-lg border border-surface-strong bg-surface-card p-1;
}

.view-tab {
  @apply rounded-md px-4 py-1.5 text-sm font-medium text-soft transition-colors duration-150 max-md:min-h-[44px];
  @apply hover:text-strong;
}

.view-tab[aria-selected='true'] {
  @apply bg-strong text-surface hover:text-surface;
}
</style>
