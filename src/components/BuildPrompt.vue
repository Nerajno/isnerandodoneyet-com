<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue';
import { buildPrompt, defaultGoals, type PromptGoal } from '../data/buildPrompt';

const MAX_GOALS = 6;

/** A goal row with a stable id, so rows keep identity (and focus) when one is removed. */
interface GoalRow extends PromptGoal {
  id: number;
}

let nextId = 0;
const name = ref('');
const goals = reactive<GoalRow[]>(defaultGoals.map((g) => ({ ...g, id: nextId++ })));
const year = new Date().getFullYear();

const prompt = computed(() => buildPrompt({ name: name.value, year, goals }));

// ── Goal rows ─────────────────────────────────────────────────────
const categoryEls = new Map<number, HTMLInputElement>();
const removeEls = new Map<number, HTMLButtonElement>();
const addEl = ref<HTMLButtonElement | null>(null);

async function addGoal() {
  if (goals.length >= MAX_GOALS) return;
  const id = nextId++;
  goals.push({ id, category: '', target: 10 });
  await nextTick();
  categoryEls.get(id)?.focus();
}

/** Keep keyboard focus in the list: the next row's remove button, else the previous row's category. */
async function removeGoal(i: number) {
  goals.splice(i, 1);
  await nextTick();
  const next = goals[i];
  const prev = goals[i - 1];
  if (next && goals.length > 1) removeEls.get(next.id)?.focus();
  else if (prev) categoryEls.get(prev.id)?.focus();
  else if (next) categoryEls.get(next.id)?.focus();
  else addEl.value?.focus();
}

/** Clamp to 1–99 and write the result back, so the field never shows a different number than the prompt. */
function setTarget(i: number, el: HTMLInputElement) {
  const n = Math.round(Number(el.value));
  goals[i].target = Number.isFinite(n) ? Math.min(Math.max(n, 1), 99) : 1;
  el.value = String(goals[i].target);
}

// ── Copy ──────────────────────────────────────────────────────────
type CopyState = 'idle' | 'copied' | 'manual';
const copyState = ref<CopyState>('idle');
const promptEl = ref<HTMLElement | null>(null);
let resetTimer: ReturnType<typeof setTimeout> | undefined;

function selectPrompt() {
  const el = promptEl.value;
  if (!el) return;
  const range = document.createRange();
  range.selectNodeContents(el);
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
}

async function copyPrompt() {
  clearTimeout(resetTimer);
  try {
    await navigator.clipboard.writeText(prompt.value);
    copyState.value = 'copied';
  } catch {
    // Clipboard blocked: select the text so the visitor can copy it themselves.
    selectPrompt();
    copyState.value = 'manual';
  }
  resetTimer = setTimeout(() => (copyState.value = 'idle'), 4000);
}

const copyLabel = computed(() => (copyState.value === 'copied' ? 'Copied' : 'Copy prompt'));
const statusText = computed(() =>
  copyState.value === 'copied'
    ? 'Prompt copied. Paste it into your AI coding assistant.'
    : copyState.value === 'manual'
      ? 'Copy is blocked here. The prompt is selected: press Ctrl+C or Cmd+C.'
      : ''
);
</script>

<template>
  <div class="build-prompt">
    <!-- Personalize -->
    <form class="bp-form" aria-labelledby="bp-form-heading" @submit.prevent>
      <h4 id="bp-form-heading" class="bp-label-strong">Make it yours</h4>

      <label class="bp-field">
        <span class="bp-label">Your name</span>
        <input v-model="name" type="text" class="bp-input" placeholder="e.g. Ada" autocomplete="given-name" maxlength="40" />
      </label>

      <fieldset class="bp-goals">
        <legend class="bp-label">Goals for {{ year }}</legend>
        <div v-for="(goal, i) in goals" :key="goal.id" class="bp-goal-row">
          <input
            :ref="(el) => (el ? categoryEls.set(goal.id, el as HTMLInputElement) : categoryEls.delete(goal.id))"
            v-model="goal.category"
            type="text"
            class="bp-input"
            :aria-label="`Goal ${i + 1} category`"
            placeholder="Category"
            maxlength="24"
          />
          <input
            :value="goal.target"
            type="number"
            min="1"
            max="99"
            inputmode="numeric"
            class="bp-input bp-target"
            :aria-label="`Goal ${i + 1} target`"
            @change="setTarget(i, $event.target as HTMLInputElement)"
          />
          <button
            :ref="(el) => (el ? removeEls.set(goal.id, el as HTMLButtonElement) : removeEls.delete(goal.id))"
            type="button"
            class="bp-icon-btn"
            :aria-label="`Remove ${goal.category || `goal ${i + 1}`}`"
            :disabled="goals.length === 1"
            @click="removeGoal(i)"
          >
            <svg class="size-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" stroke-linecap="round" />
            </svg>
          </button>
        </div>
        <button v-if="goals.length < MAX_GOALS" ref="addEl" type="button" class="bp-add" @click="addGoal">
          <svg class="size-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <path d="M8 3v10M3 8h10" stroke-linecap="round" />
          </svg>
          Add a goal
        </button>
        <p v-else class="bp-max">Up to {{ MAX_GOALS }} goals.</p>
      </fieldset>
    </form>

    <!-- The prompt -->
    <div class="bp-output">
      <div class="bp-output-head">
        <h4 id="bp-prompt-heading" class="bp-label-strong">The prompt</h4>
        <button type="button" class="bp-copy" :class="{ 'is-copied': copyState === 'copied' }" @click="copyPrompt">
          <svg v-if="copyState === 'copied'" class="size-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="m3.5 8.5 3 3 6-7" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <svg v-else class="size-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <rect x="5" y="5" width="8.5" height="8.5" rx="1.5" />
            <path d="M3 10.5V3.5A1 1 0 0 1 4 2.5h7" stroke-linecap="round" />
          </svg>
          {{ copyLabel }}
        </button>
      </div>
      <!-- A named, focusable region so keyboard users can scroll the prompt. -->
      <pre
        ref="promptEl"
        class="bp-prompt"
        tabindex="0"
        role="region"
        aria-labelledby="bp-prompt-heading"
      >{{ prompt }}</pre>
      <p class="bp-status" role="status" aria-live="polite">{{ statusText }}</p>
    </div>
  </div>
</template>

<style scoped>
@reference "../style.css";

.build-prompt {
  @apply grid gap-8 lg:grid-cols-[18rem_1fr];
}

.bp-label {
  @apply text-xs font-medium text-soft;
}
.bp-label-strong {
  @apply m-0 text-sm font-bold text-strong;
}

.bp-form {
  @apply flex flex-col gap-5;
}
.bp-field {
  @apply flex flex-col gap-1.5;
}

.bp-input {
  @apply w-full min-w-0 rounded-md border border-surface-strong bg-surface px-3 text-sm text-strong;
  min-height: 44px;
}
.bp-input::placeholder {
  color: var(--text-muted);
}
.bp-input:focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 1px;
}

.bp-goals {
  @apply m-0 flex flex-col gap-2 border-0 p-0;
}
.bp-goals legend {
  @apply mb-1.5 p-0;
}
.bp-goal-row {
  @apply grid items-center gap-2;
  grid-template-columns: 1fr 4.5rem 44px;
}
.bp-target {
  font-variant-numeric: tabular-nums;
}

.bp-icon-btn {
  @apply flex items-center justify-center rounded-md text-soft transition-colors hover:bg-surface-alt hover:text-strong;
  @apply disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent;
  width: 44px;
  height: 44px;
}

.bp-max {
  @apply m-0 py-3 text-xs text-soft;
}

.bp-add {
  @apply inline-flex items-center gap-1.5 self-start rounded-md px-2 text-sm font-medium text-accent hover:bg-surface-alt;
  min-height: 44px;
}

.bp-output {
  @apply flex min-w-0 flex-col gap-3;
}
.bp-output-head {
  @apply flex items-center justify-between gap-4;
}

.bp-copy {
  @apply inline-flex items-center gap-2 rounded-lg bg-accent px-4 text-sm font-bold text-surface transition-colors hover:bg-accent-hover;
  min-height: 44px;
}
.bp-copy.is-copied {
  @apply bg-strong;
}

.bp-prompt {
  @apply m-0 overflow-auto rounded-xl border border-surface bg-surface-alt p-5 text-[0.8rem] leading-relaxed text-body;
  max-height: 26rem;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: var(--font-mono);
}
.bp-prompt:focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
}

.bp-status {
  @apply m-0 min-h-[1.25rem] text-xs text-soft;
}
</style>
