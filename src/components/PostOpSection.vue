<script setup lang="ts">
defineProps<{
  notes?: string;
  recap?: string[];
  year?: number;
}>();
</script>

<template>
  <section class="mt-20 border-t border-surface pt-12" aria-labelledby="postop-heading">
    <h2 id="postop-heading" class="text-2xl font-bold text-strong mb-2 font-heading">
      {{ year ? `${year} — Reflections & Recap` : 'Reflections & Recap' }}
    </h2>
    <p class="text-sm text-soft mb-8">
      Notes and key takeaways from the year.
    </p>

    <div v-if="notes || (recap && recap.length > 0)" class="grid grid-cols-1 md:grid-cols-2 gap-8">
      <!-- Notes -->
      <div v-if="notes" class="bg-surface-card rounded-xl p-6 shadow border border-surface">
        <h3 class="text-sm font-semibold uppercase tracking-widest text-muted mb-3">Notes</h3>
        <p class="text-body leading-relaxed">{{ notes }}</p>
      </div>

      <!-- Recap -->
      <div v-if="recap && recap.length > 0" class="bg-surface-card rounded-xl p-6 shadow border border-surface">
        <h3 class="text-sm font-semibold uppercase tracking-widest text-muted mb-3">Key Takeaways</h3>
        <ul class="space-y-3">
          <li
            v-for="(point, i) in recap"
            :key="i"
            class="flex items-start gap-2 text-body"
          >
            <span class="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-accent" aria-hidden="true"></span>
            <span>{{ point }}</span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else class="bg-surface-card rounded-xl p-8 shadow border border-dashed border-surface text-center">
      <p class="text-muted italic">Reflections for this year haven't been added yet.</p>
    </div>
  </section>
</template>
