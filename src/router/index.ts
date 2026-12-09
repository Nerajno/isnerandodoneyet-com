import { createRouter, createWebHistory, type RouteLocationNormalized } from 'vue-router';
import { initialYears } from '../data/years';
import { pageMeta } from '../seo/pageMeta';
import { applyMeta, applyStructuredData } from '../seo/applyMeta';
import { structuredData } from '../seo/structuredData';

const routes = [
  {
    path: '/',
    name: 'About',
    component: () => import('../views/AboutPage.vue'),
  },
  {
    path: '/current',
    name: 'CurrentYear',
    component: () => import('../views/CurrentYearPage.vue'),
  },
  {
    path: '/archives',
    name: 'Archives',
    component: () => import('../views/ArchivesPage.vue'),
  },
  {
    path: '/history',
    name: 'History',
    component: () => import('../views/HistoryPage.vue'),
  },
  {
    path: '/year/:year',
    name: 'YearDetail',
    component: () => import('../views/YearPage.vue'),
    props: (route: RouteLocationNormalized) => ({ year: Number(route.params.year) }),
    // The year in progress has one home: /current (its canonical already points there).
    beforeEnter: (to: RouteLocationNormalized) =>
      Number(to.params.year) === new Date().getFullYear()
        ? { path: '/current', query: to.query, hash: to.hash, replace: true }
        : true,
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFoundPage.vue'),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { top: 0 };
    }
  },
});

// Per-page title, description, canonical and robots (#30) and JSON-LD (#31), from the data.
router.afterEach((to) => {
  const currentYear = new Date().getFullYear();
  applyMeta(pageMeta(to.path, initialYears, currentYear));
  applyStructuredData(structuredData(to.path, initialYears, currentYear)); // #31
});

export default router;
