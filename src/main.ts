import { createWebHistory } from 'vue-router';
import { createApp } from './app';
import { installMetaHooks } from './router';
import './style.css';

// Prerendered pages arrive with markup in #app: hydrate those, mount fresh otherwise (dev).
// The prerender ignores the query (e.g. ?view=log), so a URL with one mounts fresh instead.
const el = document.getElementById('app')!;
const hydrate = el.firstElementChild !== null && window.location.search === '';
const { app, router } = createApp({ ssr: hydrate, history: createWebHistory() });
installMetaHooks(router);

// Mount once the first route's lazy chunk has resolved, so the first paint
// already holds the page and nothing (the footer) jumps when it arrives (#49).
router.isReady().then(() => app.mount('#app'));
