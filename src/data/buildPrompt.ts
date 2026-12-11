// The "start from a prompt" version of IsNerandoDoneYet.
// Edit the wording here; BuildPrompt.vue only renders and copies it.

export interface PromptGoal {
  category: string;
  target: number;
}

export interface PromptInput {
  name: string;
  year: number;
  goals: PromptGoal[];
}

export const defaultGoals: PromptGoal[] = [
  { category: 'Talks', target: 10 },
  { category: 'Projects', target: 10 },
  { category: 'Articles', target: 10 },
];

export function buildPrompt({ name, year, goals }: PromptInput): string {
  const who = name.trim() || '[your name]';
  const goalLines = goals
    .filter((g) => g.category.trim())
    .map((g) => `  - ${g.category.trim()}: ${g.target}`)
    .join('\n');

  return `Help me build a public accountability tracker: a small website that shows, in public, how I'm doing against this year's goals. It's modeled on isnerandodoneyet.com.

About me
- Name: ${who}
- Goals for ${year}:
${goalLines || '  - [add at least one goal, e.g. Talks: 10]'}

Before writing any code
1. Ask me which stack I want (for example plain HTML/CSS/JS with no build step, Vue, React or Astro) and where I'll deploy it. If I have no preference, suggest plain HTML/CSS/JS.
2. Propose the file structure and wait for my OK.

What to build
- One data file I edit by hand. Each year lists its goals (category and target) and a log of finished items. Every item has a date, a title, its category, and a link to proof: a talk page, blog post, repo or live site.
- A current-year page that answers "Is ${who} done yet?" in plain words, then shows each goal's standing: the count against its target, a progress marker, and a status (met, N to go, or N past the goal).
- Answer yes only when every goal is met. Otherwise say no, and name the goals still open.
- Never blend the goals into one overall percentage. A gap in one goal must stay visible.
- Show real counts even past the target, for example 16/10.
- A list of every logged item, newest first, each linking to its source.
- An archive page with one row per year, and a page for each past year.
- Light and dark themes that follow the system setting, with a toggle.

Rules
- An item without a link doesn't count toward its goal. List it, marked "missing a source".
- Compute every count and total from the data file; never type a count or total by hand.
- Meet WCAG 2.2 AA: real contrast, keyboard access, visible focus, and status never shown by colour alone.
- Keep it small and light on dependencies. Include a README that explains how to log an item, start a new year and deploy.

Start by asking me the stack question.`;
}
