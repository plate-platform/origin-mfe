<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <PageHeader
      title="Infrastructure Platforms"
      subtitle="Manage your infrastructure stacks provisioned via Crossplane and ArgoCD"
    >
      <template #actions>
        <SearchInput
          v-model="searchQuery"
          placeholder="Search platforms..."
          class="w-64"
        />
        
        <Button v-if="canUpdateSettings" variant="secondary" size="md" @click="showSettingsModal = true">
          <template #icon>
            <Cog6ToothIcon class="h-4 w-4" />
          </template>
          GitOps Settings
        </Button>
        
        <Button v-if="canCreatePlatform" variant="primary" size="md" glow @click="showCreateModal = true">
          <template #icon>
            <PlusIcon class="h-4 w-4" />
          </template>
          New Platform
        </Button>
      </template>
    </PageHeader>

    <!-- Platforms Grid -->
    <div v-if="loading" class="flex items-center justify-center py-16">
      <LoadingSpinner text="Loading platforms..." />
    </div>

    <EmptyState
      v-else-if="filteredPlatforms.length === 0 && !searchQuery"
      title="No platforms yet"
      description="Get started by creating your first infrastructure platform to provision resources via Crossplane and ArgoCD."
    >
      <template #icon>
        <ServerStackIcon class="w-12 h-12 text-slate-400" />
      </template>
      <template #action>
        <Button v-if="canCreatePlatform" variant="primary" @click="showCreateModal = true">
          <template #icon>
            <PlusIcon class="h-4 w-4" />
          </template>
          Create Your First Platform
        </Button>
      </template>
    </EmptyState>

    <EmptyState
      v-else-if="filteredPlatforms.length === 0 && searchQuery"
      title="No matching platforms"
      :description="'No platforms found matching \'' + searchQuery + '\''">
      <template #icon>
        <MagnifyingGlassIcon class="w-12 h-12 text-slate-400" />
      </template>
      <template #action>
        <Button variant="secondary" @click="searchQuery = ''">
          Clear Search
        </Button>
      </template>
    </EmptyState>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <router-link
        v-for="platform in filteredPlatforms"
        :key="platform.id"
        :to="'/platforms/' + platform.id"
        class="group"
      >
        <Card hover class="h-full transition-all duration-200 group-hover:border-indigo-300 dark:group-hover:border-indigo-700">
          <div class="flex items-start justify-between mb-4">
            <div :class="[
              'h-12 w-12 rounded-xl flex items-center justify-center shadow-lg',
              getPlatformStatusClass(platform.status)
            ]">
              <ServerStackIcon class="h-6 w-6 text-white" />
            </div>
            <StatusBadge :status="platform.status" />
          </div>
          
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {{ platform.name }}
          </h3>
          
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
            {{ platform.description || 'No description' }}
          </p>
          
          <div class="flex items-center gap-3 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div class="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <CloudIcon class="h-3.5 w-3.5" />
              {{ platform.cloud_provider?.toUpperCase() || 'N/A' }}
            </div>
            <span class="text-slate-300 dark:text-slate-600">•</span>
            <div class="text-xs text-slate-500 dark:text-slate-400">
              {{ platform.region || 'No region' }}
            </div>
            <div class="flex-1"></div>
            <Badge v-for="env in (platform.envs || []).slice(0, 2)" :key="env" variant="purple" size="xs">
              {{ env }}
            </Badge>
          </div>
        </Card>
      </router-link>
    </div>

    <!-- Create Platform Modal -->
    <TransitionRoot appear :show="showCreateModal" as="template">
      <Dialog as="div" @close="showCreateModal = false" class="relative z-50">
        <TransitionChild
          as="template"
          enter="duration-300 ease-out"
          enter-from="opacity-0"
          enter-to="opacity-100"
          leave="duration-200 ease-in"
          leave-from="opacity-100"
          leave-to="opacity-0"
        >
          <div class="fixed inset-0 bg-slate-900/75 dark:bg-black/80 backdrop-blur-sm" />
        </TransitionChild>

        <div class="fixed inset-0 overflow-y-auto">
          <div class="flex min-h-full items-center justify-center p-4">
            <TransitionChild
              as="template"
              enter="duration-300 ease-out"
              enter-from="opacity-0 scale-95"
              enter-to="opacity-100 scale-100"
              leave="duration-200 ease-in"
              leave-from="opacity-100 scale-100"
              leave-to="opacity-0 scale-95"
            >
              <DialogPanel class="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-xl transition-all">
                <div class="px-6 py-5 border-b border-slate-200 dark:border-slate-700">
                  <div class="flex items-center justify-between">
                    <DialogTitle class="text-lg font-semibold text-slate-900 dark:text-white">
                      Create New Platform
                    </DialogTitle>
                    <button @click="showCreateModal = false" class="text-slate-400 hover:text-slate-500">
                      <XMarkIcon class="h-5 w-5" />
                    </button>
                  </div>
                </div>

                <form @submit.prevent="createPlatform" class="p-6 space-y-6">
                  <div class="grid grid-cols-2 gap-4">
                    <div class="col-span-2">
                      <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Platform Name
                      </label>
                      <input
                        v-model="newPlatform.name"
                        type="text"
                        required
                        class="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="e.g., production-cluster"
                      />
                    </div>

                    <div>
                      <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Cloud Provider
                      </label>
                      <select
                        v-model="newPlatform.cloud_provider"
                        class="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      >
                        <option value="aws">AWS</option>
                        <option value="gcp">GCP</option>
                        <option value="azure">Azure</option>
                      </select>
                    </div>

                    <div>
                      <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Region
                      </label>
                      <input
                        v-model="newPlatform.region"
                        type="text"
                        class="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="e.g., us-east-1"
                      />
                    </div>

                    <div class="col-span-2">
                      <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Description
                      </label>
                      <textarea
                        v-model="newPlatform.description"
                        rows="3"
                        class="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="Optional description..."
                      ></textarea>
                    </div>
                  </div>

                  <div class="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <Button variant="secondary" type="button" @click="showCreateModal = false">
                      Cancel
                    </Button>
                    <Button variant="primary" type="submit" :loading="creating">
                      Create Platform
                    </Button>
                  </div>
                </form>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>

    <!-- Settings Modal -->
    <TransitionRoot appear :show="showSettingsModal" as="template">
      <Dialog as="div" @close="showSettingsModal = false" class="relative z-50">
        <TransitionChild
          as="template"
          enter="duration-300 ease-out"
          enter-from="opacity-0"
          enter-to="opacity-100"
          leave="duration-200 ease-in"
          leave-from="opacity-100"
          leave-to="opacity-0"
        >
          <div class="fixed inset-0 bg-slate-900/75 dark:bg-black/80 backdrop-blur-sm" />
        </TransitionChild>

        <div class="fixed inset-0 overflow-y-auto">
          <div class="flex min-h-full items-center justify-center p-4">
            <TransitionChild
              as="template"
              enter="duration-300 ease-out"
              enter-from="opacity-0 scale-95"
              enter-to="opacity-100 scale-100"
              leave="duration-200 ease-in"
              leave-from="opacity-100 scale-100"
              leave-to="opacity-0 scale-95"
            >
              <DialogPanel class="w-full max-w-lg transform overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-xl transition-all p-6">
                <div class="flex items-center justify-between mb-6">
                  <DialogTitle class="text-lg font-semibold text-slate-900 dark:text-white">
                    GitOps Settings
                  </DialogTitle>
                  <button @click="showSettingsModal = false" class="text-slate-400 hover:text-slate-500">
                    <XMarkIcon class="h-5 w-5" />
                  </button>
                </div>
                
                <p class="text-sm text-slate-500 dark:text-slate-400">
                  GitOps settings configuration coming soon.
                </p>
                
                <div class="flex justify-end mt-6">
                  <Button variant="secondary" @click="showSettingsModal = false">
                    Close
                  </Button>
                </div>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot } from '@headlessui/vue'
import {
  ServerStackIcon,
  CloudIcon,
  Cog6ToothIcon,
  PlusIcon,
  XMarkIcon,
  MagnifyingGlassIcon,
} from '@heroicons/vue/24/outline'
import { originApi } from '../services/originApi'
import { usePermissions } from '../composables/usePermissions'
import PageHeader from '../components/common/PageHeader.vue'
import Card from '../components/common/Card.vue'
import Button from '../components/common/Button.vue'
import Badge from '../components/common/Badge.vue'
import StatusBadge from '../components/common/StatusBadge.vue'
import SearchInput from '../components/common/SearchInput.vue'
import LoadingSpinner from '../components/common/LoadingSpinner.vue'
import EmptyState from '../components/common/EmptyState.vue'

// Permissions
const { canCreatePlatform, canUpdateSettings } = usePermissions()

// State
const loading = ref(true)
const creating = ref(false)
const platforms = ref([])
const searchQuery = ref('')
const showCreateModal = ref(false)
const showSettingsModal = ref(false)

const newPlatform = ref({
  name: '',
  cloud_provider: 'aws',
  region: '',
  description: ''
})

const filteredPlatforms = computed(() => {
  if (!searchQuery.value) return platforms.value
  const query = searchQuery.value.toLowerCase()
  return platforms.value.filter(p =>
    p.name?.toLowerCase().includes(query) ||
    p.description?.toLowerCase().includes(query) ||
    p.cloud_provider?.toLowerCase().includes(query) ||
    p.region?.toLowerCase().includes(query)
  )
})

function getPlatformStatusClass(status) {
  switch (status?.toLowerCase()) {
    case 'healthy':
    case 'ready':
    case 'active':
      return 'bg-gradient-to-br from-emerald-500 to-emerald-600'
    case 'provisioning':
    case 'pending':
      return 'bg-gradient-to-br from-amber-500 to-amber-600'
    case 'error':
    case 'failed':
      return 'bg-gradient-to-br from-red-500 to-red-600'
    default:
      return 'bg-gradient-to-br from-indigo-500 to-violet-500'
  }
}

async function fetchPlatforms() {
  try {
    loading.value = true
    const response = await originApi.getPlatforms()
    platforms.value = response?.platforms || response || []
  } catch (err) {
    console.error('Failed to fetch platforms:', err)
    platforms.value = []
  } finally {
    loading.value = false
  }
}

async function createPlatform() {
  try {
    creating.value = true
    const created = await originApi.createPlatform(newPlatform.value)
    platforms.value.unshift(created)
    showCreateModal.value = false
    newPlatform.value = {
      name: '',
      cloud_provider: 'aws',
      region: '',
      description: ''
    }
  } catch (err) {
    console.error('Failed to create platform:', err)
    alert('Failed to create platform: ' + err.message)
  } finally {
    creating.value = false
  }
}

onMounted(() => {
  fetchPlatforms()
})
</script>
