<template>
  <div class="w-full rounded-full h-2.5" style="background-color: var(--bg-alt);">
    <div
      class="h-2.5 rounded-full transition-all duration-500"
      :style="{ width: `${Math.min(percentage, 100)}%`, backgroundColor: color }"
    ></div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  percentage: number;
  color?: string;
}>();
</script>
