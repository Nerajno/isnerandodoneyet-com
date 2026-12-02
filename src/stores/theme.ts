import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useThemeStore = defineStore('theme', () => {
  const isDarkMode = ref(false);

  function init() {
    const saved = localStorage.getItem('theme');
    if (saved) {
      isDarkMode.value = saved === 'dark';
    } else {
      isDarkMode.value = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    apply();

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
      if (!localStorage.getItem('theme')) {
        isDarkMode.value = e.matches;
        apply();
      }
    });
  }

  // Mirrors @nerajno/dialects/theme-init.js (inlined in index.html):
  // a .dark/.light class plus data-theme on <html>.
  function apply() {
    const theme = isDarkMode.value ? 'dark' : 'light';
    const html = document.documentElement;
    html.classList.remove('dark', 'light');
    html.classList.add(theme);
    html.setAttribute('data-theme', theme);
  }

  function toggle() {
    isDarkMode.value = !isDarkMode.value;
    apply();
    localStorage.setItem('theme', isDarkMode.value ? 'dark' : 'light');
  }

  return { isDarkMode, init, toggle };
});
