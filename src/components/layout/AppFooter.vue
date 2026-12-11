<template>
  <footer class="bg-surface/80 backdrop-blur-md py-6">
    <div class="max-w-7xl mx-auto px-4 text-center">
      <p class="text-soft">This site is a work in progress. Things may move, break or change.</p>
      <p class="text-soft">
        © {{ new Date().getFullYear() }} IsNerandoDoneYet •
        <a href="https://github.com/Nerajno/isnerandodoneyet-com" target="_blank" rel="noopener noreferrer"
          class="text-accent hover:underline">Project GitHub</a>
      </p>
      <p class="text-soft flex flex-wrap justify-center gap-x-4 gap-y-2">
        <a href="https://bsky.app/profile/nerajno.bsky.social" target="_blank" rel="noopener noreferrer" class="text-accent hover:underline">Bluesky</a>
        <a href="https://developingdvlpr.com/" target="_blank" rel="noopener noreferrer"  class="text-accent hover:underline">Portfolio</a>
        <router-link to="/privacy" class="text-accent hover:underline">Privacy</router-link>
      </p>
    </div>
  </footer>
</template>
