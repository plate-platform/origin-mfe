<template>
  <div class="space-y-8">
    <!-- Back Navigation -->
    <div class="flex items-center gap-4">
      <Button variant="secondary" size="sm" @click="$router.push('/platforms')">
        <template #icon>
          <ArrowLeftIcon class="h-4 w-4" />
        </template>
        Back to Platforms
      </Button>
    </div>

    <!-- Loading State -->
    <div v-if="loading">
      <LoadingSpinner size="lg" text="Loading platform details..." />
    </div>

    <!-- Error State -->
    <Card v-else-if="error" class="text-center py-8">
      <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/40 mb-4">
        <ExclamationTriangleIcon class="h-8 w-8 text-red-600 dark:text-red-400" />
      </div>
      <h3 class="text-lg font-semibold text-slate-900 dark:text-white">Error Loading Platform</h3>
      <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">{{ error }}</p>
      <Button variant="primary" size="md" class="mt-4" @click="fetchPlatformStatus">Try Again</Button>
    </Card>

    <!-- Platform Content -->
    <template v-else-if="platformStatus">
      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div class="flex items-start gap-4">
          <div :class="['h-16 w-16 rounded-xl flex items-center justify-center shadow-lg', overallStatusClass]">
            <ServerStackIcon class="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 class="text-2xl font-bold text-slate-900 dark:text-white">{{ platformStatus.platform_name }}</h1>
            <p class="text-slate-500 mt-1">Platform ID: {{ platformStatus.platform_id }}</p>
            <div class="flex items-center gap-2 mt-2">
              <StatusBadge :status="platformStatus.overall_status" />
              <span class="text-sm text-slate-400">•</span>
              <span class="text-sm text-slate-500 dark:text-slate-400">
                Created {{ formatDate(platformStatus.created_at) }}
              </span>
              <span v-if="platformStatus.created_by" class="text-sm text-slate-400">
                by {{ platformStatus.created_by }}
              </span>
            </div>
          </div>
        </div>
        <Button variant="secondary" size="sm" @click="fetchPlatformStatus" :loading="refreshing">
          <template #icon>
            <ArrowPathIcon class="h-4 w-4" />
          </template>
          Refresh
        </Button>
      </div>

      <!-- View Toggle -->
      <div class="flex items-center justify-center">
        <div class="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button 
            @click="currentView = 'developer'"
            :class="[
              'px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2',
              currentView === 'developer' 
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            ]"
          >
            <RocketLaunchIcon class="h-4 w-4" />
            Developer View
          </button>
          <button 
            @click="currentView = 'platform'"
            :class="[
              'px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2',
              currentView === 'platform' 
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            ]"
          >
            <WrenchScrewdriverIcon class="h-4 w-4" />
            Platform Engineer View
          </button>
        </div>
      </div>

      <!-- ========== DEVELOPER VIEW ========== -->
      <div v-if="currentView === 'developer'" class="space-y-6">
        <!-- Progress Card -->
        <Card>
          <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-6">Provisioning Progress</h2>
          
          <!-- Progress Steps -->
          <div class="relative">
            <div class="flex items-center justify-between mb-8">
              <div v-for="(step, index) in simpleSteps" :key="step.id" class="flex flex-col items-center flex-1">
                <div class="relative flex items-center justify-center">
                  <!-- Connector Line -->
                  <div v-if="index > 0" :class="[
                    'absolute h-1 -z-10',
                    getConnectorClass(index)
                  ]" style="right: 50%; width: calc(100% + 2rem);"></div>
                  
                  <!-- Step Circle -->
                  <div :class="[
                    'relative z-10 h-14 w-14 rounded-full flex items-center justify-center transition-all shadow-lg',
                    getStepCircleClass(step.status)
                  ]">
                    <CheckIcon v-if="step.status === 'completed'" class="h-7 w-7 text-white" />
                    <ArrowPathIcon v-else-if="step.status === 'in-progress'" class="h-7 w-7 text-white animate-spin" />
                    <component v-else :is="step.icon" class="h-7 w-7" :class="step.status === 'pending' ? 'text-slate-400' : 'text-white'" />
                  </div>
                </div>
                
                <div class="mt-4 text-center">
                  <p :class="[
                    'text-sm font-semibold',
                    step.status === 'completed' ? 'text-emerald-700 dark:text-emerald-400' :
                    step.status === 'in-progress' ? 'text-indigo-700 dark:text-indigo-400' :
                    'text-slate-500'
                  ]">{{ step.label }}</p>
                  <p class="text-xs text-slate-400 mt-1 max-w-24">{{ step.description }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Status Message -->
          <div :class="[
            'rounded-xl p-5 mt-6',
            platformStatus.overall_status === 'completed' ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800' :
            platformStatus.overall_status === 'failed' ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800' :
            'bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800'
          ]">
            <div class="flex items-start gap-4">
              <div :class="[
                'h-12 w-12 rounded-full flex items-center justify-center flex-shrink-0',
                platformStatus.overall_status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-900/40' :
                platformStatus.overall_status === 'failed' ? 'bg-red-100 dark:bg-red-900/40' :
                'bg-indigo-100 dark:bg-indigo-900/40'
              ]">
                <CheckCircleIcon v-if="platformStatus.overall_status === 'completed'" class="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                <ArrowPathIcon v-else-if="platformStatus.overall_status !== 'failed'" class="h-6 w-6 text-indigo-600 dark:text-indigo-400 animate-spin" />
                <ExclamationTriangleIcon v-else class="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p :class="[
                  'font-semibold text-lg',
                  platformStatus.overall_status === 'completed' ? 'text-emerald-800 dark:text-emerald-300' :
                  platformStatus.overall_status === 'failed' ? 'text-red-800 dark:text-red-300' :
                  'text-indigo-800 dark:text-indigo-300'
                ]">{{ statusMessage }}</p>
                <p class="text-sm text-slate-600 dark:text-slate-400 mt-1">{{ statusDetail }}</p>
              </div>
            </div>
          </div>
        </Card>

        <!-- Quick Info Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <div class="flex items-center gap-4">
              <div :class="['h-12 w-12 rounded-xl flex items-center justify-center', getCloudIconClass(platformStatus.cloud_provider)]">
                <CloudIcon class="h-6 w-6" :class="getCloudIconTextClass(platformStatus.cloud_provider)" />
              </div>
              <div>
                <p class="text-xs text-slate-500 uppercase tracking-wider">Cloud Provider</p>
                <p class="font-bold text-lg" :class="getCloudIconTextClass(platformStatus.cloud_provider)">
                  {{ (platformStatus.cloud_provider || 'aws').toUpperCase() }}
                </p>
              </div>
            </div>
          </Card>
          
          <Card>
            <div class="flex items-center gap-4">
              <div class="h-12 w-12 rounded-xl bg-sky-100 dark:bg-sky-900/40 flex items-center justify-center">
                <MapPinIcon class="h-6 w-6 text-sky-600 dark:text-sky-400" />
              </div>
              <div>
                <p class="text-xs text-slate-500 uppercase tracking-wider">Region</p>
                <p class="font-bold text-lg text-slate-900 dark:text-white">{{ platformStatus.region || 'us-east-1' }}</p>
              </div>
            </div>
          </Card>
          
          <Card>
            <div class="flex items-center gap-4">
              <div class="h-12 w-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                <ServerStackIcon class="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p class="text-xs text-slate-500 uppercase tracking-wider">Cluster</p>
                <p class="font-bold text-lg text-slate-900 dark:text-white">{{ platformStatus.cluster_name || '-' }}</p>
              </div>
            </div>
          </Card>
        </div>

        <!-- Environments Card -->
        <Card v-if="platformStatus.envs && platformStatus.envs.length > 0">
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white mb-3">Environments</h3>
          <div class="flex flex-wrap gap-2">
            <Badge v-for="env in platformStatus.envs" :key="env" variant="purple" size="md">
              {{ env }}
            </Badge>
          </div>
        </Card>

        <!-- View Technical Details Link -->
        <div class="text-center py-4">
          <button 
            @click="currentView = 'platform'"
            class="text-indigo-600 hover:text-indigo-700 text-sm font-medium inline-flex items-center gap-1"
          >
            <EyeIcon class="h-4 w-4" />
            View technical details (GitOps, ArgoCD, Crossplane)
          </button>
        </div>
      </div>

      <!-- ========== PLATFORM ENGINEER VIEW ========== -->
      <div v-else class="space-y-6">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Configuration Card -->
          <Card>
            <template #header>
              <h3 class="text-base font-semibold text-slate-900 dark:text-white">Configuration</h3>
            </template>
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <span class="text-sm text-slate-500 dark:text-slate-400">Cloud Provider</span>
                <span class="text-sm font-medium text-slate-900 dark:text-white flex items-center gap-1">
                  <CloudIcon class="h-4 w-4 text-indigo-500" />
                  {{ platformStatus.cloud_provider || 'aws' }}
                </span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-slate-500 dark:text-slate-400">Region</span>
                <span class="text-sm font-medium text-slate-900 dark:text-white">{{ platformStatus.region || 'us-east-1' }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm text-slate-500 dark:text-slate-400">Cluster Name</span>
                <span class="text-sm font-mono text-slate-900 dark:text-white">{{ platformStatus.cluster_name || '-' }}</span>
              </div>
              <div v-if="platformStatus.envs && platformStatus.envs.length > 0">
                <span class="text-sm text-slate-500 block mb-2">Environments</span>
                <div class="flex flex-wrap gap-1">
                  <Badge v-for="env in platformStatus.envs" :key="env" variant="purple" size="xs">
                    {{ env }}
                  </Badge>
                </div>
              </div>
              <div v-if="platformStatus.cluster_endpoint">
                <span class="text-sm text-slate-500 block mb-1">Cluster Endpoint</span>
                <code class="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded block overflow-x-auto text-slate-700 dark:text-slate-300">
                  {{ platformStatus.cluster_endpoint }}
                </code>
              </div>
            </div>
          </Card>

          <!-- GitOps Status Card -->
          <Card>
            <template #header>
              <h3 class="text-base font-semibold text-slate-900 dark:text-white">GitOps Push</h3>
            </template>
            <div class="space-y-4">
              <div class="flex items-center gap-3">
                <div :class="['h-10 w-10 rounded-lg flex items-center justify-center', getStatusBgClass(platformStatus.gitops_push_status)]">
                  <CheckIcon v-if="platformStatus.gitops_push_status === 'completed'" class="h-5 w-5 text-white" />
                  <ArrowPathIcon v-else-if="platformStatus.gitops_push_status === 'pushing'" class="h-5 w-5 text-white animate-spin" />
                  <ClockIcon v-else class="h-5 w-5 text-slate-400" />
                </div>
                <div>
                  <StatusBadge :status="platformStatus.gitops_push_status || 'pending'" />
                  <p v-if="platformStatus.gitops_push_at" class="text-xs text-slate-500 mt-1">
                    {{ formatDate(platformStatus.gitops_push_at) }}
                  </p>
                </div>
              </div>
              <p v-if="platformStatus.gitops_push_message" class="text-sm text-slate-600 dark:text-slate-400">
                {{ platformStatus.gitops_push_message }}
              </p>
            </div>
          </Card>

          <!-- ArgoCD Status Card -->
          <Card>
            <template #header>
              <h3 class="text-base font-semibold text-slate-900 dark:text-white">ArgoCD Sync</h3>
            </template>
            <div class="space-y-4">
              <div class="flex items-center gap-3">
                <div :class="['h-10 w-10 rounded-lg flex items-center justify-center', getStatusBgClass(platformStatus.argocd_sync_status)]">
                  <CheckIcon v-if="platformStatus.argocd_sync_status === 'synced'" class="h-5 w-5 text-white" />
                  <ArrowPathIcon v-else-if="platformStatus.argocd_sync_status === 'syncing'" class="h-5 w-5 text-white animate-spin" />
                  <ClockIcon v-else class="h-5 w-5 text-slate-400" />
                </div>
                <div>
                  <StatusBadge :status="platformStatus.argocd_sync_status || 'pending'" />
                  <p v-if="platformStatus.argocd_app_name" class="text-xs text-slate-500 mt-1">
                    App: {{ platformStatus.argocd_app_name }}
                  </p>
                </div>
              </div>
              <p v-if="platformStatus.argocd_sync_message" class="text-sm text-slate-600 dark:text-slate-400">
                {{ platformStatus.argocd_sync_message }}
              </p>
            </div>
          </Card>
        </div>

        <!-- Crossplane & Cluster Status -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <template #header>
              <h3 class="text-base font-semibold text-slate-900 dark:text-white">Crossplane Status</h3>
            </template>
            <div class="space-y-4">
              <div class="flex items-center gap-3">
                <div :class="['h-10 w-10 rounded-lg flex items-center justify-center', getStatusBgClass(platformStatus.crossplane_status)]">
                  <CheckIcon v-if="platformStatus.crossplane_status === 'ready'" class="h-5 w-5 text-white" />
                  <ArrowPathIcon v-else-if="platformStatus.crossplane_status === 'provisioning'" class="h-5 w-5 text-white animate-spin" />
                  <ClockIcon v-else class="h-5 w-5 text-slate-400" />
                </div>
                <div>
                  <StatusBadge :status="platformStatus.crossplane_status || 'pending'" />
                  <p v-if="platformStatus.crossplane_ready_at" class="text-xs text-slate-500 mt-1">
                    Ready: {{ formatDate(platformStatus.crossplane_ready_at) }}
                  </p>
                </div>
              </div>
              <p v-if="platformStatus.crossplane_message" class="text-sm text-slate-600 dark:text-slate-400">
                {{ platformStatus.crossplane_message }}
              </p>
            </div>
          </Card>

          <Card>
            <template #header>
              <h3 class="text-base font-semibold text-slate-900 dark:text-white">Cluster Status</h3>
            </template>
            <div class="space-y-4">
              <div class="flex items-center gap-3">
                <div :class="['h-10 w-10 rounded-lg flex items-center justify-center', getStatusBgClass(platformStatus.cluster_status)]">
                  <CheckIcon v-if="platformStatus.cluster_status === 'active'" class="h-5 w-5 text-white" />
                  <ArrowPathIcon v-else-if="platformStatus.cluster_status === 'creating'" class="h-5 w-5 text-white animate-spin" />
                  <ClockIcon v-else class="h-5 w-5 text-slate-400" />
                </div>
                <div>
                  <StatusBadge :status="platformStatus.cluster_status || 'pending'" />
                  <p v-if="platformStatus.cluster_ready_at" class="text-xs text-slate-500 mt-1">
                    Ready: {{ formatDate(platformStatus.cluster_ready_at) }}
                  </p>
                </div>
              </div>
              <p v-if="platformStatus.cluster_message" class="text-sm text-slate-600 dark:text-slate-400">
                {{ platformStatus.cluster_message }}
              </p>
              <div v-if="platformStatus.cluster_endpoint" class="pt-2 border-t border-slate-200 dark:border-slate-700">
                <span class="text-xs text-slate-500">Endpoint:</span>
                <code class="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded block mt-1 overflow-x-auto text-slate-700 dark:text-slate-300">
                  {{ platformStatus.cluster_endpoint }}
                </code>
              </div>
            </div>
          </Card>
        </div>

        <!-- Events Timeline -->
        <Card>
          <template #header>
            <h3 class="text-base font-semibold text-slate-900 dark:text-white">Event Timeline</h3>
          </template>
          <div v-if="events.length === 0" class="text-center py-8">
            <ClockIcon class="h-10 w-10 text-slate-300 mx-auto mb-2" />
            <p class="text-sm text-slate-500">No events recorded yet</p>
          </div>
          <div v-else class="space-y-4 max-h-96 overflow-y-auto">
            <div v-for="event in events" :key="event.id" class="flex gap-4">
              <div :class="['h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0', getEventBgClass(event.event_type)]">
                <component :is="getEventIcon(event.event_type)" class="h-4 w-4 text-white" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <p class="text-sm font-medium text-slate-900 dark:text-white">{{ formatEventType(event.event_type) }}</p>
                  <StatusBadge :status="event.status" :show-dot="false" />
                </div>
                <p v-if="event.message" class="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{{ event.message }}</p>
                <p class="text-xs text-slate-400 mt-1">{{ formatDateTime(event.created_at) }}</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import {
  ServerStackIcon,
  ArrowLeftIcon,
  ArrowPathIcon,
  CheckIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  CloudIcon,
  MapPinIcon,
  ClockIcon,
  EyeIcon,
  RocketLaunchIcon,
  WrenchScrewdriverIcon,
  DocumentDuplicateIcon,
  CubeIcon,
  ServerIcon,
} from '@heroicons/vue/24/outline'
import { originApi } from '../services/originApi'
import PageHeader from '../components/common/PageHeader.vue'
import Card from '../components/common/Card.vue'
import Button from '../components/common/Button.vue'
import Badge from '../components/common/Badge.vue'
import StatusBadge from '../components/common/StatusBadge.vue'
import LoadingSpinner from '../components/common/LoadingSpinner.vue'

const route = useRoute()
const platformName = computed(() => route.params.id)

const loading = ref(true)
const refreshing = ref(false)
const error = ref(null)
const currentView = ref('developer')
const platformStatus = ref(null)
const events = ref([])
let pollInterval = null

const overallStatusClass = computed(() => {
  const status = platformStatus.value?.overall_status
  const classes = {
    completed: 'bg-gradient-to-br from-emerald-500 to-emerald-600',
    failed: 'bg-gradient-to-br from-red-500 to-red-600',
    in_progress: 'bg-gradient-to-br from-indigo-500 to-indigo-600',
    pending: 'bg-gradient-to-br from-amber-500 to-amber-600'
  }
  return classes[status] || 'bg-gradient-to-br from-slate-500 to-slate-600'
})

const simpleSteps = computed(() => {
  const status = platformStatus.value
  if (!status) return []
  
  return [
    {
      id: 'gitops',
      label: 'GitOps Push',
      description: 'Push manifests',
      icon: DocumentDuplicateIcon,
      status: getStepStatus(status.gitops_push_status, ['completed'])
    },
    {
      id: 'argocd',
      label: 'ArgoCD Sync',
      description: 'Sync to cluster',
      icon: ArrowPathIcon,
      status: getStepStatus(status.argocd_sync_status, ['synced', 'completed'])
    },
    {
      id: 'crossplane',
      label: 'Crossplane',
      description: 'Provision resources',
      icon: CubeIcon,
      status: getStepStatus(status.crossplane_status, ['ready', 'completed'])
    },
    {
      id: 'cluster',
      label: 'Cluster Ready',
      description: 'Infrastructure live',
      icon: ServerIcon,
      status: getStepStatus(status.cluster_status, ['active', 'ready', 'completed'])
    }
  ]
})

const statusMessage = computed(() => {
  const status = platformStatus.value?.overall_status
  const messages = {
    completed: 'Platform is ready!',
    failed: 'Provisioning failed',
    in_progress: 'Provisioning in progress...',
    pending: 'Waiting to start...'
  }
  return messages[status] || 'Unknown status'
})

const statusDetail = computed(() => {
  const status = platformStatus.value
  if (!status) return ''
  
  if (status.overall_status === 'completed') {
    return 'Your infrastructure is fully provisioned and ready for use.'
  }
  if (status.overall_status === 'failed') {
    return status.cluster_message || status.crossplane_message || 'Check the event log for details.'
  }
  
  // Show current step
  if (status.cluster_status === 'creating') return 'Creating cluster...'
  if (status.crossplane_status === 'provisioning') return 'Provisioning cloud resources via Crossplane...'
  if (status.argocd_sync_status === 'syncing') return 'Syncing manifests with ArgoCD...'
  if (status.gitops_push_status === 'pushing') return 'Pushing manifests to Git repository...'
  
  return 'Initializing...'
})

function getStepStatus(status, completedValues) {
  if (!status || status === 'pending') return 'pending'
  if (completedValues.includes(status)) return 'completed'
  if (['pushing', 'syncing', 'provisioning', 'creating'].includes(status)) return 'in-progress'
  if (status === 'failed') return 'failed'
  return 'pending'
}

function getStepCircleClass(status) {
  const classes = {
    completed: 'bg-gradient-to-br from-emerald-500 to-emerald-600',
    'in-progress': 'bg-gradient-to-br from-indigo-500 to-indigo-600',
    failed: 'bg-gradient-to-br from-red-500 to-red-600',
    pending: 'bg-slate-200 dark:bg-slate-700'
  }
  return classes[status] || classes.pending
}

function getConnectorClass(index) {
  const steps = simpleSteps.value
  const prevStep = steps[index - 1]
  if (prevStep?.status === 'completed') return 'bg-emerald-500'
  if (prevStep?.status === 'in-progress') return 'bg-indigo-300'
  return 'bg-slate-200 dark:bg-slate-700'
}

function getStatusBgClass(status) {
  const classes = {
    completed: 'bg-emerald-500',
    synced: 'bg-emerald-500',
    ready: 'bg-emerald-500',
    active: 'bg-emerald-500',
    pushing: 'bg-indigo-500',
    syncing: 'bg-indigo-500',
    provisioning: 'bg-indigo-500',
    creating: 'bg-indigo-500',
    failed: 'bg-red-500',
    pending: 'bg-slate-200 dark:bg-slate-700'
  }
  return classes[status] || classes.pending
}

function getCloudIconClass(provider) {
  const classes = {
    aws: 'bg-orange-100 dark:bg-orange-900/40',
    azure: 'bg-sky-100 dark:bg-sky-900/40',
    gcp: 'bg-red-100 dark:bg-red-900/40'
  }
  return classes[provider] || 'bg-slate-100 dark:bg-slate-800'
}

function getCloudIconTextClass(provider) {
  const classes = {
    aws: 'text-orange-600 dark:text-orange-400',
    azure: 'text-sky-600 dark:text-sky-400',
    gcp: 'text-red-600 dark:text-red-400'
  }
  return classes[provider] || 'text-slate-600 dark:text-slate-400'
}

function getEventBgClass(eventType) {
  const classes = {
    gitops_push: 'bg-indigo-500',
    argocd_sync: 'bg-violet-500',
    crossplane_update: 'bg-purple-500',
    cluster_status: 'bg-emerald-500',
    error: 'bg-red-500'
  }
  return classes[eventType] || 'bg-slate-500'
}

function getEventIcon(eventType) {
  const icons = {
    gitops_push: DocumentDuplicateIcon,
    argocd_sync: ArrowPathIcon,
    crossplane_update: CubeIcon,
    cluster_status: ServerIcon,
    error: ExclamationTriangleIcon
  }
  return icons[eventType] || ClockIcon
}

function formatEventType(eventType) {
  const labels = {
    gitops_push: 'GitOps Push',
    argocd_sync: 'ArgoCD Sync',
    crossplane_update: 'Crossplane Update',
    cluster_status: 'Cluster Status',
    error: 'Error'
  }
  return labels[eventType] || eventType
}

function formatDate(dateString) {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

function formatDateTime(dateString) {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

async function fetchPlatformStatus() {
  try {
    if (!loading.value) refreshing.value = true
    error.value = null
    
    const [statusData, eventsData] = await Promise.all([
      originApi.getPlatformStatus(platformName.value).catch(() => null),
      originApi.getPlatformStatusEvents(platformName.value).catch(() => [])
    ])
    
    if (statusData?.status) {
      platformStatus.value = statusData.status
      // Events may come from status response
      if (statusData.events) {
        events.value = statusData.events
      }
    } else if (statusData) {
      platformStatus.value = statusData
    } else {
      // If no status from Supabase, try to get basic platform info
      const platformResponse = await originApi.getPlatform(platformName.value).catch(() => null)
      const platform = platformResponse?.platform || platformResponse
      if (platform) {
        platformStatus.value = {
          platform_name: platform.name,
          platform_id: platform.id,
          overall_status: platform.status || 'pending',
          cloud_provider: platform.cloud_provider,
          region: platform.region,
          cluster_name: platform.cluster_name,
          envs: platform.envs,
          created_at: platform.created_at
        }
      } else {
        error.value = 'Platform not found'
      }
    }
    
    // Set events if not already set from status response
    if (!events.value.length) {
      events.value = eventsData?.events || eventsData || []
    }
  } catch (err) {
    console.error('Failed to fetch platform status:', err)
    error.value = err.message
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

onMounted(() => {
  fetchPlatformStatus()
  
  // Poll for updates every 10 seconds if not completed
  pollInterval = setInterval(() => {
    if (platformStatus.value && !['completed', 'failed'].includes(platformStatus.value.overall_status)) {
      fetchPlatformStatus()
    }
  }, 10000)
})

onUnmounted(() => {
  if (pollInterval) {
    clearInterval(pollInterval)
  }
})
</script>
