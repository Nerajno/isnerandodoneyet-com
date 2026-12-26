import type { YearlyData } from '../types';

// Comprehensive update with all articles from blog and speaking engagements
export const initialYears: YearlyData[] = [
  {
    year: 2026,
    items: [
      { total: 10, completed: 12, title: 'Talks', category: 'Talks' },
      { total: 10, completed: 5, title: 'Projects', category: 'Projects' },
      { total: 10, completed: 19, title: 'Articles', category: 'Articles' },
      // SPECIAL CONSIDERATION — tracked off-site for now; uncomment to show on the dashboard
      // { total: 5, completed: 0, title: 'Mentorship', category: 'Mentorship' },
      // { total: 5, completed: 0, title: 'Leadership', category: 'Leadership' },
    ],
    notes: 'Talks goal passed with 12 talks from CodeMash to TechBash, and articles blew past the goal on the back of the 8-part Vue 3 Fundamentals series. Projects remain the gap, with the DevelopingDvlpr rebuild, the Dialects design-token layer, Learnt, the Learning Garden and IsNerandoDoneYet v3 shipped so far.',
    updates: [
      // TALKS - 12 completed
      {
        date: 'January 2026',
        text: 'Lightning Talk: How !To Be Mentored || CodeMash 2026',
        category: 'Talks',
        year: 2026,
        link: {
          url: 'https://www.youtube.com/watch?v=31ENjI1iy0s',
          text: 'How !To Be Mentored || CodeMash 2026',
        },
      },
      {
        date: 'March 2026',
        text: "The Engineer's Guide to Socialization: DB Associations as Networking Patterns || Devnexus 2026",
        category: 'Talks',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: "The Engineer's Guide to Socialization || Devnexus 2026",
        },
      },
      {
        date: 'April 2026',
        text: 'This is a Technical Talk: Essential People Skills for Developers || Orlando Code Camp 2026',
        category: 'Talks',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'This is a Technical Talk || Orlando Code Camp 2026',
        },
      },
      {
        date: 'May 2026',
        text: 'Back to Basics: Essential JavaScript Foundations for Modern Framework Development || Boise Code Camp 2026',
        category: 'Talks',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'Back to Basics || Boise Code Camp 2026',
        },
      },
      {
        date: 'May 2026',
        text: 'Lightning Talk: Teach What You Know || VueConf US 2026',
        category: 'Talks',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'Teach What You Know || VueConf US 2026',
        },
      },
      {
        date: 'May 2026',
        text: 'Beyond SEO: Optimizing Your Web Content for the Age of AI || Atlanta Cloud+AI Conference 2026',
        category: 'Talks',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'Beyond SEO || Atlanta Cloud+AI Conference 2026',
        },
      },
      {
        date: 'July 2026',
        text: "Skills to Bills: A User's Guide to Demonstrated Competency || Nebraska.Code() 2026",
        category: 'Talks',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'Skills to Bills || Nebraska.Code() 2026',
        },
      },
      {
        date: 'August 2026',
        text: "Skills to Bills: A User's Guide to Demonstrated Competency || Tech Business Community Live 2026",
        category: 'Talks',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'Skills to Bills || Tech Business Community Live 2026',
        },
      },
      {
        date: 'September 2026',
        text: 'Beyond SEO: Optimizing Your Web Content for the Age of AI || The Commit Your Code Conference 2026',
        category: 'Talks',
        year: 2026,
        link: {
          url: 'https://www.youtube.com/watch?v=g2HgvqrjAWo',
          text: 'Beyond SEO || Commit Your Code 2026',
        },
      },
      {
        date: 'October 2026',
        text: 'Beyond SEO: Optimizing Your Web Content for the Age of AI || JCON USA @ IBM TechXchange 2026',
        category: 'Talks',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'Beyond SEO || JCON USA 2026',
        },
      },
      {
        date: 'October 2026',
        text: 'Back to Basics: Essential JavaScript Foundations for Modern Framework Development || TechBash 2026',
        category: 'Talks',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'Back to Basics || TechBash 2026',
        },
      },
      {
        date: 'October 2026',
        text: "Skills to Bills: A User's Guide to Demonstrated Competency || TechBash 2026",
        category: 'Talks',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'Skills to Bills || TechBash 2026',
        },
      },

      // PROJECTS - 5 completed
      {
        date: 'October 2026',
        text: 'Learning Garden - Relaunched notebook of working notes, concept breakdowns and project logs, published in public',
        category: 'Projects',
        year: 2026,
        link: {
          url: 'https://garden.developingdvlpr.com/',
          text: 'Learning Garden: notes published in public',
        },
      },
      {
        date: 'November 2026',
        text: 'DevelopingDvlpr - 2026 rebuild of the portfolio (Vue 3 series hub, speaking pages, draft previews)',
        category: 'Projects',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/',
          text: 'DevelopingDvlpr Portfolio',
        },
      },
      {
        date: 'November 12, 2026',
        text: 'Dialects - Design-token layer behind developingdvlpr.com: one token layer, four dialects (v0.2.0)',
        category: 'Projects',
        year: 2026,
        link: {
          url: 'https://nerajno.github.io/dvlpr-dialects/',
          text: 'Dialects Style Guide',
        },
      },
      {
        date: 'November 2026',
        text: 'Learnt - Archive of past projects (Astro 5 + Tailwind)',
        category: 'Projects',
        year: 2026,
        link: {
          url: 'https://learnt.developingdvlpr.com/',
          text: 'Learnt: archive of past projects',
        },
      },
      {
        date: 'December 2026',
        text: 'IsNerandoDoneYet v3 - Prerendered redesign of this tracker on Dialects: SEO, security headers, accessibility (v3 alpha)',
        category: 'Projects',
        year: 2026,
        link: {
          url: 'https://isnerandodoneyet.com/current',
          text: 'IsNerandoDoneYet: the current year',
        },
      },

      // ARTICLES - 19 completed
      {
        date: 'February 25, 2026',
        text: 'Published: Perfected Imperfection: My 2025 Journey from Junior to Competent~ish Mid-Level Developer',
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/eoy-2025',
          text: 'Perfected Imperfection: My 2025 Journey',
        },
      },
      {
        date: 'March 9, 2026',
        text: "Published: Scheming Is Always Good: A Developer's Guide to Networking",
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/scheming-is-always-good-developers-guide-to-networking',
          text: 'Scheming Is Always Good',
        },
      },
      {
        date: 'March 18, 2026',
        text: 'Published: Seeing Vue Clearly: The Basics - Introduction to Vue 3',
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/seeing-vue-clearly-the-basics',
          text: 'Seeing Vue Clearly: The Basics',
        },
      },
      {
        date: 'March 24, 2026',
        text: 'Published: Your First Vue 3 App: From Zero to Running in Under 10 Minutes',
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/your-first-vue-3-app-from-zero-to-running',
          text: 'Your First Vue 3 App',
        },
      },
      {
        date: 'April 8, 2026',
        text: 'Published: Reactivity in Vue 3 — How Vue Makes Your UI Feel Alive',
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/reactivity-in-vue3-how-vue-makes-your-ui-feel-alive',
          text: 'Reactivity in Vue 3',
        },
      },
      {
        date: 'April 10, 2026',
        text: 'Published: People Skills Are Technical Skills (And I Can Prove It)',
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/people-skills-are-technical-skills-and-i-can-prove-it',
          text: 'People Skills Are Technical Skills',
        },
      },
      {
        date: 'April 15, 2026',
        text: 'Published: Vue 3 Components: Building Reusable UI Blocks',
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/vue3-components-building-reusable-ui-blocks',
          text: 'Vue 3 Components',
        },
      },
      {
        date: 'April 22, 2026',
        text: 'Published: Vue 3 Template Syntax & Directives: Making HTML Do More',
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/vue3-template-syntax-and-directives',
          text: 'Vue 3 Template Syntax & Directives',
        },
      },
      {
        date: 'April 30, 2026',
        text: 'Published: Finding Your Route: Mastering Vue Router',
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/finding-your-route-mastering-vue-router',
          text: 'Finding Your Route: Mastering Vue Router',
        },
      },
      {
        date: 'May 7, 2026',
        text: "Published: Let's Build Something: A Weather Dashboard in Vue 3",
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/lets-build-something-a-weather-dashboard-in-vue3',
          text: 'A Weather Dashboard in Vue 3',
        },
      },
      {
        date: 'May 15, 2026',
        text: 'Published: Bonus: Build a City Comparison Tool — Every Vue 3 Concept in One Project',
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/vue3-fundamentals-vue-bonus-article',
          text: 'Build a City Comparison Tool',
        },
      },
      {
        date: 'July 6, 2026',
        text: "Published: The Developer's Flywheel: Learn, Build, Teach",
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/the-developers-flywheel-learn-build-teach',
          text: "The Developer's Flywheel",
        },
      },
      {
        date: 'July 13, 2026',
        text: 'Published: So....This is your 1st Tech Conference: #SpeakerEdition',
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/so-this-is-your-1st-tech-conference-speakeredition',
          text: '1st Tech Conference: #SpeakerEdition',
        },
      },
      {
        date: 'August 28, 2026',
        text: "Published: GEO's Cousins: Making Sense of SEO, AEO, GEO, and LLMO",
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/geo-cousins',
          text: "GEO's Cousins",
        },
      },
      {
        date: 'October 13, 2026',
        text: "Published: Skills to Bills: A User's Guide to Demonstrated Competency",
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/skills-to-bills-demonstrated-competency',
          text: 'Skills to Bills',
        },
      },
      {
        date: 'October 29, 2026',
        text: 'Published: Buttons vs. Links: Choosing the Right Element',
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/buttons-vs-links-choosing-the-right-element',
          text: 'Buttons vs. Links',
        },
      },
      {
        date: 'December 3, 2026',
        text: 'Published: Why I Keep a Learning Garden (and What Happened When I Stopped)',
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/why-i-keep-a-learning-garden',
          text: 'Why I Keep a Learning Garden',
        },
      },
      {
        date: 'December 17, 2026',
        text: 'Published: Flowers or Food: What Your Digital Garden Is Actually Growing',
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/flowers-or-food-what-your-digital-garden-is-growing',
          text: 'Flowers or Food',
        },
      },
      {
        date: 'December 22, 2026',
        text: "Published: Gifts You Can Fork: A Developer's Season-of-Giving List",
        category: 'Articles',
        year: 2026,
        link: {
          url: 'https://developingdvlpr.com/blog/gifts-you-can-fork-developers-season-of-giving',
          text: 'Gifts You Can Fork',
        },
      },
    ],
  },
  {
    year: 2025,
    notes: 'Standout year for speaking — 8 conferences across the southeast, two major GEO articles that resonated widely, and shipped the first versions of both portfolio projects. Projects underperformed against goal but the foundation is solid heading into 2026.',
    recap: [
      'Talks: 8/10 — strongest year on the conference circuit yet, from DevNexus to Magnolia Conf',
      'Articles: 9/10 — GEO series (Explained + Applied) were the breakout pieces of the year',
      'Projects: 2/10 — DevelopingDvlpr and IsNerandoDoneYet shipped but 8 goals remain unfinished',
      'Key lesson: shipping beats planning — the two projects that launched started with tight scopes',
      'Focus for 2026: close the projects gap and maintain the articles momentum',
    ],
    items: [
      { total: 10, completed: 8, title: 'Talks', category: 'Talks' },
      { total: 10, completed: 2, title: 'Projects', category: 'Projects' },
      { total: 10, completed: 9, title: 'Articles', category: 'Articles' },
    ],
    updates: [
      // TALKS - 8 completed
      {
        date: 'February 2025',
        text: 'This is a Technical Talk: Essential People Skills for Developers || Orlando Code Camp 2024',
        category: 'Talks',
        year: 2025,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'This is a Technical Talk || Orlando Code Camp 2024',
        },
      },
      {
        date: 'March 6, 2025',
        text: 'How !To Be Mentored || DevNexus 2025',
        category: 'Talks',
        year: 2025,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'How !To Be Mentored || DevNexus 2025',
        },
      },
      {
        date: 'March 23, 2025',
        text: 'Back to Basics: Essential JavaScript Foundations || 200OK Developer Conference',
        category: 'Talks',
        year: 2025,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'Back to Basics || 200OK 2025',
        },
      },
      {
        date: 'April 5, 2025',
        text: 'Skills to Bills: A Users Guide to Demonstrated Competency || Orlando Code Camp 2025',
        category: 'Talks',
        year: 2025,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'Skills to Bills || Orlando Code Camp 2025',
        },
      },
      {
        date: 'April 29, 2025',
        text: "Social Goodness || Civic Hacking - What's in it for me? || DevOps Days Atlanta 2025",
        category: 'Talks',
        year: 2025,
        link: {
          url: 'https://www.youtube.com/watch?v=LrBPg6upt9I',
          text: "Social Goodness || Civic Hacking || DevOps Days Atlanta 2025",
        },
      },
      {
        date: 'August 2025',
        text: 'And It Was Written ~ An Introspective in the Importance of ReadMes || Carolina Codes 2025',
        category: 'Talks',
        year: 2025,
        link: {
          url: 'https://www.youtube.com/watch?v=Y6uvmibXZww',
          text: 'And It Was Written || Carolina Codes 2025',
        },
      },
      {
        date: 'October 2025',
        text: 'Back to Basics: Essential JavaScript Foundations for Modern Framework Development || ATL DevCon 2025',
        category: 'Talks',
        year: 2025,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'Back to Basics || ATL DevCon 2025',
        },
      },
      {
        date: 'October 2025',
        text: 'Negotiation is the Key... A Little Violence and Ice-Cream || Magnolia Conf 2025',
        category: 'Talks',
        year: 2025,
        link: {
          url: 'https://www.youtube.com/watch?v=T1BCnQt9oYI',
          text: 'Negotiation is the Key || Magnolia Conf 2025',
        },
      },

      // PROJECTS - 2 completed
      {
        date: 'July 12, 2025',
        text: 'DevelopingDvlpr - MVP of Current Portfolio',
        category: 'Projects',
        year: 2025,
        link: {
          url: 'https://developingdvlpr.com/',
          text: 'DevelopingDvlpr Portfolio',
        },
      },
      {
        date: 'July 20, 2025',
        text: 'IsNerandoDoneYet - Status Tracker Of the Current Years Progress',
        category: 'Projects',
        year: 2025,
        link: {
          url: 'https://isnerandodoneyet.com/',
          text: 'IsNerandoDoneYet Progress Tracker',
        },
      },

      // ARTICLES - 9 completed
      {
        date: 'January 2, 2025',
        text: 'Published: 11 JavaScript Fundamentals for Vue Developers',
        category: 'Articles',
        year: 2025,
        link: {
          url: 'https://developingdvlpr.com/blog/11-javascript-fundamentals-for-vue-developers',
          text: '11 JavaScript Fundamentals for Vue Developers',
        },
      },
      {
        date: 'January 20, 2025',
        text: 'Published: Building with TypeScript: A Lego-Based Guide',
        category: 'Articles',
        year: 2025,
        link: {
          url: 'https://developingdvlpr.com/blog/building-with-typescript-a-lego-based-guide',
          text: 'Building with TypeScript: A Lego-Based Guide',
        },
      },
      {
        date: 'March 6, 2025',
        text: 'Published: How !To Be Mentored V2 - Building Resilient Tech Careers Through Strategic Mentorship',
        category: 'Articles',
        year: 2025,
        link: {
          url: 'https://developingdvlpr.com/blog/how-to-be-mentored-v2-building-resilient-tech-careers-through-strategic-mentorship',
          text: 'How !To Be Mentored V2',
        },
      },
      {
        date: 'August 15, 2025',
        text: 'Published: And It Was Written - An Introspective on the Importance of READMEs',
        category: 'Articles',
        year: 2025,
        link: {
          url: 'https://developingdvlpr.com/blog/and-it-was-written',
          text: 'And It Was Written',
        },
      },
      {
        date: 'August 29, 2025',
        text: 'Published: Mastering D3.js for Interactive Data Visualization',
        category: 'Articles',
        year: 2025,
        link: {
          url: 'https://developingdvlpr.com/blog/why-d3js-enhancing-your-storytelling-technically',
          text: 'Mastering D3.js for Interactive Data Visualization',
        },
      },
      {
        date: 'September 3, 2025',
        text: 'Published: Carolina Codes 2025 - My First-Time Speaker Experience',
        category: 'Articles',
        year: 2025,
        link: {
          url: 'https://developingdvlpr.com/blog/carolina-codes-2025-my-first-time-speaker-experience',
          text: 'Carolina Codes 2025: Speaker Experience',
        },
      },
      {
        date: 'October 9, 2025',
        text: 'Published: Generative Engine Optimization (GEO): Explained',
        category: 'Articles',
        year: 2025,
        link: {
          url: 'https://developingdvlpr.com/blog/geo-explained',
          text: 'GEO: Explained',
        },
      },
      {
        date: 'October 27, 2025',
        text: 'Published: Generative Engine Optimization (GEO): Applied [Astro Implementation]',
        category: 'Articles',
        year: 2025,
        link: {
          url: 'https://developingdvlpr.com/blog/geo-applied',
          text: 'GEO: Applied',
        },
      },
      {
        date: 'November 16, 2025',
        text: 'Published: Start With the End in Mind: The Developer\'s Guide to Shipping Side Projects',
        category: 'Articles',
        year: 2025,
        link: {
          url: 'https://developingdvlpr.com/blog/start-with-the-end-in-mind-developers-side-project-survival-guide',
          text: 'Start With the End in Mind',
        },
      },
    ],
  },
  {
    year: 2024,
    items: [
      { total: 10, completed: 3, title: 'Talks', category: 'Talks' },
      { total: 10, completed: 0, title: 'Projects', category: 'Projects' },
      { total: 10, completed: 2, title: 'Articles', category: 'Articles' },
      { total: 5, completed: 2, title: 'Media', category: 'Media' },
    ],
    updates: [
      // TALKS - 3 completed
      {
        date: 'March 2024',
        text: 'Unlocked: Growing Your Skills Through Open Source Development And Civic Hacking || Orlando Code Camp 2024',
        category: 'Talks',
        year: 2024,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'Unlocked: Open Source & Civic Hacking || Orlando Code Camp 2024',
        },
      },
      {
        date: 'June 2024',
        text: 'A Lightning Talk On Lightning Talks Part One || Atlanta Java Users Group 2024',
        category: 'Talks',
        year: 2024,
        link: {
          url: 'https://www.youtube.com/watch?v=trT4xB2q0sk',
          text: 'A Lightning Talk On Lightning Talks || Atlanta Java Users Group 2024',
        },
      },
      {
        date: 'November 2024',
        text: 'How to Conference: A User Guide || ConnectTech 2024',
        category: 'Talks',
        year: 2024,
        link: {
          url: 'https://www.youtube.com/watch?v=kpL0lGjem1I',
          text: 'How to Conference || ConnectTech 2024',
        },
      },

      // MEDIA - 2 completed
      {
        date: 'June 2024',
        text: 'Podcast: Building Community Through Code || Virtual Coffee Podcast',
        category: 'Media',
        year: 2024,
        link: {
          url: 'https://virtualcoffee.io/podcast',
          text: 'Virtual Coffee Podcast',
        },
      },
      {
        date: 'December 2024',
        text: 'Meetup: The Engineer\'s Guide to Socialization: DB Associations as Networking Patterns || Modern Web Meetup',
        category: 'Media',
        year: 2024,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'Modern Web Meetup',
        },
      },

      // ARTICLES - 2 completed
      {
        date: 'August 20, 2024',
        text: 'Published: Vue-elingual: Teaching Your App to Speak Multiple Languages',
        category: 'Articles',
        year: 2024,
        link: {
          url: 'https://developingdvlpr.com/blog/vue-elingual-teaching-your-app-to-speak-multiple-languages',
          text: 'Vue-elingual',
        },
      },
      {
        date: 'September 20, 2024',
        text: 'Published: 11 in 11: Concepts Learnt or Relearnt from Zero Day',
        category: 'Articles',
        year: 2024,
        link: {
          url: 'https://developingdvlpr.com/blog/11-in-11-concepts-learnt-or-relearnt-from-zero-day',
          text: '11 in 11: Concepts Learnt',
        },
      },
    ],
  },
  {
    year: 2023,
    items: [
      { total: 10, completed: 2, title: 'Talks', category: 'Talks' },
      { total: 10, completed: 0, title: 'Projects', category: 'Projects' },
      { total: 10, completed: 4, title: 'Articles', category: 'Articles' },
    ],
    updates: [
      // TALKS - 2 completed
      {
        date: 'April 2023',
        text: 'Tackling 10 Tech Terrors || Software Developers: Continuous Learning Community (KittLabs)',
        category: 'Talks',
        year: 2023,
        link: {
          url: 'https://docs.google.com/presentation/d/1k3z4L9VTocWjeiEyCoE6c3T9FCf95pTwXqhvaST6lBg/edit?usp=sharing',
          text: 'Tackling 10 Tech Terrors || KittLabs',
        },
      },
      {
        date: 'October 2023',
        text: 'This is a Technical Talk - Essential People Skills for Developers || ConnectTech 2023',
        category: 'Talks',
        year: 2023,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'This is a Technical Talk || ConnectTech 2023',
        },
      },

      // ARTICLES - 4 completed
      {
        date: 'May 3, 2023',
        text: 'Published: So ... This is Your 1st Tech Conference : #VolunteerEdition',
        category: 'Articles',
        year: 2023,
        link: {
          url: 'https://developingdvlpr.com/blog/so-this-is-your-1st-tech-conference-volunteeredition',
          text: '1st Tech Conference: #VolunteerEdition'
        },
      },
      {
        date: 'May 15, 2023',
        text: 'Published: So....This is your 1st Tech Conference : #AttendeeEdition',
        category: 'Articles',
        year: 2023,
        link: {
          url: 'https://developingdvlpr.com/blog/so-this-is-your-1st-tech-conference-attendeeedition',
          text: '1st Tech Conference: #AttendeeEdition'
        },
      },
      {
        date: 'May 17, 2023',
        text: 'Published: How !To Be Mentored (V1)',
        category: 'Articles',
        year: 2023,
        link: {
          url: 'https://developingdvlpr.com/blog/how-to-be-mentored',
          text: 'How !To Be Mentored'
        },
      },
      {
        date: 'December 29, 2023',
        text: 'Published: Tech-nically Speaking: 30 Days In',
        category: 'Articles',
        year: 2023,
        link: {
          url: 'https://developingdvlpr.com/blog/tech-nically-speaking-30-days-in',
          text: 'Tech-nically Speaking: 30 Days In'
        },
      },
    ],
  },
  {
    year: 2022,
    items: [
      { total: 10, completed: 11, title: 'Talks', category: 'Talks' },
      { total: 10, completed: 2, title: 'Projects', category: 'Projects' },
      { total: 10, completed: 2, title: 'Articles', category: 'Articles' },
      { total: 5, completed: 1, title: 'Media', category: 'Media' },
    ],
    updates: [
      // TALKS - 11 completed
      {
        date: 'April 1, 2022',
        text: 'Created a list of talks on',
        category: 'Talks',
        year: 2022,
        link: { url: 'https://sessionize.com/Nerajno', text: 'Sessionize' },
      },
      {
        date: 'August 12, 2022',
        text: 'Updated a list of talks on',
        category: 'Talks',
        year: 2022,
        link: {
          url: 'https://www.papercall.io/speakers/45142',
          text: 'PaperCall',
        },
      },
      {
        date: 'September 13, 2022',
        text: 'How !To Be Mentored || MagnoliaJS 2022',
        category: 'Talks',
        year: 2022,
        link: {
          url: 'https://www.youtube.com/watch?v=_iG104zlKvs',
          text: 'How !To Be Mentored || MagnoliaJS 2022',
        },
      },
      {
        date: 'July 3, 2022',
        text: 'Talk accepted to',
        category: 'Talks',
        year: 2022,
        link: { url: 'https://www.youtube.com/watch?v=j5ICpdbSpiM', text: 'Refactr' },
      },
      {
        date: 'July 30, 2022',
        text: 'Talk accepted to',
        category: 'Talks',
        year: 2022,
        link: { url: 'https://www.atldevcon.com/', text: 'AtlDevCon 2022' },
      },
      {
        date: 'August 13, 2022',
        text: 'Talk accepted to',
        category: 'Talks',
        year: 2022,
        link: {
          url: 'https://www.prairiedevcon.com/',
          text: 'Prairie Dev Con',
        },
      },
      {
        date: 'September 2022',
        text: 'Social Goodness || Civic Hacking - What\'s in it for me? || Atlanta Developers\' Conference 2022',
        category: 'Talks',
        year: 2022,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'Social Goodness || Civic Hacking || AtlDevCon 2022',
        },
      },
      {
        date: 'October 2022',
        text: 'Demystifying Opensource Development (with Glenn Renfro) || Atlanta Java Users Group 2022',
        category: 'Talks',
        year: 2022,
        link: {
          url: 'https://www.youtube.com/watch?v=gI2Vmq2hzsQ',
          text: 'Demystifying Opensource Development || Atlanta Java Users Group 2022',
        },
      },
      {
        date: 'October 2022',
        text: 'How !To Be Mentored || Connect Tech 2022',
        category: 'Talks',
        year: 2022,
        link: {
          url: 'https://developingdvlpr.com/speaking',
          text: 'How !To Be Mentored || ConnectTech 2022',
        },
      },
      {
        date: 'November 9, 2022',
        text: 'Gave my talk on Open-Sourced Learning at ConnectTech2022',
        category: 'Talks',
        year: 2022,
        link: {
          url: 'https://www.youtube.com/watch?v=DFF2YHEIWzY',
          text: 'Open-Sourced Learning',
        },
      },
      {
        date: 'December 1, 2022',
        text: 'Gave a lighting talk on How Not !To Be Mentored at Software Crafters Atlanta',
        category: 'Talks',
        year: 2022,
        link: {
          url: 'https://www.meetup.com/software-craftsmanship-atlanta/events/cbtsxsydcqbcb/',
          text: 'How Not !To Be Mentored',
        },
      },

      // PROJECTS - 2 completed
      {
        date: '2022',
        text: 'Revised my portfolio to its most current version',
        category: 'Projects',
        year: 2022,
        link: { url: 'https://developingdvlpr.com/', text: 'portfolio' },
      },
      {
        date: 'December 2, 2022',
        text: 'Completed V1 of Burble',
        category: 'Projects',
        year: 2022,
        link: { url: 'https://theburble.netlify.app/', text: 'Burble' },
      },

      // ARTICLES - 2 completed
      {
        date: 'November 7, 2022',
        text: 'Published: Developer Networking Tools : A Brief IRL Edition',
        category: 'Articles',
        year: 2022,
        link: {
          url: 'https://developingdvlpr.com/blog/developer-networking-tools-a-brief-irl-edition',
          text: 'Developer Networking Tools',
        },
      },
      {
        date: 'November 27, 2022',
        text: 'Published: Now What - How To Keep Learning after Landing the 1st Tech Job',
        category: 'Articles',
        year: 2022,
        link: {
          url: 'https://developingdvlpr.com/blog/now-what-how-to-keep-learning-after-landing-the-1st-tech-job',
          text: 'Now What - Keep Learning',
        },
      },

      // MEDIA - 1 completed
      {
        date: 'June 2022',
        text: 'Featured: Dev.to Community Lightning Talk',
        category: 'Media',
        year: 2022,
        link: {
          url: 'https://www.youtube.com/@devto-community',
          text: 'Dev.to Community Lightning Talk',
        },
      },
    ],
  },
  {
    year: 2021,
    items: [
      { total: 10, completed: 0, title: 'Talks', category: 'Talks' },
      { total: 10, completed: 0, title: 'Projects', category: 'Projects' },
      { total: 10, completed: 1, title: 'Articles', category: 'Articles' },
      { total: 5, completed: 2, title: 'Media', category: 'Media' },
    ],
    updates: [
      // ARTICLES - 1 completed
      {
        date: 'September 26, 2021',
        text: 'Published: 6 Strategies Learned from 6 months of Job Hunting',
        category: 'Articles',
        year: 2021,
        link: {
          url: 'https://developingdvlpr.com/blog/6-strategies-learned-from-6-months-of-job-hunting',
          text: '6 Strategies Learned'
        },
      },

      // MEDIA - 2 completed
      {
        date: 'March 2021',
        text: 'Lightning Talk: READMEs: yup, they are magical || Virtual Coffee',
        category: 'Media',
        year: 2021,
        link: {
          url: 'https://www.youtube.com/watch?v=SSjuUhkeqoo',
          text: 'READMEs: yup, they are magical || Virtual Coffee',
        },
      },
      {
        date: 'May 2021',
        text: 'Podcast: Keeping Momentum, Community, and Socialization as a Service || Virtual Coffee Podcast',
        category: 'Media',
        year: 2021,
        link: {
          url: 'https://www.youtube.com/watch?v=xZt4S5pnrPA',
          text: 'Keeping Momentum, Community, and Socialization || Virtual Coffee Podcast',
        },
      },
    ],
  },
];
