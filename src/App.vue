<script setup>
import { computed } from 'vue'
import { useRoute, RouterView } from 'vue-router'
import TokenGate from './components/TokenGate.vue'

const route = useRoute()

// Check if running standalone (not in shell)
const isStandalone = computed(() => {
  return !window.__SHELL_CONTEXT__
})
</script>

<template>
  <!-- Standalone mode: show TokenGate for authentication -->
  <TokenGate v-if="isStandalone">
    <div class="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <RouterView />
      </div>
    </div>
  </TokenGate>
  
  <!-- Embedded in shell: just render the view -->
  <div v-else class="min-h-screen bg-slate-50 dark:bg-slate-900">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <RouterView />
    </div>
  </div>
</template>

<style>
@tailwind base;
@tailwind components;
@tailwind utilities;
</style>
