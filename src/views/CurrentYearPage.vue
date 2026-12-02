<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useProgressStore } from '../stores/progress';
import type { TimelineUpdate } from '../types';
import { goalStanding } from '../utils/goals';
import GoalColumn from '../components/goals/GoalColumn.vue';
import ShippingLog from '../components/goals/ShippingLog.vue';
import PostOpSection from '../components/PostOpSection.vue';

const route = useRoute();
const router = useRouter();
const progressStore = useProgressStore();

const year = new Date().getFullYear();
const yearData = computed(() => progressStore.getYearData(year));
const goals = computed(() => yearData.value?.items ?? []);
const updates = computed<TimelineUpdate[]>(() => yearData.value?.updates ?? []);

const itemsFor = (category: string) => updates.value.filter((u) => u.category === category);

const behind = computed(() => goals.value.filter((g) => goalStanding(g).state === 'behind'));
const shipped = computed(() => goals.value.reduce((sum, g) => sum + g.completed, 0));

const verdict = computed(() => (behind.value.length === 0 ? 'done.' : 'not done yet.'));

/** One clause per goal, in plain words: "talks met", "projects 8 short"… */
const summary = computed(() =>
  goals.value.map((g) => {
    const s = goalStanding(g);
    const name = g.title.toLowerCase();
    const text =
      s.state === 'met'
        ? `${name} met`
        : s.state === 'past'
          ? `${name} ${g.completed - g.total} past goal`
          : `${name} ${g.total - g.completed} short`;
    return { text, state: s.state };
  })
);

// ── Board / Log view, kept in the URL (?view=log) so it can be linked ──
type View = 'board' | 'log';
const views: { id: View; label: string }[] = [
  { id: 'board', label: 'Board' },
  { id: 'log', label: 'Log' },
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
    e.key === 'Home' ? 0 : e.key === 'End' ? views.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + views.length) % views.length;
  selectView(views[next].id);
  await nextTick();
  tabRefs.value[next]?.focus();
}
</script>

<template>
  <div class="current-year">
    <header class="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div>
        <h1 class="m-0 text-3xl font-extrabold text-strong md:text-4xl">
          {{ year }}: {{ verdict }}
        </h1>
        <p class="m-0 mt-2 text-sm text-soft">
          {{ shipped }} shipped
          <template v-for="clause in summary" :key="clause.text">
            ·
            <strong v-if="clause.state === 'behind'" class="font-bold text-strong">{{ clause.text }}</strong>
            <template v-else>{{ clause.text }}</template>
          </template>
        </p>
      </div>

      <div role="tablist" aria-label="View" class="view-tabs">
        <button
          v-for="(v, i) in views"
          :id="`tab-${v.id}`"
          :key="v.id"
          ref="tabRefs"
          type="button"
          role="tab"
          class="view-tab"
          :aria-selected="view === v.id"
          :aria-controls="`panel-${v.id}`"
          :tabindex="view === v.id ? 0 : -1"
          @click="selectView(v.id)"
          @keydown="onTabKey"
        >
          {{ v.label }}
          <span class="sr-only">{{ i === 0 ? '(by goal)' : '(by month)' }}</span>
        </button>
      </div>
    </header>

    <div
      v-if="view === 'board'"
      id="panel-board"
      role="tabpanel"
      aria-labelledby="tab-board"
      class="grid grid-cols-1 items-start gap-5 md:grid-cols-3"
    >
      <GoalColumn
        v-for="goal in goals"
        :key="goal.category"
        :goal="goal"
        :items="itemsFor(goal.category)"
      />
    </div>

    <div v-else id="panel-log" role="tabpanel" aria-labelledby="tab-log">
      <ShippingLog :goals="goals" :updates="updates" />
    </div>

    <PostOpSection
      v-if="yearData?.notes || yearData?.recap?.length"
      :year="year"
      :notes="yearData?.notes"
      :recap="yearData?.recap"
    />
  </div>
</template>

<style scoped>
@reference "../style.css";

.view-tabs {
  @apply inline-flex rounded-lg border border-surface-strong bg-surface-card p-1;
}

.view-tab {
  @apply rounded-md px-4 py-1.5 text-sm font-medium text-soft transition-colors duration-150;
  @apply hover:text-strong;
}

.view-tab[aria-selected='true'] {
  @apply bg-strong text-surface hover:text-surface;
}
</style>
