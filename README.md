# Is Nerando Done Yet? – Progress Tracker

[![CI](https://github.com/Nerajno/isnerandodoneyet-com/actions/workflows/ci.yml/badge.svg)](https://github.com/Nerajno/isnerandodoneyet-com/actions/workflows/ci.yml)

A public accountability dashboard for tracking yearly goals — Talks, Projects, and Articles. Built as a learning resource for beginner-to-intermediate developers to study real-world Vue 3 patterns in a production-style app.

> **The philosophy:** Build in public. Measure shipped output, not effort. Reflect annually.

## Live Demo
<!-- TODO: Add screenshot(s) here -->
[isnerandodoneyet.com](https://isnerandodoneyet.com)

## What You Can Learn From This Project

This codebase demonstrates patterns you'll use in real Vue apps:

| Pattern | Where to Find It |
|---|---|
| Pinia state management | `src/stores/progress.ts`, `src/stores/theme.ts` |
| Vue Router with lazy loading | `src/router/index.ts` |
| Composables (reusable logic) | `src/composables/` |
| TypeScript interfaces & types | `src/types/index.ts` |
| Dark mode with Pinia + Tailwind CSS | `src/stores/theme.ts`, `AppHeader.vue` |
| Design tokens wired into Tailwind v4 | `src/style.css` (tokens from `@nerajno/dialects`) |
| Accessible HTML (ARIA, skip link) | `src/App.vue`, all view files |
| Accessible tabs, kept in the URL | `src/components/goals/YearBoard.vue` |
| Motion that respects `prefers-reduced-motion` | `src/style.css`, `src/components/goals/GoalTally.vue` |
| Prerendering a Vue app to static HTML | `src/entry-server.ts`, `scripts/prerender.mjs` |
| Dynamic route params (`/year/:year`) | `src/router/index.ts`, `src/views/YearPage.vue` |

## Features
- One column per goal (Talks, Projects, Articles), with a tally of filled and open slots
- Every shipped item listed with its date and a link to the source
- Board view (by goal) and Log view (by month)
- Year-over-year archives page with historical data
- Per-year detail view with full breakdown and reflections
- Dark mode toggle, persisted to localStorage
- Fully responsive — mobile first
- Keyboard-accessible navigation with skip-to-content link
- 404 page with graceful routing fallback

## Pages & Routes

| Route | Page | Description |
|---|---|---|
| `/` | About | Philosophy, use cases, fork guide |
| `/current` | CurrentYear | This year's dashboard |
| `/archives` | Archives | All years at a glance |
| `/year/:year` | YearDetail | Full breakdown for a specific year |
| `/history` | History | How the tracker started and changed |
| `/privacy` | Privacy | Privacy note |
| `/*` | NotFound | 404 fallback |

## Tech Stack

| Tool | Version | Purpose |
|---|---|---|
| [Vue 3](https://vuejs.org/) | 3.5.13 | UI framework (Composition API) |
| [Vue Router](https://router.vuejs.org/) | 4.5.0 | Client-side routing |
| [Pinia](https://pinia.vuejs.org/) | 3.0.3 | State management |
| [Vite](https://vitejs.dev/) | 6.2.0 | Build tool & dev server |
| [Tailwind CSS](https://tailwindcss.com/) | 4.0.12 | Utility-first styling with CSS design tokens |
| [TypeScript](https://www.typescriptlang.org/) | 5.7.2 | Type safety |

## Getting Started

### Prerequisites
- Node.js v18+
- npm v9+

### Setup
```bash
# Install dependencies
npm install

# Start development server (runs on port 2222)
npm run dev

# Type-check + build for production
npm run build

# Preview production build locally
npm run preview

# Unit tests: goal math, dates, and that every count matches the items logged
npm test

# Browser tests against the production build (run `npm run build` first)
npx playwright install chromium   # once
npm run test:e2e
```

## Project Structure

```
src/
├── components/
│   ├── goals/
│   │   ├── YearBoard.vue       # One year: verdict, Board/Log tabs
│   │   ├── GoalColumn.vue      # One goal: count, tally, status, shipped items
│   │   ├── GoalTally.vue       # The row of filled and open slots
│   │   ├── GoalStatus.vue      # Status pill (shape + text)
│   │   └── ShippingLog.vue     # The year's items by month
│   ├── layout/
│   │   ├── AppHeader.vue       # Nav, dark mode toggle
│   │   └── AppFooter.vue       # Site footer
│   ├── BuildPrompt.vue         # Copyable prompt for building your own tracker
│   └── PostOpSection.vue       # Year-end reflections block
├── composables/
│   └── useReveal.ts            # Scroll-reveal animation trigger
├── data/
│   ├── buildPrompt.ts          # Text of the build prompt
│   └── years.ts                # All goal data (initialYears)
├── router/
│   └── index.ts                # All routes (lazy loaded)
├── seo/                        # Page meta, structured data, sitemap, llms.txt
├── stores/
│   ├── progress.ts             # Pinia store: getters/actions over year data
│   └── theme.ts                # Pinia store: dark/light mode, persisted to localStorage
├── types/
│   └── index.ts                # Shared TypeScript interfaces
├── utils/
│   ├── answers.ts              # One-sentence summaries of a year or the record
│   └── goals.ts                # Goal standing, dates, record facts
├── views/
│   ├── AboutPage.vue           # Landing / philosophy page
│   ├── ArchivesPage.vue        # All years, one row each
│   ├── CurrentYearPage.vue     # Current year dashboard
│   ├── HistoryPage.vue         # Project history timeline
│   ├── NotFoundPage.vue        # 404 page
│   ├── PrivacyPage.vue         # Privacy note
│   └── YearPage.vue            # Per-year detail view
├── App.vue                     # Page shell: skip link, header, main, footer
├── app.ts                      # App factory shared by browser and prerender
├── entry-server.ts             # Prerender entry
├── main.ts                     # Browser entry
└── style.css                   # Tailwind import, theme tokens, global styles
```

## How to Add Your Own Data

All goal data lives in `src/data/years.ts` in the `initialYears` array. To track your own year:

1. Add a new entry to `initialYears` following the existing shape
2. Populate `items` with your goal categories and totals
3. Add `updates` entries as you complete things
4. Optionally add `notes` and `recap` at year-end

Each update entry looks like:
```ts
{
  date: 'March 2026',
  text: 'Description of what you shipped',
  category: 'Projects',  // must match an item category
  year: 2026,
  link: { url: 'https://...', text: 'Link label' }  // optional
}
```

## Fork & Customize

Want to track your own goals? Fork this repo and:
1. Replace the data in `src/data/years.ts` with your own
2. Update the site name/branding in `AppHeader.vue` and `index.html`
3. Deploy to [Netlify](https://netlify.com), [Vercel](https://vercel.com), or [GitHub Pages](https://pages.github.com)

Building something commercial? Read [Licensing](#licensing) first: the design tokens this repo uses are noncommercial.

## Roadmap

### Content
- [ ] Add 2026 goals and updates to `src/data/years.ts` as the year progresses
- [ ] Add notes/recap to years that are missing them (2023, 2024)
- [ ] Replace placeholder screenshot in README with an actual screenshot
- [ ] Complete the boilerplate/fork section in `AboutPage.vue`

### Features
- [ ] Add a "copy to clipboard" button for sharing a year's progress summary
- [ ] Add an RSS or JSON feed for updates (good for API/composable learning)

### Code Quality
- [ ] Add JSDoc comments to all TypeScript interfaces in `src/types/index.ts`
- [ ] Add comments to `progress.ts` store getters explaining the logic
- [ ] Document the `useReveal` composable with a usage example

### Accessibility
> WCAG 2.2 audit findings — target Level AA conformance.

**High (Level AA)**
- [ ] `AppHeader.vue` — Add `scroll-padding-top` to `<html>` equal to sticky header height so anchors don't scroll behind it (SC 2.4.11)

**Ongoing**
- [ ] Test all pages with a screen reader (VoiceOver / NVDA)
- [ ] Verify focus order is correct after route transitions

### Testing
- [ ] Add unit tests for Pinia store getters (`calculateOverallProgress`, `getYearData`)
- [ ] Add component tests for `YearBoard` and the goal components
- [x] Add a basic E2E smoke test (Playwright) covering the main routes

### Developer Experience
- [ ] Add a `.env.example` file documenting any env vars
- [ ] Add a `CONTRIBUTING.md` with a step-by-step guide for first-time contributors

### Deployment
- [ ] Configure `vite.config.ts` base path for GitHub Pages if needed
- [ ] Document the deploy process in README

## Contributing
Pull requests are welcome. For major changes, open an issue first to discuss the approach.

## Licensing

**This repo's code is [MIT](LICENSE).** Keep the copyright notice in LICENSE in any copy or fork.

**The design system is licensed separately.** The colors, fonts and tokens come from [`@nerajno/dialects`](https://github.com/Nerajno/dvlpr-dialects), which is licensed [PolyForm Noncommercial 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0). A commercial license is available on request through [developingdvlpr.com](https://developingdvlpr.com).

What that means for a fork:

- **Personal, noncommercial tracker** (your own goals, a learning project): fork away, dialects included.
- **Commercial use** (a company site, a client project, a paid product): either get a commercial license for dialects, or replace it with your own tokens and fonts. dialects is wired in through `package.json`, the imports and tokens in `src/style.css`, the `dialectThemeInit` plugin in `vite.config.ts` (which inlines its theme script), and `src/stores/theme.ts` (which mirrors that script).
- **Want no license question at all?** The [HTML](https://github.com/Nerajno/isnerandodoneyet-html) and [Vue](https://github.com/Nerajno/isnerandodoneyet-vue) boilerplates are MIT and don't use dialects.
