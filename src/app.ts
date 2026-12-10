// One app factory for both sides (#29): the browser mounts or hydrates it
// (main.ts), the build prerenders it (entry-server.ts). Fresh app, router and
// store per call, and no window or document here, so it runs in Node.
import { createApp as createClientApp, createSSRApp, type App } from 'vue';
import { createPinia, type Pinia } from 'pinia';
import type { Router, RouterHistory } from 'vue-router';
import AppRoot from './App.vue';
import { createAppRouter } from './router';

export function createApp(opts: { ssr: boolean; history: RouterHistory }): {
  app: App;
  router: Router;
  pinia: Pinia;
} {
  const app = opts.ssr ? createSSRApp(AppRoot) : createClientApp(AppRoot);
  const pinia = createPinia();
  const router = createAppRouter(opts.history);
  app.use(pinia);
  app.use(router);
  return { app, router, pinia };
}
