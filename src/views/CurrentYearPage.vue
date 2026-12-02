<script setup lang="ts">
import { computed } from 'vue';
import { useProgressStore } from '../stores/progress';
import YearBoard from '../components/goals/YearBoard.vue';

const progressStore = useProgressStore();
const year = new Date().getFullYear();
const yearData = computed(() => progressStore.getYearData(year));
</script>

<template>
  <YearBoard v-if="yearData" :data="yearData" current />
  <p v-else class="py-24 text-center text-lg text-soft">
    Nothing is tracked for {{ year }} yet.
  </p>
</template>
