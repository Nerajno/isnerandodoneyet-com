import { createRouter, createWebHistory, type RouteLocationNormalized } from 'vue-router';
import { initialYears } from '../data/years';
import { pageMeta } from '../seo/pageMeta';
import { applyMeta } from '../seo/applyMeta';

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

// Per-page title, description, canonical and robots, from the data (#30).
router.afterEach((to) => {
  applyMeta(pageMeta(to.path, initialYears, new Date().getFullYear()));
});

export default router;
