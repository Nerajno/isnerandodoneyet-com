<script setup lang="ts">
// HistoryPage.vue — /history
// The narrative (titles, stories, highlights) lives here; every count comes
// from src/data/years.ts via the progress store, so the page can't drift from
// the record. Screenshot slots stay hidden until real screenshots exist.

import { computed } from 'vue';
import { useProgressStore } from '../stores/progress';
import { goalStanding } from '../utils/goals';

interface YearCounts {
  talks: number;
  projects: number;
  articles: number;
}

interface TimelineEntry {
  year: number;
  title: string;
  description: string;
  highlights: string[];
  /** Title, story and highlights all come from years.ts (the notes and goals), not this file. */
  fromData?: boolean;
}

interface ImplementationCard {
  version: string;
  label: string;
  name: string;
  description: string;
  cta: string;
  href: string;
  /** The production site, not a forkable version. Excluded from version counts. */
  isLive?: boolean;
}

interface Stat {
  value: string;
  label: string;
}

interface Recommendation {
  title: string;
  body: string;
}

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const timeline: TimelineEntry[] = [
  {
    year: 2021,
    title: 'Voluntold',
    description:
      'The record starts here: one article, a Virtual Coffee lightning talk on READMEs and a Virtual Coffee Podcast interview. In December, fimion decided talk was not enough and shipped a one-page site asking "Is Nerando done yet?" The answer, in big letters: NO. A goal list for 2022 followed within hours.',
    highlights: ['1 article published', 'Virtual Coffee lightning talk + podcast', 'fimion ships the first version (Dec 2021)'],
  },
  {
    year: 2022,
    title: 'The Breakout Year',
    description:
      'The first full year on the board, and the year Nerando took over the repo from fimion. Eleven talks completed — past the goal on the hardest category. MagnoliaJS, Refactr, AtlDevCon, ConnectTech, Prairie Dev Con.',
    highlights: ['11/10 talks — first goal met', '2 projects shipped (portfolio + Burble)', '2 articles published', 'First Sessionize & PaperCall profiles live'],
  },
  {
    year: 2023,
    title: 'Writing Volume',
    description:
      '5 articles published — the writing pace accelerated. Conference work pulled toward the "How !To Be Mentored" talk that would become a recurring keynote thread across future years.',
    highlights: ['5 articles published', 'KittLabs talk — Tackling 10 Tech Terrors', 'ConnectTech talk — Essential People Skills'],
  },
  {
    year: 2024,
    title: 'Rebuilding Momentum',
    description:
      'A reset year. Three talks, two articles, two podcast/media appearances — not the numbers, but the habit held.',
    highlights: ['Orlando Code Camp, Atlanta JUG + ConnectTech talks', 'Virtual Coffee Podcast appearance', 'GEO writing series began'],
  },
  {
    year: 2025,
    title: 'The Speaking Year',
    description:
      '8 talks across the southeast circuit — DevNexus, 200OK, MagnoliaConf and more. 9 articles including the breakout GEO series. 2 projects shipped: DevelopingDvlpr and IsNerandoDoneYet, the Vue 3 rebuild of this tracker.',
    highlights: ['8/10 talks', '9/10 articles — GEO series broke out', '2 projects shipped', 'Tracker rebuilt in Vue 3'],
  },
  { year: 2026, title: '', description: '', highlights: [], fromData: true },
];

const implementations: ImplementationCard[] = [
  {
    version: 'v1',
    label: 'No build step required',
    name: 'HTML · CSS · JavaScript',
    description:
      'Where it began: in December 2021 fimion shipped a single HTML page with Tailwind and a public URL. This boilerplate keeps that spirit — one HTML file, one JS data object, three columns rendered straight from a literal array. No build step, no dependencies, just a browser and a commitment.',
    cta: 'View V1 Boilerplate',
    href: 'https://github.com/Nerajno/isnerandodoneyet-html',
  },
  {
    version: 'v2',
    label: 'Current stack',
    name: 'Vue 3 · Tailwind CSS',
    description:
      'The full rebuild, started in 2025. The flat-file format had served its purpose but couldn\'t scale to dark mode, typed data, or a component library. Pinia store, Vue Router, and Tailwind v4 — same three-column philosophy, modern infrastructure.',
    cta: 'View V2 Boilerplate',
    href: 'https://github.com/Nerajno/isnerandodoneyet-vue',
  },
  {
    version: 'Live',
    label: 'isnerandodoneyet.com',
    name: 'The Production Site',
    description:
      'The live tracker for Nerando\'s current year — Talks, Projects, and Articles tracked publicly against annual targets. Updated at year-start with commitments and checked throughout the year. This is the system in production, not a demo.',
    cta: 'View Current Progress',
    href: '/current',
    isLive: true,
  },
];

const recommendations: Recommendation[] = [
  {
    title: 'Close the projects gap.',
    body: 'Talks and articles have found their rhythm. Projects need tighter scope at commit time — a 10-goal target with no scoping discipline is the same as no target at all.',
  },
  {
    title: 'Automate milestone logging.',
    body: 'Every milestone currently requires a manual data edit. A GitHub Action or simple API hook that logs a talk accepted, an article published, or a project shipped — timestamped and committed automatically — would close the gap between doing the work and recording it.',
  },
  {
    title: 'Build a community forks showcase.',
    body: 'Two boilerplates exist. The next step is a gallery of who has forked and shipped their own version — turning a solo tracker into a community pattern.',
  },
];

/* ------------------------------------------------------------------ */
/* Derived values                                                      */
/* ------------------------------------------------------------------ */

const NUMBER_WORDS = [
  'zero', 'one', 'two', 'three', 'four', 'five',
  'six', 'seven', 'eight', 'nine', 'ten',
] as const;

const toWord = (n: number): string => NUMBER_WORDS[n] ?? String(n);

const isExternal = (href: string): boolean => /^https?:\/\//.test(href);

const progressStore = useProgressStore();
const currentYear = new Date().getFullYear();

/** One year's counts, read from years.ts. Media and hidden categories don't count here. */
const countsFor = (year: number): YearCounts => {
  const items = progressStore.getYearData(year)?.items ?? [];
  const completed = (title: string) => items.find((g) => g.title === title)?.completed ?? 0;
  return { talks: completed('Talks'), projects: completed('Projects'), articles: completed('Articles') };
};

const DISCIPLINES = ['Talks', 'Articles', 'Projects'];

/** A data-driven entry: "Two Goals Met" from the goals, the story from the year's notes. */
const fromData = (entry: TimelineEntry): TimelineEntry => {
  const yearData = progressStore.getYearData(entry.year);
  const goals = (yearData?.items ?? []).filter((g) => DISCIPLINES.includes(g.title));
  const met = goals.filter((g) => goalStanding(g).state !== 'behind').length;
  const metWord = toWord(met).replace(/^\w/, (c) => c.toUpperCase());
  return {
    ...entry,
    title: `${metWord} Goal${met === 1 ? '' : 's'} Met`,
    description: yearData?.notes ?? '',
    highlights: goals.map(
      (g) => `${g.completed}/${g.total} ${g.title.toLowerCase()} — ${goalStanding(g).label.toLowerCase()}`,
    ),
  };
};

/** Display order is newest-first; only years the record actually tracks. */
const timelineNewestFirst = computed(() =>
  timeline
    .filter((entry) => progressStore.getYearData(entry.year))
    .map((entry) => (entry.fromData ? fromData(entry) : entry))
    .reverse(),
);

const trackedYears = computed(() => progressStore.years.map((y) => y.year).sort((a, b) => a - b));
const firstYear = computed(() => trackedYears.value[0] ?? currentYear);

const totals = computed<YearCounts>(() =>
  trackedYears.value.reduce<YearCounts>((acc, year) => {
    const c = countsFor(year);
    return { talks: acc.talks + c.talks, projects: acc.projects + c.projects, articles: acc.articles + c.articles };
  }, { talks: 0, projects: 0, articles: 0 }),
);

const yearsActive = computed(() => trackedYears.value.length);

/** Forkable versions only — the live production site isn't a boilerplate. */
const boilerplateCount = computed(() => implementations.filter((i) => !i.isLive).length);

const disciplineCount = computed(() => Object.keys(totals.value).length);

const stats = computed<Stat[]>(() => [
  { value: String(yearsActive.value), label: 'Years Active' },
  { value: String(disciplineCount.value), label: 'Disciplines Tracked' },
  { value: String(boilerplateCount.value), label: 'Open-Source Boilerplates' },
  { value: String(totals.value.talks), label: 'Talks Given' },
  { value: String(totals.value.articles), label: 'Articles Published' },
  { value: String(totals.value.projects), label: 'Projects Shipped' },
]);
</script>

<template>
  <!-- Long words (the site's name) wrap when text is enlarged. -->
  <div class="[overflow-wrap:anywhere]">
    <header class="mb-12">
      <h1 class="m-0 text-3xl font-extrabold text-strong md:text-4xl">
        The History of IsNerandoDoneYet
      </h1>
      <p class="m-0 mt-2 text-sm font-bold text-strong">{{ firstYear }} – Present</p>
      <p class="m-0 mt-1 max-w-prose text-sm text-soft">
        A public accountability tracker for developers — tracking Talks, Projects, and Articles
        since {{ firstYear }}, across {{ toWord(boilerplateCount) }} tech stacks,
        {{ toWord(boilerplateCount) }} boilerplates, and {{ toWord(yearsActive) }} years of
        shipping in public.
      </p>
    </header>

    <!-- SECTION: Origin Story -->
    <section class="history-section" aria-labelledby="origin-heading">
      <p class="m-0 mb-2 text-xs font-semibold uppercase tracking-widest text-accent">My Villain Origin Story</p>
      <h2 id="origin-heading" class="history-heading">
        It started with a simple question. How is voluntelling good?
      </h2>
      <div class="max-w-[65ch] space-y-4 leading-relaxed">
        <p>
          Private goals are easy to abandon. When only you know the target, you can quietly move it —
          redefine "done," extend the deadline, or just stop counting. It's also way more fun when your
          friends make you back up all that talk of doing stuff.
        </p>
        <p>
          In December 2021 my friend
          <a href="https://github.com/fimion" class="text-accent underline underline-offset-2">fimion</a>
          got tired of hearing about my goals, voluntold me, and built the first version in a day:
          one HTML page asking "Is Nerando done yet?" with the answer in big letters — NO. A list of
          goals for 2022 and some Tailwind followed within hours. The hypothesis was simple: if the
          commitments are public, the cost of quitting goes up. A URL anybody can visit is a low-tech
          forcing function, and a place to practice failing in public.
        </p>
        <p>
          In April 2022 I took over the repo and started keeping the numbers myself. It stayed a flat
          file until 2025, when it outgrew that and I rebuilt it on Vue 3, Tailwind CSS and
          a typed data layer that could grow with the goals. Scope creep became a thing and a lesson
          learnt. The philosophy stayed identical: did you do the things you said you would do?
        </p>
        <p>
          {{ toWord(boilerplateCount).replace(/^\w/, (c) => c.toUpperCase()) }} boilerplates now
          exist so any developer can fork the system and run their own version — same structure,
          their own commitments.
        </p>
      </div>
    </section>

    <!-- SECTION: Timeline of Implementations -->
    <section class="history-section" aria-labelledby="timeline-heading">
      <h2 id="timeline-heading" class="history-heading">Timeline of Implementations</h2>

      <!-- `reversed` keeps the list semantics honest: newest year first. -->
      <ol reversed class="m-0 list-none space-y-10 border-l-2 border-surface p-0 pl-8">
        <li v-for="entry in timelineNewestFirst" :key="entry.year" class="relative">
          <!-- Marker: one filled slot, the board's own unit, centred on the 2px line. -->
          <span
            class="absolute top-1.5 left-[calc(-2rem-1px)] size-3 -translate-x-1/2 rounded-[2px] bg-accent ring-4 ring-surface"
            aria-hidden="true"
          ></span>

          <h3 class="m-0 mb-2 text-lg font-bold text-strong">
            <span class="mr-2 text-accent tabular-nums">{{ entry.year }}</span>
            {{ entry.title }}
          </h3>

          <!-- Description -->
          <p class="m-0 mb-4 max-w-[65ch] leading-relaxed">{{ entry.description }}</p>

          <!-- Highlights -->
          <ul class="m-0 flex list-none flex-wrap gap-2 p-0">
            <li
              v-for="h in entry.highlights"
              :key="h"
              class="text-xs px-3 py-1 rounded-full bg-surface-alt text-soft border border-surface"
            >
              {{ h }}
            </li>
          </ul>

          <!-- Screenshot slot hidden until real screenshots exist (#17). When they land:
            <img :src="entry.screenshot" :alt="`The ${entry.year} tracker — ${entry.title}`" class="w-full aspect-video rounded-xl object-cover" /> -->
        </li>
      </ol>
    </section>

    <!-- SECTION: Implementations -->
    <section class="history-section" aria-labelledby="implementations-heading">
      <h2 id="implementations-heading" class="history-heading">Implementations</h2>
      <p class="m-0 mb-8 max-w-[65ch] leading-relaxed">
        The tracker has taken {{ toWord(boilerplateCount) }} distinct forms, both open source and
        documented for anyone who wants to run the same system — plus the live site running today.
      </p>

      <ul class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <li
          v-for="impl in implementations"
          :key="impl.version"
          class="flex min-w-0 flex-col rounded-xl border border-surface bg-surface-card"
        >
          <!-- Screenshot slot hidden until real screenshots exist (#17). -->
          <!-- Card body -->
          <div class="p-6 flex flex-col flex-1">
            <div class="mb-3 flex flex-wrap items-center gap-2">
              <span class="text-xs font-bold uppercase tracking-widest bg-surface-alt text-body px-2 py-0.5 rounded-full">
                {{ impl.version }}
              </span>
              <span class="min-w-0 text-xs text-soft">{{ impl.label }}</span>
            </div>
            <h3 class="text-lg font-bold text-strong mb-2">{{ impl.name }}</h3>
            <p class="text-sm text-soft leading-relaxed mb-6 flex-1">{{ impl.description }}</p>

            <!--
              Internal hrefs render as <router-link> so /current is a client-side
              navigation instead of a full page reload.
            -->
            <component
              :is="isExternal(impl.href) ? 'a' : 'router-link'"
              v-bind="isExternal(impl.href)
                ? { href: impl.href, target: '_blank', rel: 'noopener noreferrer' }
                : { to: impl.href }"
              :class="[
                'inline-flex min-h-[44px] items-center justify-center px-4 py-2.5 border-2 border-strong text-center',
                'text-strong text-sm font-semibold rounded-xl transition-colors',
                'hover:bg-strong hover:text-surface',
              ]"
            >
              <span>{{ impl.cta }}</span>
              <span v-if="isExternal(impl.href)" class="sr-only"> (opens in a new tab)</span>
            </component>
          </div>
        </li>
      </ul>
    </section>

    <!-- SECTION: Key Outcomes & Stats -->
    <section class="history-section" aria-labelledby="stats-heading">
      <h2 id="stats-heading" class="history-heading">Key Outcomes</h2>
      <!-- Same ruled list as "Across the record" in Archives. -->
      <dl class="m-0 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="stat in stats"
          :key="stat.label"
          class="flex items-baseline justify-between gap-4 border-t border-surface pt-3"
        >
          <dt class="text-sm text-soft">{{ stat.label }}</dt>
          <dd class="m-0 text-lg font-bold text-strong tabular-nums">{{ stat.value }}</dd>
        </div>
      </dl>
    </section>

    <!-- SECTION: Recommendations / What's Next -->
    <section class="history-section" aria-labelledby="recommendations-heading">
      <h2 id="recommendations-heading" class="history-heading">What the history recommends.</h2>
      <p class="m-0 mb-6 max-w-[65ch] leading-relaxed">
        {{ toWord(yearsActive).replace(/^\w/, (c) => c.toUpperCase()) }} years of data surfaces
        patterns. These are the {{ toWord(recommendations.length) }} things the record says to do next.
      </p>

      <ul class="m-0 mb-10 max-w-[65ch] list-none divide-y divide-surface border-y border-surface p-0">
        <li v-for="rec in recommendations" :key="rec.title" class="py-4">
          <h3 class="m-0 mb-1 text-base font-bold text-strong">{{ rec.title }}</h3>
          <p class="m-0 text-sm leading-relaxed">{{ rec.body }}</p>
        </li>
      </ul>

      <router-link
        to="/current"
        class="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-6 py-3 font-semibold text-surface transition-colors hover:bg-accent-hover hover:text-surface"
      >
        See Current Progress
        <span aria-hidden="true">→</span>
      </router-link>
    </section>
  </div>
</template>

<style scoped>
@reference "../style.css";

.history-section {
  @apply mb-14 border-t border-surface pt-10;
}
.history-heading {
  @apply m-0 mb-6 max-w-[40ch] text-2xl font-bold text-strong;
  text-wrap: balance;
}
</style>
