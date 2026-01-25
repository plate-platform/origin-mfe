<template>
  <div class="space-y-8">
    <!-- Page Header -->
    <PageHeader
      title="Infrastructure Dashboard"
      subtitle="Overview of your infrastructure platforms and resources"
    />

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card v-for="stat in stats" :key="stat.label" hover>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">{{ stat.label }}</p>
            <p class="text-3xl font-bold text-slate-900 dark:text-white mt-1">{{ stat.value }}</p>
            <p class="text-xs text-slate-400 dark:text-slate-500 mt-1">{{ stat.description }}</p>
          </div>
          <div :class="['w-12 h-12 rounded-xl flex items-center justify-center', stat.bgClass]">
            <component :is="stat.icon" :class="['h-6 w-6', stat.iconClass]" />
          </div>
        </div>
      </Card>
    </div>

    <!-- Quick Actions -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Recent Platforms -->
      <Card>
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-slate-900 dark:text-white">Recent Platforms</h2>
            <router-link to="/platforms" class="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
              View all →
            </router-link>
          </div>
        </template>
        
        <div v-if="loading" class="py-8">
          <LoadingSpinner text="Loading platforms..." />
        </div>
        
        <div v-else-if="recentPlatforms.length === 0">
          <EmptyState
            title="No platforms yet"
            description="Create your first infrastructure platform to get started"
          >
            <template #icon>
              <ServerStackIcon class="w-8 h-8 text-slate-400" />
            </template>
            <template #action>
              <router-link to="/platforms">
                <Button variant="primary" size="sm">
                  <template #icon>
                    <PlusIcon class="h-4 w-4" />
                  </template>
                  Create Platform
                </Button>
              </router-link>
            </template>
          </EmptyState>
        </div>
        
        <ul v-else class="divide-y divide-slate-100 dark:divide-slate-800 -mx-6 -mb-6">
          <li v-for="platform in recentPlatforms" :key="platform.id">
            <router-link
              :to="`/platforms/${platform.id}`"
              class="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                <ServerStackIcon class="h-5 w-5 text-white" />
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-slate-900 dark:text-white truncate">{{ platform.name }}</p>
                <p class="text-xs text-slate-500 dark:text-slate-400">{{ platform.cloud_provider?.toUpperCase() }} • {{ platform.region }}</p>
              </div>
              <StatusBadge :status="platform.status" />
            </router-link>
          </li>
        </ul>
      </Card>

      <!-- Quick Actions Card -->
      <Card>
        <template #header>
          <h2 class="text-lg font-semibold text-slate-900 dark:text-white">Quick Actions</h2>
        </template>
        
        <div class="grid grid-cols-2 gap-4">
          <router-link to="/platforms" class="group">
            <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors">
              <div class="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <ServerStackIcon class="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 class="text-sm font-medium text-slate-900 dark:text-white">New Platform</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Create infrastructure</p>
            </div>
          </router-link>
          
          <router-link to="/environments" class="group">
            <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors">
              <div class="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <GlobeAltIcon class="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 class="text-sm font-medium text-slate-900 dark:text-white">Environments</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">View namespaces</p>
            </div>
          </router-link>
          
          <div class="group cursor-pointer" @click="openGitOpsSettings">
            <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors">
              <div class="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Cog6ToothIcon class="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <h3 class="text-sm font-medium text-slate-900 dark:text-white">GitOps Settings</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure GitOps</p>
            </div>
          </div>
          
          <div class="group cursor-pointer" @click="refreshData">
            <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-900/20 transition-colors">
              <div class="w-10 h-10 rounded-lg bg-sky-100 dark:bg-sky-900/40 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <ArrowPathIcon class="h-5 w-5 text-sky-600 dark:text-sky-400" />
              </div>
              <h3 class="text-sm font-medium text-slate-900 dark:text-white">Refresh</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Sync all data</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  ServerStackIcon,
  GlobeAltIcon,
  Cog6ToothIcon,
  ArrowPathIcon,
  PlusIcon,
  CurrencyDollarIcon,
  CloudIcon,
  CheckCircleIcon,
} from '@heroicons/vue/24/outline'
import { originApi } from '../services/originApi'
import PageHeader from '../components/common/PageHeader.vue'
import Card from '../components/common/Card.vue'
import Button from '../components/common/Button.vue'
import StatusBadge from '../components/common/StatusBadge.vue'
import LoadingSpinner from '../components/common/LoadingSpinner.vue'
import EmptyState from '../components/common/EmptyState.vue'

const loading = ref(true)
const platforms = ref([])
const statsData = ref({
  total_platforms: 0,
  healthy_platforms: 0,
  estimated_monthly_cost: '$0'
})

const stats = computed(() => [
  {
    label: 'Total Platforms',
    value: statsData.value.total_platforms,
    description: 'Active infrastructure stacks',
    icon: ServerStackIcon,
    bgClass: 'bg-indigo-100 dark:bg-indigo-900/40',
    iconClass: 'text-indigo-600 dark:text-indigo-400'
  },
  {
    label: 'Healthy',
    value: statsData.value.healthy_platforms,
    description: 'Platforms running smoothly',
    icon: CheckCircleIcon,
    bgClass: 'bg-emerald-100 dark:bg-emerald-900/40',
    iconClass: 'text-emerald-600 dark:text-emerald-400'
  },
  {
    label: 'Cloud Providers',
    value: new Set(platforms.value.map(p => p.cloud_provider)).size || 0,
    description: 'Multi-cloud infrastructure',
    icon: CloudIcon,
    bgClass: 'bg-sky-100 dark:bg-sky-900/40',
    iconClass: 'text-sky-600 dark:text-sky-400'
  },
  {
    label: 'Est. Monthly Cost',
    value: statsData.value.estimated_monthly_cost,
    description: 'Based on current resources',
    icon: CurrencyDollarIcon,
    bgClass: 'bg-amber-100 dark:bg-amber-900/40',
    iconClass: 'text-amber-600 dark:text-amber-400'
  }
])

const recentPlatforms = computed(() => {
  return [...platforms.value]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5)
})

async function fetchData() {
  try {
    loading.value = true
    
    const [platformsResponse, stats] = await Promise.all([
      originApi.getPlatforms().catch(() => ({ platforms: [] })),
      originApi.getPlatformStats().catch(() => ({}))
    ])
    
    // Extract platforms array from response object
    platforms.value = platformsResponse?.platforms || platformsResponse || []
    statsData.value = {
      total_platforms: stats?.total_platforms || platforms.value.length,
      healthy_platforms: stats?.healthy_platforms || platforms.value.filter(p => p.status === 'healthy').length,
      estimated_monthly_cost: stats?.estimated_monthly_cost || '$0'
    }
  } catch (err) {
    console.error('Failed to fetch dashboard data:', err)
  } finally {
    loading.value = false
  }
}

function refreshData() {
  fetchData()
}

function openGitOpsSettings() {
  // Navigate to platforms page where settings modal can be opened
  // or implement a modal here
}

onMounted(() => {
  fetchData()
})
</script>
