<template>
  <main id="main-content" tabindex="-1" aria-label="Page not found" class="outline-none">
    <div class="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <p class="text-8xl font-bold text-accent mb-4">404</p>
      <h1 class="text-3xl font-bold text-strong mb-4 font-heading">Page Not Found</h1>
      <p class="text-soft mb-10">
        That page doesn't exist — but Nerando's goals page does.
      </p>
      <div class="flex gap-4">
        <router-link
          to="/current"
          class="px-6 py-3 rounded-lg bg-accent text-surface font-medium hover:bg-accent-hover transition-colors"
        >
          Current Year
        </router-link>
        <router-link
          to="/archives"
          class="px-6 py-3 rounded-lg border border-surface-strong text-body font-medium hover:bg-surface-alt transition-colors"
        >
          Archives
        </router-link>
      </div>
    </div>
  </main>
</template>
