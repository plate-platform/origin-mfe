<template>
  <div class="space-y-8">
    <!-- Page Header -->
    <PageHeader
      title="Environments"
      subtitle="Select an environment to view deployed applications"
    >
      <template #actions>
        <Button variant="secondary" size="sm" @click="fetchEnvironments" :loading="loading">
          <template #icon>
            <ArrowPathIcon class="h-4 w-4" />
          </template>
          Refresh
        </Button>
      </template>
    </PageHeader>

    <!-- Loading State -->
    <div v-if="loading">
      <LoadingSpinner size="lg" text="Loading environments..." />
    </div>

    <!-- No Environments Found -->
    <EmptyState
      v-else-if="environments.length === 0"
      title="No Environments Found"
      description="No Kubernetes namespaces are managed by Plate. Create a namespace with the label plate.io/managed=true to get started."
    >
      <template #icon>
        <ServerStackIcon class="w-8 h-8 text-slate-400" />
      </template>
    </EmptyState>

    <!-- Environments Grid -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <div
        v-for="(env, index) in environments"
        :key="env.id"
        class="group relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 hover:border-indigo-300 dark:hover:border-indigo-600 hover:shadow-lg hover:shadow-indigo-500/5 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
        @click="viewEnvironment(env)"
        :style="{ animationDelay: `${index * 50}ms` }"
      >
        <div class="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500/5 to-violet-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div class="relative">
          <div class="flex items-center justify-between mb-4">
            <div :class="[
              'h-12 w-12 rounded-xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-105',
              getEnvColor(env.name)
            ]">
              <ServerStackIcon class="h-6 w-6 text-white" />
            </div>
            <StatusBadge :status="env.status || 'active'" />
          </div>
          
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">
            {{ env.name }}
          </h3>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {{ env.type || 'Kubernetes Namespace' }}
          </p>
          
          <div class="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span class="text-xs text-slate-400">Click to view apps</span>
            <ArrowRightIcon class="h-4 w-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  ServerStackIcon,
  ArrowPathIcon,
  ArrowRightIcon,
} from '@heroicons/vue/24/outline'
import PageHeader from '../components/common/PageHeader.vue'
import Button from '../components/common/Button.vue'
import StatusBadge from '../components/common/StatusBadge.vue'
import LoadingSpinner from '../components/common/LoadingSpinner.vue'
import EmptyState from '../components/common/EmptyState.vue'

const environments = ref([])
const loading = ref(true)

async function fetchEnvironments() {
  try {
    loading.value = true
    // This would typically call the workloads API for environments
    // For now, we'll simulate some data
    environments.value = [
      { id: '1', name: 'development', type: 'Kubernetes Namespace', status: 'active' },
      { id: '2', name: 'staging', type: 'Kubernetes Namespace', status: 'active' },
      { id: '3', name: 'production', type: 'Kubernetes Namespace', status: 'active' },
    ]
  } catch (err) {
    console.error('Failed to fetch environments:', err)
    environments.value = []
  } finally {
    loading.value = false
  }
}

function getEnvColor(name) {
  if (!name) return 'bg-gradient-to-br from-slate-500 to-slate-600'
  const env = name.toLowerCase()
  if (env.includes('prod') || env.includes('uat')) return 'bg-gradient-to-br from-red-500 to-red-600'
  if (env.includes('stag') || env.includes('qa')) return 'bg-gradient-to-br from-amber-500 to-amber-600'
  if (env.includes('dev')) return 'bg-gradient-to-br from-indigo-500 to-indigo-600'
  return 'bg-gradient-to-br from-slate-500 to-slate-600'
}

function viewEnvironment(env) {
  // Navigate to projects/apps view for this environment
  console.log('View environment:', env.name)
}

onMounted(() => {
  fetchEnvironments()
})
</script>
