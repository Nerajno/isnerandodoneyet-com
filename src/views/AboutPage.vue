<script setup lang="ts">
import { computed } from 'vue';
import { useReveal } from '../composables/useReveal';
import { useProgressStore } from '../stores/progress';
import { daysLeftInYear, daysLeftLabel, goalStanding, recordFacts, summarizeYear } from '../utils/goals';
import { yearAnswer } from '../utils/answers';
import BuildPrompt from '../components/BuildPrompt.vue';
import GoalTally from '../components/goals/GoalTally.vue';
import GoalStatus from '../components/goals/GoalStatus.vue';

useReveal();

// Every number on this page comes from src/data/years.ts, so the copy can't drift from the record.
const progressStore = useProgressStore();
const facts = computed(() => recordFacts(progressStore.years));

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const yearsWord = computed(() => {
  const word = NUMBER_WORDS[facts.value.years] ?? String(facts.value.years);
  return word.charAt(0).toUpperCase() + word.slice(1);
});

/** The latest tracked year, with its per-category counts. */
const latest = computed(() => {
  const year = [...progressStore.years].sort((a, b) => b.year - a.year)[0];
  const count = (title: string) => year.items.find((g) => g.title === title)?.completed ?? 0;
  const talks = count('Talks');
  const articles = count('Articles');
  const projects = count('Projects');
  return {
    year: year.year,
    inProgress: year.year === new Date().getFullYear(),
    shipped: talks + articles + projects,
    talks,
    articles,
    projects,
  };
});

// Straight answers (#30): question-shaped headings with short, quotable answers,
// all from the data. Shown only while a year is in progress. "Is Nerando done yet?"
// is answered by the opening section, so it isn't repeated here.
const thisYear = new Date().getFullYear();
const currentData = computed(() => progressStore.getYearData(thisYear));
/**
 * The opening answer. The year in progress reads "Yes." / "Not yet."; if no
 * current year is tracked yet, the latest year answers with its goals met.
 */
const verdict = computed(() => {
  const data = currentData.value?.items.length
    ? currentData.value
    : [...progressStore.years].sort((a, b) => b.year - a.year).find((y) => y.items.length);
  if (!data) return null;
  const current = data.year === thisYear;
  const { met, goals } = summarizeYear(data.items, data.year);
  return {
    year: data.year,
    current,
    goals: data.items,
    answer: current ? (met === goals ? 'Yes.' : 'Not yet.') : `${met} of ${goals} goals met in ${data.year}.`,
    sentence: yearAnswer(data, current),
    daysLeft: current ? daysLeftInYear(data.year) : null,
  };
});

const answers = computed(() => {
  const data = currentData.value;
  if (!data || !data.items.length) return null;
  const targets = data.items.map((g) => `${g.total} ${g.title.toLowerCase()}`);
  const targetList = targets.length > 1 ? `${targets.slice(0, -1).join(', ')} and ${targets[targets.length - 1]}` : targets[0];
  const logged = progressStore.years.reduce((sum, y) => sum + y.updates.length, 0);
  const firstYear = Math.min(...progressStore.years.map((y) => y.year));
  return {
    counts: `A year is done when every goal reaches its target. For ${data.year} that's ${targetList}. Going past a target still counts as met; falling short on any one means the year isn't done.`,
    proof: `Every item on the record links to public proof: the talk's event or slides, the published article, or the project itself. All ${logged} items logged since ${firstYear} have one.`,
  };
});

const whyPoints: { title: string; body: string }[] = [
  {
    title: 'Visibility creates accountability.',
    body: 'A goal that lives in a private note can be quietly edited. A goal that lives on a public URL cannot. I am mostly doing this for me.',
  },
  {
    title: 'Progress shared builds community.',
    body: 'Sharing the journey — not just the wins — invites collaboration, external insights, and honest conversation.',
  },
  {
    title: 'It creates a record worth having.',
    body: 'Year over year, this tracker becomes a portfolio of output: proof of consistency, not just capability. Sometimes you just have to keep showing up.',
  },
];
</script>

<template>
  <div>

    <div class="max-w-4xl mx-auto px-6">

    <!-- The answer first: the site's question, answered from the data before anything else. -->
    <section v-if="verdict" class="pt-6 pb-14" aria-labelledby="verdict-heading">
      <h1 id="verdict-heading" class="m-0 font-heading text-4xl md:text-6xl font-extrabold leading-[1.05] tracking-[-0.02em] text-strong text-balance">
        Is Nerando done yet?
        <span class="block text-accent">{{ verdict.answer }}</span>
      </h1>
      <p class="m-0 mt-5 max-w-prose text-soft leading-relaxed">
        {{ verdict.sentence }}
        <!-- The prerendered count is from build day; the browser shows today's (#54). -->
        <template v-if="verdict.daysLeft !== null">
          <strong class="font-bold text-strong" data-allow-mismatch="text">{{ daysLeftLabel(verdict.daysLeft) }}.</strong>
        </template>
      </p>

      <ul class="mt-8 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-3 list-none p-0">
        <li v-for="goal in verdict.goals" :key="goal.category" class="border-t border-surface-strong pt-4">
          <div class="mb-3 flex items-baseline justify-between gap-3">
            <span class="font-semibold text-strong">{{ goal.title }}</span>
            <span class="tabular-nums text-sm text-soft">
              <span class="font-bold text-strong">{{ goal.completed }}</span> of {{ goal.total }}
            </span>
          </div>
          <GoalTally :total="goal.total" :completed="goal.completed" />
          <div class="mt-3"><GoalStatus :standing="goalStanding(goal)" /></div>
        </li>
      </ul>

      <router-link
        :to="verdict.current ? '/current' : `/year/${verdict.year}`"
        class="mt-8 inline-block px-6 py-3 bg-accent hover:bg-accent-hover text-surface font-semibold rounded-xl transition-colors"
      >
        See every item on the {{ verdict.year }} board
      </router-link>
    </section>

    <!-- What this is -->
    <p class="text-lg text-soft max-w-2xl leading-relaxed mb-12">
      <strong class="text-strong">Progress, made public.</strong> IsNerandoDoneYet is my current personal accountability system built as an example for developers
      who believe that showing your work is just as important as doing it. This is also what happens when people voluntell you.
    </p>

    <!-- Divider -->
    <hr class="border-surface mb-16" />

    <!-- The Problem -->
    <section class="mb-16" aria-labelledby="problem-heading" data-reveal>
      <span class="text-xs font-semibold uppercase tracking-widest text-accent mb-2 block">The Problem</span>
      <h2 id="problem-heading" class="text-3xl font-bold text-strong mb-4 font-heading">
        Most new years goals don't survive February.
      </h2>
      <p class="text-soft leading-relaxed mb-4">
        Developers are exceptionally good at setting goals. The roadmap gets written, the yearly
        targets get committed to, and then — quietly — they get forgotten… see imposter syndrome and life-ing. Not from lack of
        ambition, but from lack of visibility.
      </p>
      <p class="text-soft leading-relaxed">
        Private goals are easy to abandon. There's no friction, no witness, no record. When no one
        is watching, the cost of giving up is zero.
      </p>
    </section>

    <!-- What This Is -->
    <section class="mb-16 bg-surface-card rounded-2xl p-10 shadow border border-surface" aria-labelledby="what-heading" data-reveal>
      <h2 id="what-heading" class="text-3xl font-bold text-strong mb-4 font-heading">
        One question. One answer. Updated live.
      </h2>
      <p class="text-soft leading-relaxed mb-6">
        This site is a live, public record of yearly goals across three disciplines: <strong class="text-strong">talks</strong>,
        <strong class="text-strong">projects</strong>, and
        <strong class="text-strong">articles</strong>. Each goal is tracked, each
        milestone is logged, and the whole thing is visible to anyone who asks the question.
      </p>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
        <div class="bg-surface-alt rounded-xl p-6">
          <div class="text-3xl font-bold text-accent mb-1">Talks</div>
          <p class="text-sm text-soft">Conferences, meetups, and workshops — where ideas go public.</p>
        </div>
        <div class="bg-surface-alt rounded-xl p-6">
          <div class="text-3xl font-bold text-accent mb-1">Projects</div>
          <p class="text-sm text-soft">Software shipped — not planned, not started. Shipped.</p>
        </div>
        <div class="bg-surface-alt rounded-xl p-6">
          <div class="text-3xl font-bold text-accent mb-1">Articles</div>
          <p class="text-sm text-soft">Writing that documents the learning, not just the outcomes.</p>
        </div>
      </div>
    </section>

    <!-- Why Public Accountability Works -->
    <section class="mb-16" aria-labelledby="why-heading" data-reveal>
      <h2 id="why-heading" class="text-3xl font-bold text-strong mb-4 font-heading">
        Public commitments carry weight.
      </h2>
      <p class="text-soft leading-relaxed mb-8">
        When progress is visible, accountability is real. This isn't about performance or
        optics — it's about creating a system where follow-through has an audience, and that
        audience creates just enough friction to keep moving.
      </p>
      <div class="space-y-4">
        <div v-for="point in whyPoints" :key="point.title"
          class="flex items-start gap-4 bg-surface-card rounded-xl p-5 shadow-sm border border-surface">
          <span class="mt-1 h-3 w-3 flex-shrink-0 rounded-full bg-accent" aria-hidden="true"></span>
          <div>
            <p class="font-semibold text-strong">{{ point.title }}</p>
            <p class="text-sm text-soft mt-1">{{ point.body }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Philosophy -->
    <section class="dark mb-16 bg-surface-alt border border-surface rounded-2xl p-10 text-strong" aria-labelledby="philosophy-heading" data-reveal>
      <span class="text-xs font-semibold uppercase tracking-widest text-accent mb-2 block">The Philosophy</span>
      <h2 id="philosophy-heading" class="text-3xl font-bold mb-8 font-heading">Three rules. No exceptions.</h2>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
        <div>
          <p class="text-4xl font-black text-accent mb-2">01</p>
          <p class="font-semibold text-lg mb-1">Build in public.</p>
          <p class="text-sm text-muted">Progress shared is progress protected. It's not supposed to be perfect.</p>
        </div>
        <div>
          <p class="text-4xl font-black text-accent mb-2">02</p>
          <p class="font-semibold text-lg mb-1">Measure what matters.</p>
          <p class="text-sm text-muted">Track output, not effort. Consistent shipping compounds into competency.</p>
        </div>
        <div>
          <p class="text-4xl font-black text-accent mb-2">03</p>
          <p class="font-semibold text-lg mb-1">Ship. Reflect. Sharpen.</p>
          <p class="text-sm text-muted">Each year ends with a review, not a resolution.</p>
        </div>
      </div>
    </section>

    <!-- Straight answers: question-shaped headings for answer engines and readers alike (#30) -->
    <section v-if="answers" class="mb-16" aria-labelledby="answers-heading" data-reveal>
      <h2 id="answers-heading" class="text-3xl font-bold text-strong mb-8 font-heading">Straight answers.</h2>
      <div class="space-y-8">
        <div>
          <h3 class="text-xl font-bold text-strong mb-2">What counts as done?</h3>
          <p class="text-soft leading-relaxed mb-0">{{ answers.counts }}</p>
        </div>
        <div>
          <h3 class="text-xl font-bold text-strong mb-2">How is progress proven?</h3>
          <p class="text-soft leading-relaxed mb-0">{{ answers.proof }}</p>
        </div>
      </div>
    </section>

    <!-- The History -->
    <section class="mb-16" aria-labelledby="history-heading" data-reveal>
      <h2 id="history-heading" class="text-3xl font-bold text-strong mb-4 font-heading">
        {{ yearsWord }} years of shipping in public ~ ish.
      </h2>
      <p class="text-soft leading-relaxed mb-8 max-w-2xl">
        What started in 2021 as a one-page prank by fimion — a single HTML file and a list of goals — has grown into a full Vue 3
        application, two open-source boilerplates, and a living record of talks given, projects
        shipped, and articles published — year over year, gaps included.
      </p>

      <!-- Snapshot cards -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
        <div class="bg-surface-card rounded-xl p-6 shadow-sm border border-surface">
          <p class="text-2xl font-black text-accent mb-1">2021</p>
          <p class="font-semibold text-strong mb-1">The first tracker.</p>
          <p class="text-sm text-soft">fimion voluntold me with a plain HTML page, a goal list, and a public URL (in a then crappy version of Tailwind CSS). The answer was NO.</p>
        </div>
        <div class="bg-surface-card rounded-xl p-6 shadow-sm border border-surface">
          <p class="text-2xl font-black text-accent mb-1">2025</p>
          <p class="font-semibold text-strong mb-1">The rebuild.</p>
          <p class="text-sm text-soft">Vue 3, Tailwind, and Pinia replaced the static file. The tracker became a product.</p>
        </div>
        <div class="bg-surface-card rounded-xl p-6 shadow-sm border border-surface">
          <p class="text-2xl font-black text-accent mb-1">{{ latest.year }}</p>
          <p class="font-semibold text-strong mb-1">{{ latest.shipped }} shipped{{ latest.inProgress ? ' so far' : '' }}.</p>
          <p class="text-sm text-soft">{{ latest.talks }} talks, {{ latest.articles }} articles, {{ latest.projects }} projects.</p>
        </div>
      </div>

      <!-- Recommendations teaser -->
      <div class="bg-surface-alt rounded-2xl p-8 border border-surface">
        <p class="text-xs font-semibold uppercase tracking-widest text-accent mb-3">What the history shows</p>
        <ul class="space-y-3 mb-6">
          <li class="flex items-start gap-3 text-sm text-body">
            <span class="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-accent" aria-hidden="true"></span>
            Public goals keep the record honest: {{ facts.met }} of {{ facts.goals }} yearly goals met, and every miss is still on the page.
          </li>
          <li class="flex items-start gap-3 text-sm text-body">
            <span class="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-accent" aria-hidden="true"></span>
            Talks and articles compound — earlier years created the reputation that filled later calendars.
          </li>
          <li class="flex items-start gap-3 text-sm text-body">
            <span class="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-accent" aria-hidden="true"></span>
            Projects are the hardest category — scope and MVP discipline is the unlock for 2026.
          </li>
          <li class="flex items-start gap-3 text-sm text-body">
            <span class="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-accent" aria-hidden="true"></span>
            The tracker itself became a project worth shipping — two boilerplates and a prompt now let others do the same.
          </li>
        </ul>
        <router-link
          to="/history"
          class="inline-flex items-center gap-2 px-6 py-3 border-2 border-accent text-accent font-semibold rounded-xl hover:bg-accent-hover hover:text-surface transition-colors text-sm"
        >
          View the full history →
        </router-link>
      </div>
    </section>

    <!-- Resources & Boilerplate -->
    <section class="mb-16 border-t border-surface pt-16" aria-labelledby="resources-heading" data-reveal>
      <h2 id="resources-heading" class="text-3xl font-bold text-strong mb-4 font-heading">
        Build your own version.
      </h2>
      <p class="text-soft leading-relaxed mb-10 max-w-2xl">
        This project is open to fork and adapt, in three ways: a boilerplate with no build step, a
        Vue 3 boilerplate, or a prompt that has your AI coding assistant build one around your own goals.
      </p>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">

        <!-- Version 1: HTML/CSS/JS -->
        <div class="bg-surface-card rounded-2xl p-8 shadow border border-surface flex flex-col">
          <div class="flex flex-col items-start gap-2 mb-3">
            <h3 class="text-xl font-bold text-strong m-0">HTML · CSS · JavaScript</h3>
            <span class="text-xs font-bold bg-surface-alt text-soft px-3 py-1 rounded-full whitespace-nowrap">Version 1</span>
          </div>
          <p class="text-sm text-soft mb-6 leading-relaxed">
            No build step required: the simplest entry point. Update your data in a single JS file, deploy anywhere —
            GitHub Pages, Netlify, or just open it in a browser.
          </p>
          <ul class="space-y-2 mb-8 text-sm text-soft">
            <li class="flex items-start gap-2"><svg class="mt-[0.3em] size-3.5 shrink-0 text-accent" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 3 5 5-5 5" stroke-linecap="round" stroke-linejoin="round" /></svg> <span><code class="font-mono bg-surface-alt px-1 rounded">data.js</code> — edit your goals here, no config needed</span></li>
            <li class="flex items-start gap-2"><svg class="mt-[0.3em] size-3.5 shrink-0 text-accent" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 3 5 5-5 5" stroke-linecap="round" stroke-linejoin="round" /></svg> <span>CSS custom properties for light/dark mode out of the box</span></li>
            <li class="flex items-start gap-2"><svg class="mt-[0.3em] size-3.5 shrink-0 text-accent" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 3 5 5-5 5" stroke-linecap="round" stroke-linejoin="round" /></svg> <span>localStorage for checkbox state persistence</span></li>
            <li class="flex items-start gap-2"><svg class="mt-[0.3em] size-3.5 shrink-0 text-accent" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 3 5 5-5 5" stroke-linecap="round" stroke-linejoin="round" /></svg> <span>README template covering setup, data updates, and deployment</span></li>
          </ul>
          <a
            href="https://github.com/Nerajno/isnerandodoneyet-html"
            aria-label="View on GitHub: HTML boilerplate"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-auto inline-flex items-center justify-center gap-2 px-6 py-3 border-2 border-strong text-strong font-semibold rounded-xl hover:bg-strong hover:text-surface transition-colors"
          >
            <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path fill-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.92.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clip-rule="evenodd" />
            </svg>
            View on GitHub
          </a>
        </div>

        <!-- Version 2: Vue 3 + Tailwind -->
        <div class="bg-surface-card rounded-2xl p-8 shadow border border-surface flex flex-col">
          <div class="flex flex-col items-start gap-2 mb-3">
            <h3 class="text-xl font-bold text-strong m-0">Vue 3 · Tailwind CSS</h3>
            <span class="text-xs font-bold bg-accent-2-soft text-accent-2 px-3 py-1 rounded-full whitespace-nowrap">Version 2</span>
          </div>
          <p class="text-sm text-soft mb-6 leading-relaxed">
            Recommended for Vue teams: the full-featured version. Pinia for state, Vue Router, typed data layer, and Tailwind v4 —
            structured to scale as your tracker grows.
          </p>
          <ul class="space-y-2 mb-8 text-sm text-soft">
            <li class="flex items-start gap-2"><svg class="mt-[0.3em] size-3.5 shrink-0 text-accent" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 3 5 5-5 5" stroke-linecap="round" stroke-linejoin="round" /></svg> <span>Vite + Vue 3 + TypeScript with interfaces pre-built</span></li>
            <li class="flex items-start gap-2"><svg class="mt-[0.3em] size-3.5 shrink-0 text-accent" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 3 5 5-5 5" stroke-linecap="round" stroke-linejoin="round" /></svg> <span>Pinia store — add years, categories, and updates in one file</span></li>
            <li class="flex items-start gap-2"><svg class="mt-[0.3em] size-3.5 shrink-0 text-accent" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 3 5 5-5 5" stroke-linecap="round" stroke-linejoin="round" /></svg> <span>Dark mode, composables, and router included out of the box</span></li>
            <li class="flex items-start gap-2"><svg class="mt-[0.3em] size-3.5 shrink-0 text-accent" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 3 5 5-5 5" stroke-linecap="round" stroke-linejoin="round" /></svg> <span>README covers forking, adding years, updating the store, and deployment</span></li>
          </ul>
          <a
            href="https://github.com/Nerajno/isnerandodoneyet-vue"
            aria-label="View on GitHub: Vue boilerplate"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-accent hover:bg-accent-hover text-surface font-semibold rounded-xl transition-colors shadow"
          >
            <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path fill-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.92.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clip-rule="evenodd" />
            </svg>
            View on GitHub
          </a>
        </div>

      </div>

      <!-- Version 3: start from a prompt -->
      <div class="mt-8 bg-surface-card rounded-2xl p-8 shadow border border-surface" role="group" aria-labelledby="prompt-version-heading">
        <div class="flex flex-col items-start gap-2 mb-3">
          <h3 id="prompt-version-heading" class="text-xl font-bold text-strong m-0">Start from a prompt</h3>
          <span class="text-xs font-bold bg-surface-alt text-soft px-3 py-1 rounded-full whitespace-nowrap">Version 3</span>
        </div>
        <p class="text-sm text-soft mb-8 leading-relaxed max-w-2xl">
          Any stack, built by your AI assistant. Fill in your name and this year's goals, copy the prompt, and paste it into Claude Code,
          Cursor or any AI coding assistant. It asks which stack you want, then builds a tracker that
          follows the same rules as this one: every item linked, every gap visible.
        </p>
        <BuildPrompt />
      </div>
    </section>

    <!-- CTA -->
    <section class="text-center py-12" aria-labelledby="cta-heading" data-reveal>
      <h2 id="cta-heading" class="text-2xl font-bold text-strong mb-4 font-heading">
        See where things stand right now.
      </h2>
      <p class="text-soft mb-8">
        The current year's progress is live and updated as milestones are hit.
      </p>
      <router-link
        to="/current"
        class="inline-block px-8 py-4 bg-accent hover:bg-accent-hover text-surface font-semibold rounded-xl transition-colors shadow"
      >
        View Current Progress
      </router-link>
    </section>

    </div><!-- end max-w-4xl -->
  </div>
</template>

