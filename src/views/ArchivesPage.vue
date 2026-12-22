<script setup lang="ts">
import { computed } from 'vue';
import { useProgressStore } from '../stores/progress';
import GoalTally from '../components/goals/GoalTally.vue';
import { goalStanding, listYears, recordFacts, summarizeYear } from '../utils/goals';
import { recordAnswer } from '../utils/answers';

const progressStore = useProgressStore();
const currentYear = new Date().getFullYear();

const years = computed(() => [...progressStore.years].sort((a, b) => b.year - a.year));
const facts = computed(() => recordFacts(years.value));
/** The record as one quotable sentence (#30): the same text as the page description. */
const recordSentence = computed(() => recordAnswer(years.value));

/** Every goal that has appeared in any year, in first-seen order: the record's columns. */
const categories = computed(() => {
  const seen: string[] = [];
  for (const y of [...years.value].reverse()) {
    for (const g of y.items) if (!seen.includes(g.title)) seen.push(g.title);
  }
  return seen;
});

const rows = computed(() =>
  years.value.map((y) => {
    const summary = summarizeYear(y.items, y.year);
    const current = y.year === currentYear;
    return {
      ...summary,
      current,
      verdict: current
        ? `In progress · ${summary.met} of ${summary.goals} met so far`
        : `${summary.met} of ${summary.goals} goals met`,
      share: facts.value.best.shipped ? summary.shipped / facts.value.best.shipped : 0,
      cells: categories.value.map((name) => {
        const goal = y.items.find((g) => g.title === name);
        return { name, goal, state: goal ? goalStanding(goal).state : null };
      }),
    };
  })
);
</script>

<template>
  <div>
    <header class="mb-8">
      <h1 class="m-0 text-3xl font-extrabold text-strong md:text-4xl">Archives</h1>
      <p class="m-0 mt-2 text-sm text-soft">
        {{ facts.years }} years · {{ facts.shipped }} shipped ·
        <strong class="font-bold text-strong">{{ facts.met }} of {{ facts.goals }} goals met</strong>
      </p>
      <p class="m-0 mt-1 max-w-prose text-sm text-soft">{{ recordSentence }}</p>
    </header>

    <ol class="record" aria-label="Years, newest first">
      <li v-for="row in rows" :key="row.year">
        <router-link
          :to="row.current ? '/current' : `/year/${row.year}`"
          class="record-row"
        >
          <!-- The visible text is the link's accessible name (WCAG 2.5.3); the sr-only
               separators make it read as "2025: verdict, goals…, 12 shipped". -->
          <div class="record-year">
            <span class="record-year-num">{{ row.year }}</span><span class="sr-only">: </span>
            <span class="record-verdict" :class="row.current ? 'text-accent' : 'text-soft'">{{ row.verdict }}</span>
          </div>

          <span class="sr-only">, </span>
          <div class="record-goals">
            <div v-for="cell in row.cells" :key="cell.name" class="record-goal">
              <template v-if="cell.goal">
                <!-- Head spans the tally's own width, so a goal of 5 keeps its count beside its slots. -->
                <span class="record-goal-head" :style="{ width: `${Math.min(cell.goal.total, 10) * 10}%` }">
                  <span>{{ cell.name }}</span>
                  <span class="record-goal-count" :class="cell.state === 'behind' ? 'text-soft' : 'text-strong'">
                    <!-- Shape marks status (never colour alone): ● met, ◆ past goal. -->
                    <svg v-if="cell.state === 'met'" class="record-mark text-success" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4.5" fill="currentColor" /></svg>
                    <svg v-else-if="cell.state === 'past'" class="record-mark text-accent-2" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 0 10 5 5 10 0 5Z" fill="currentColor" /></svg>
                    <span>{{ cell.goal.completed }}<span class="text-muted">/{{ cell.goal.total }}</span></span>
                    <span class="sr-only">{{ cell.state === 'met' ? ', goal met.' : cell.state === 'past' ? ', past goal.' : ', short.' }}</span>
                  </span>
                </span>
                <GoalTally :total="cell.goal.total" :completed="cell.goal.completed" compact />
              </template>
              <span v-else class="record-goal-none"><span aria-hidden="true">—</span><span class="sr-only">No {{ cell.name.toLowerCase() }} goal.</span></span>
            </div>
          </div>

          <span class="sr-only">, </span>
          <div class="record-shipped">
            <span class="record-shipped-num">{{ row.shipped }} <span class="text-muted">shipped</span></span>
            <!-- Scaled to the best year; the number beside it carries the value. -->
            <span class="record-bar" aria-hidden="true">
              <span class="record-bar-fill" :style="{ width: `${Math.max(row.share * 100, row.shipped ? 2 : 0)}%` }"></span>
            </span>
          </div>

          <svg class="record-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <path d="m6 3 5 5-5 5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </router-link>
      </li>
    </ol>

    <section class="mt-14" aria-labelledby="record-facts-heading">
      <h2 id="record-facts-heading" class="m-0 mb-4 text-lg font-bold text-strong">Across the record</h2>
      <dl class="facts">
        <div class="fact">
          <dt>Best year</dt>
          <dd>
            {{ facts.best.year }}, {{ facts.best.shipped }} shipped{{ facts.best.year === currentYear ? ' (still in progress)' : '' }}
          </dd>
        </div>
        <div class="fact">
          <dt>Quietest year</dt>
          <dd>{{ facts.lowest.year }}, {{ facts.lowest.shipped }} recorded and shipped</dd>
        </div>
        <div v-if="facts.metIn.length" class="fact">
          <dt>Goals met</dt>
          <dd>
            <template v-for="(m, i) in facts.metIn" :key="m.category">
              {{ m.category }} in {{ listYears(m.years) }}{{ i < facts.metIn.length - 1 ? ' · ' : '' }}
            </template>
          </dd>
        </div>
        <div v-if="facts.neverMet.length" class="fact">
          <dt>Never met yet</dt>
          <dd>
            <template v-for="(n, i) in facts.neverMet" :key="n.category">
              {{ n.category }} (best {{ n.best }} of {{ n.total }}){{ i < facts.neverMet.length - 1 ? ' · ' : '' }}
            </template>
          </dd>
        </div>
      </dl>
      <p class="mt-6 mb-0 max-w-[65ch] text-sm text-soft">
        A running log of years, each one a different version of the same question: is Nerando done
        yet? Spoiler: not yet.
      </p>
    </section>
  </div>
</template>

<style scoped>
@reference "../style.css";

.record {
  @apply m-0 list-none divide-y divide-surface overflow-hidden rounded-xl border border-surface bg-surface-card p-0;
}

.record-row {
  @apply grid items-center gap-x-6 gap-y-4 px-5 py-5 no-underline transition-colors duration-150;
  grid-template-columns: 1fr auto;
  grid-template-areas:
    'year chevron'
    'goals goals'
    'shipped shipped';
}
/* rem, so a larger browser text size keeps the stacked layout */
@media (min-width: 64rem) {
  .record-row {
    grid-template-columns: 16.5rem minmax(0, 1fr) 10rem auto;
    grid-template-areas: 'year goals shipped chevron';
  }
}
.record-row:hover {
  @apply bg-surface-alt no-underline;
}
.record-row:focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: -2px;
  border-radius: 0;
}

.record-year {
  grid-area: year;
  @apply flex flex-col gap-1;
}
.record-year-num {
  @apply text-2xl leading-none font-extrabold text-strong;
  font-variant-numeric: tabular-nums;
}
.record-verdict {
  @apply text-xs font-medium;
}

.record-goals {
  grid-area: goals;
  @apply grid gap-x-6 gap-y-3;
  /* As many columns as fit the text: four on wide screens, two on phones. */
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 7rem), 1fr));
}

.record-goal {
  @apply flex min-w-0 flex-col gap-1.5;
}
.record-goal-head {
  @apply flex min-w-max items-baseline justify-between gap-1.5 text-xs text-soft;
}
.record-goal-count {
  @apply inline-flex items-center gap-1 font-bold;
  font-variant-numeric: tabular-nums;
}
.record-mark {
  @apply size-2 shrink-0;
}
.record-goal-none {
  @apply text-xs text-muted;
}

.record-shipped {
  grid-area: shipped;
  @apply flex flex-col gap-1.5;
}
.record-shipped-num {
  @apply text-sm font-bold text-strong;
  font-variant-numeric: tabular-nums;
}
.record-bar {
  @apply block h-1.5 overflow-hidden rounded-full bg-surface-alt;
}
.record-bar-fill {
  @apply block h-full rounded-full bg-soft;
}

.record-chevron {
  grid-area: chevron;
  @apply size-4 text-muted;
}
.record-row:hover .record-chevron {
  @apply text-strong;
}

.facts {
  @apply m-0 grid gap-x-8 gap-y-4 sm:grid-cols-2;
}
.fact {
  @apply flex flex-col gap-1 border-t border-surface pt-3;
}
.fact dt {
  @apply text-xs font-bold text-soft;
}
.fact dd {
  @apply m-0 text-sm text-strong;
}
</style>
