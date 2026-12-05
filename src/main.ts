import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import './style.css';

const app = createApp(App);
app.use(createPinia());
app.use(router);

// Mount once the first route's lazy chunk has resolved, so the first paint
// already holds the page and nothing (the footer) jumps when it arrives (#49).
router.isReady().then(() => app.mount('#app'));
