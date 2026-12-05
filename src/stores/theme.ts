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

  // Colors fade only for the switch itself: .theme-transition turns on the
  // transition rules in style.css, then comes off (#53). Reduced motion gets
  // an instant switch from the same class.
  let transitionTimer: ReturnType<typeof setTimeout> | undefined;
  function toggle() {
    const html = document.documentElement;
    clearTimeout(transitionTimer);
    html.classList.add('theme-transition');
    isDarkMode.value = !isDarkMode.value;
    apply();
    localStorage.setItem('theme', isDarkMode.value ? 'dark' : 'light');
    transitionTimer = setTimeout(() => html.classList.remove('theme-transition'), 250);
  }

  return { isDarkMode, init, toggle };
});
