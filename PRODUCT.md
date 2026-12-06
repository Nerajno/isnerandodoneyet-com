# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Peers and community:** developers and tech-community folks who check in to see whether Nerando is on track with this year's public goals.
- **Nerando himself:** uses the public page as the forcing function to keep shipping. Updating it is part of the routine.
- **Secondary:** developers who fork one of the two boilerplates to run their own public tracker.

## Product Purpose
IsNerandoDoneYet is a public accountability tracker. Each year has goals in three categories (Talks, Projects, Articles, 10 each by default), and every completed item is logged with a date and a link. It exists because private goals are easy to abandon and public ones aren't. Success means the record stays honest and current, and the visitor can tell at a glance how each goal is going.

## Positioning
A live, linked, year-over-year record of real output (talks given, projects shipped, articles published) running since 2019. Every claim links to its source, and gaps stay visible.

## Operating Context
- Data lives in `src/data/years.ts`. Each year has category items (`total`, `completed`) and dated `updates` with links. Past years also carry `notes` and a `recap`.
- Routes: About (`/`), Current Year (`/current`), Archives (`/archives`), a single year (`/year/:year`), History (`/history`).
- Sources for logging: developingdvlpr.com/speaking, developingdvlpr.com/blog, GitHub (Nerajno).
- Part of the developingdvlpr.com family of sites.

## Capabilities and Constraints
- Categories: Talks, Projects and Articles. Mentorship and Leadership exist in the data but stay hidden for now.
- Counts are shown honestly, including over goal (e.g. 16/10). They are never capped in the data or the display.
- Every logged item links to its source (talk page, blog post, repo or live site).
- Light and dark themes. The visitor's choice is saved in localStorage under `theme`.
- Stack: Vue 3, Pinia, Vue Router, Tailwind v4, Vite.
- Design tokens come from `@nerajno/dialects` (the shared developingdvlpr.com token layer).

## Brand Commitments
- Name: IsNerandoDoneYet. The site's question, "Is Nerando done yet?", is the product's voice.
- Three rules from the About page: Build in public. Measure what matters. Ship. Reflect. Sharpen.
- `@nerajno/dialects` is the design source of truth, using the `build` surface.

## Evidence on Hand
- Real yearly records from 2019 to 2026 in `src/data/years.ts`, with linked talks, articles and projects.
- Two boilerplates (Version 1: HTML/CSS/JS; Version 2: Vue 3 + Tailwind), linked from the About page.
- No testimonials or third-party metrics exist. Don't invent any.

## Product Principles
1. Honesty over flattery: show each goal's real standing, gaps and overages alike. Never blend them into a number that hides a gap.
2. Proof by link: an item without a source doesn't count.
3. The record compounds: each year stays readable next to the others.
4. Shipping beats planning: show what actually landed.

## Accessibility & Inclusion
WCAG 2.2 AA in both light and dark themes, with full keyboard access. Status must never rely on color alone.
