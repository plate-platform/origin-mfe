<template>
  <div class="space-y-8">
    <!-- Page Header -->
    <PageHeader
      title="Infrastructure"
      subtitle="Create and manage infrastructure platform stacks via GitOps"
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

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl">
      <Card hover>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">Platforms</p>
            <p class="text-3xl font-bold text-slate-900 dark:text-white mt-1">{{ stats.total_platforms }}</p>
            <p class="text-xs text-slate-400 dark:text-slate-500 mt-1">Active infrastructure stacks</p>
          </div>
          <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/50 dark:to-indigo-800/40 flex items-center justify-center">
            <ServerStackIcon class="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          </div>
        </div>
      </Card>

      <Card hover>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">Est. Monthly Cost</p>
            <p class="text-2xl font-bold text-slate-900 dark:text-white mt-1">{{ stats.estimated_monthly_cost }}</p>
            <p class="text-xs text-slate-400 dark:text-slate-500 mt-1">Based on current resources</p>
          </div>
          <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900/50 dark:to-amber-800/40 flex items-center justify-center">
            <CurrencyDollarIcon class="h-6 w-6 text-amber-600 dark:text-amber-400" />
          </div>
        </div>
      </Card>
    </div>

    <!-- Platforms List -->
    <Card :padding="false">
      <template #header>
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-slate-900 dark:text-white">Platform Stacks</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Manage your infrastructure platforms provisioned via Crossplane</p>
          </div>
          <Badge variant="primary">{{ filteredPlatforms.length }} platforms</Badge>
        </div>
      </template>

      <div v-if="loading" class="p-12">
        <LoadingSpinner text="Loading platforms..." />
      </div>

      <EmptyState
        v-else-if="filteredPlatforms.length === 0"
        title="No platforms yet"
        description="Get started by creating a new platform stack to provision infrastructure via Crossplane and ArgoCD."
      >
        <template #icon>
          <ServerStackIcon class="w-8 h-8 text-slate-400" />
        </template>
        <template #action>
          <Button variant="primary" @click="showCreateModal = true">
            <template #icon>
              <PlusIcon class="h-4 w-4" />
            </template>
            Create Your First Platform
          </Button>
        </template>
      </EmptyState>

      <ul v-else class="divide-y divide-slate-100 dark:divide-slate-800">
        <li v-for="platform in filteredPlatforms" :key="platform.id" class="group">
          <div class="flex items-center justify-between px-6 py-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all duration-200">
            <div class="flex items-center min-w-0 gap-x-4">
              <div class="relative">
                <div :class="[
                  'h-14 w-14 rounded-xl flex items-center justify-center shadow-lg transition-shadow',
                  getPlatformStatusClass(platform.status)
                ]">
                  <ServerStackIcon class="h-7 w-7 text-white" />
                </div>
                <!-- Cloud Provider Badge -->
                <div :class="[
                  'absolute -bottom-1 -right-1 h-6 w-6 rounded-full flex items-center justify-center shadow-sm border-2 border-white dark:border-slate-900',
                  getCloudBadgeClass(platform.cloud_provider)
                ]">
                  <span class="text-[8px] font-bold text-white">
                    {{ platform.cloud_provider?.toUpperCase()?.slice(0, 3) }}
                  </span>
                </div>
              </div>
              <div class="min-w-0 flex-auto">
                <div class="flex items-center gap-2">
                  <p class="text-base font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">
                    {{ platform.name }}
                  </p>
                  <StatusBadge :status="platform.status" />
                  <Badge v-for="env in platform.envs || []" :key="env" variant="purple" size="xs">
                    {{ env }}
                  </Badge>
                  <Badge v-if="platform.type" variant="info" size="xs">
                    {{ formatPlatformType(platform.type) }}
                  </Badge>
                </div>
                <div class="mt-1 flex items-center gap-x-3 text-sm text-slate-500 dark:text-slate-400">
                  <span class="inline-flex items-center gap-1">
                    <CloudIcon class="h-3 w-3" />
                    {{ platform.cloud_provider?.toUpperCase() }}
                  </span>
                  <span>•</span>
                  <span>{{ platform.region }}</span>
                  <span v-if="platform.vpc_id">•</span>
                  <span v-if="platform.vpc_id" class="font-mono text-xs bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded">{{ platform.vpc_id }}</span>
                </div>
                <!-- Quick navigation links -->
                <div class="mt-2 flex items-center gap-3">
                  <router-link 
                    :to="`/platforms/${platform.id}`"
                    class="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    <EyeIcon class="h-3.5 w-3.5" />
                    View Details
                  </router-link>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <div class="text-right mr-4">
                <p class="text-xs text-slate-500 dark:text-slate-400">Created</p>
                <p class="text-sm text-slate-700 dark:text-slate-300">{{ formatDate(platform.created_at) }}</p>
              </div>
              <Button variant="secondary" size="sm" @click="viewPlatform(platform)">
                <template #icon>
                  <EyeIcon class="h-4 w-4" />
                </template>
                View
              </Button>
              <Button v-if="canDeletePlatform" variant="danger" size="sm" @click="confirmDelete(platform)">
                <template #icon>
                  <TrashIcon class="h-4 w-4" />
                </template>
              </Button>
            </div>
          </div>
        </li>
      </ul>
    </Card>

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
              <DialogPanel class="w-full max-w-3xl transform overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-xl transition-all">
                <div class="px-6 py-5">
                  <div class="flex items-center justify-between mb-6">
                    <div>
                      <DialogTitle class="text-xl font-semibold text-slate-900 dark:text-white">Create Platform Stack</DialogTitle>
                      <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Configure your infrastructure platform for Crossplane provisioning</p>
                    </div>
                    <button @click="showCreateModal = false" class="text-slate-400 hover:text-slate-500">
                      <XMarkIcon class="h-6 w-6" />
                    </button>
                  </div>

                  <form @submit.prevent="createPlatform" class="space-y-6">
                    <!-- Platform Name & Description -->
                    <div class="grid grid-cols-2 gap-4">
                      <div>
                        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Platform Name</label>
                        <input 
                          v-model="newPlatform.name" 
                          type="text" 
                          placeholder="e.g., my-platform"
                          class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          required
                        />
                      </div>
                      <div>
                        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description (Optional)</label>
                        <input 
                          v-model="newPlatform.description" 
                          type="text" 
                          placeholder="Brief description"
                          class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                      </div>
                    </div>

                    <!-- Cloud Provider & Platform Type -->
                    <div class="grid grid-cols-2 gap-4">
                      <div>
                        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Cloud Provider</label>
                        <select 
                          v-model="newPlatform.cloud_provider" 
                          @change="onCloudProviderChange"
                          class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        >
                          <option v-for="provider in cloudProviders" :key="provider.id" :value="provider.id" :disabled="!provider.enabled">
                            {{ provider.name }}{{ provider.coming_soon ? ' (Coming Soon)' : '' }}
                          </option>
                        </select>
                      </div>
                      <div>
                        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Platform Type</label>
                        <select 
                          v-model="newPlatform.type"
                          class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        >
                          <option v-for="ptype in availablePlatformTypes" :key="ptype.id" :value="ptype.id" :disabled="!ptype.enabled">
                            {{ ptype.name }}{{ ptype.coming_soon ? ' (Coming Soon)' : '' }}
                          </option>
                        </select>
                      </div>
                    </div>

                    <!-- Region -->
                    <div>
                      <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Region</label>
                      <select 
                        v-model="newPlatform.region"
                        class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      >
                        <option v-for="region in availableRegions" :key="region.value" :value="region.value">
                          {{ region.label }}
                        </option>
                      </select>
                    </div>

                    <!-- Environments -->
                    <div>
                      <div class="flex items-center justify-between mb-2">
                        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300">Environments</label>
                        <button type="button" @click="addEnv" class="text-indigo-600 hover:text-indigo-700 text-sm font-medium">
                          + Add Environment
                        </button>
                      </div>
                      <p class="text-xs text-slate-500 dark:text-slate-400 mb-3">Define the environments for this platform (e.g., DEV, QA, PROD)</p>
                      <div class="flex flex-wrap gap-2">
                        <div v-for="(env, index) in newPlatform.envs" :key="index" class="flex items-center gap-1 bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-700 rounded-lg px-3 py-1.5">
                          <input 
                            v-model="newPlatform.envs[index]" 
                            type="text" 
                            placeholder="ENV"
                            class="w-20 bg-transparent border-0 text-sm font-medium text-purple-700 dark:text-purple-300 focus:ring-0 p-0"
                          />
                          <button type="button" @click="removeEnv(index)" class="text-purple-400 hover:text-purple-600">
                            <XMarkIcon class="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <!-- VPC Configuration -->
                    <div class="border-t border-slate-200 dark:border-slate-700 pt-6">
                      <h4 class="text-sm font-semibold text-slate-900 dark:text-white mb-4">VPC Configuration</h4>
                      <div class="grid grid-cols-2 gap-4">
                        <div>
                          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">VPC ID</label>
                          <input 
                            v-model="newPlatform.vpc_id" 
                            type="text" 
                            placeholder="vpc-xxxxxxxxxxxxxxxxx"
                            class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white font-mono text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            required
                          />
                        </div>
                        <div>
                          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">VPC CIDR</label>
                          <input 
                            v-model="newPlatform.vpc_cidr" 
                            type="text" 
                            placeholder="10.0.0.0/16"
                            class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white font-mono text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <!-- Kubernetes Cluster Configuration -->
                    <div v-if="isK8sPlatformType" class="border-t border-slate-200 dark:border-slate-700 pt-6">
                      <h4 class="text-sm font-semibold text-slate-900 dark:text-white mb-4">Kubernetes Cluster Configuration</h4>
                      <div class="grid grid-cols-2 gap-4">
                        <div>
                          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Cluster Name</label>
                          <input 
                            v-model="newPlatform.cluster_name" 
                            type="text" 
                            placeholder="my-cluster"
                            class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Kubernetes Version</label>
                          <select 
                            v-model="newPlatform.k8s_version"
                            class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          >
                            <option value="1.29">1.29</option>
                            <option value="1.28">1.28</option>
                            <option value="1.27">1.27</option>
                          </select>
                        </div>
                      </div>
                      <div class="grid grid-cols-3 gap-4 mt-4">
                        <div>
                          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Instance Type</label>
                          <select 
                            v-model="newPlatform.instance_type"
                            class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          >
                            <option value="t3.medium">t3.medium</option>
                            <option value="t3.large">t3.large</option>
                            <option value="t3.xlarge">t3.xlarge</option>
                            <option value="m5.large">m5.large</option>
                            <option value="m5.xlarge">m5.xlarge</option>
                          </select>
                        </div>
                        <div>
                          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Min Nodes</label>
                          <input 
                            v-model.number="newPlatform.min_nodes" 
                            type="number" 
                            min="1"
                            class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Max Nodes</label>
                          <input 
                            v-model.number="newPlatform.max_nodes" 
                            type="number" 
                            min="1"
                            class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                    </div>

                    <!-- Actions -->
                    <div class="flex items-center justify-end gap-3 pt-6 border-t border-slate-200 dark:border-slate-700">
                      <Button variant="secondary" @click="showCreateModal = false">Cancel</Button>
                      <Button type="submit" variant="primary" :loading="creating">
                        <template #icon>
                          <ServerStackIcon class="h-4 w-4" />
                        </template>
                        {{ creating ? 'Creating...' : 'Create Platform' }}
                      </Button>
                    </div>
                  </form>
                </div>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>

    <!-- GitOps Settings Modal -->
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
              <DialogPanel class="w-full max-w-lg transform overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-xl transition-all">
                <div class="px-6 py-5">
                  <div class="flex items-center justify-between mb-6">
                    <div>
                      <DialogTitle class="text-xl font-semibold text-slate-900 dark:text-white">GitOps Settings</DialogTitle>
                      <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Configure your global GitOps repository</p>
                    </div>
                    <button @click="showSettingsModal = false" class="text-slate-400 hover:text-slate-500">
                      <XMarkIcon class="h-6 w-6" />
                    </button>
                  </div>

                  <form @submit.prevent="saveGitOpsSettings" class="space-y-4">
                    <div>
                      <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Repository URL</label>
                      <input 
                        v-model="gitOpsSettings.repo_url" 
                        type="text" 
                        placeholder="https://github.com/org/repo.git"
                        class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Branch</label>
                      <input 
                        v-model="gitOpsSettings.branch" 
                        type="text" 
                        placeholder="main"
                        class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Base Path</label>
                      <input 
                        v-model="gitOpsSettings.base_path" 
                        type="text" 
                        placeholder="crossplane/environments"
                        class="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                    <div class="flex items-center justify-end gap-3 pt-4">
                      <Button variant="secondary" @click="showSettingsModal = false">Cancel</Button>
                      <Button type="submit" variant="primary" :loading="savingSettings">Save Settings</Button>
                    </div>
                  </form>
                </div>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>

    <!-- Delete Confirmation Modal -->
    <TransitionRoot appear :show="showDeleteModal" as="template">
      <Dialog as="div" @close="showDeleteModal = false" class="relative z-50">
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
              <DialogPanel class="w-full max-w-md transform overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-xl transition-all">
                <div class="p-6">
                  <div class="flex items-center gap-4 mb-4">
                    <div class="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center">
                      <ExclamationTriangleIcon class="h-6 w-6 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                      <DialogTitle class="text-lg font-semibold text-slate-900 dark:text-white">Delete Platform</DialogTitle>
                      <p class="text-sm text-slate-500 dark:text-slate-400">This action cannot be undone.</p>
                    </div>
                  </div>
                  <p class="text-sm text-slate-600 dark:text-slate-300 mb-6">
                    Are you sure you want to delete <strong>{{ platformToDelete?.name }}</strong>? All associated resources will be removed.
                  </p>
                  <div class="flex items-center justify-end gap-3">
                    <Button variant="secondary" @click="showDeleteModal = false">Cancel</Button>
                    <Button variant="danger" :loading="deleting" @click="deletePlatform">Delete Platform</Button>
                  </div>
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
import { useRouter } from 'vue-router'
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionRoot,
  TransitionChild,
} from '@headlessui/vue'
import {
  ServerStackIcon,
  PlusIcon,
  Cog6ToothIcon,
  CurrencyDollarIcon,
  CloudIcon,
  EyeIcon,
  TrashIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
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

const router = useRouter()
const { canCreatePlatform, canDeletePlatform, canUpdateSettings, isAdmin } = usePermissions()

const loading = ref(true)
const creating = ref(false)
const deleting = ref(false)
const savingSettings = ref(false)
const searchQuery = ref('')
const platforms = ref([])
const cloudProviders = ref([])
const stats = ref({
  total_platforms: 0,
  estimated_monthly_cost: '$0'
})

// Modals
const showCreateModal = ref(false)
const showSettingsModal = ref(false)
const showDeleteModal = ref(false)
const platformToDelete = ref(null)

// Form data
const newPlatform = ref({
  name: '',
  description: '',
  cloud_provider: 'aws',
  type: 'aws-eks',
  region: 'us-east-1',
  vpc_id: '',
  vpc_cidr: '10.0.0.0/16',
  envs: ['DEV', 'PROD'],
  cluster_name: '',
  k8s_version: '1.29',
  instance_type: 't3.medium',
  min_nodes: 2,
  max_nodes: 5,
  subnets: [],
  tags: []
})

const gitOpsSettings = ref({
  repo_url: '',
  branch: 'main',
  base_path: 'crossplane/environments'
})

const filteredPlatforms = computed(() => {
  if (!searchQuery.value) return platforms.value
  const query = searchQuery.value.toLowerCase()
  return platforms.value.filter(p => 
    p.name?.toLowerCase().includes(query) ||
    p.cloud_provider?.toLowerCase().includes(query) ||
    p.region?.toLowerCase().includes(query)
  )
})

const availablePlatformTypes = computed(() => {
  const provider = cloudProviders.value.find(p => p.id === newPlatform.value.cloud_provider)
  return provider?.platform_types || []
})

const availableRegions = computed(() => {
  const provider = cloudProviders.value.find(p => p.id === newPlatform.value.cloud_provider)
  return provider?.regions || []
})

const isK8sPlatformType = computed(() => {
  const type = newPlatform.value.type
  return type?.includes('eks') || type?.includes('aks') || type?.includes('gke')
})

function getPlatformStatusClass(status) {
  const classes = {
    healthy: 'bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 shadow-emerald-500/20',
    pending: 'bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 shadow-amber-500/20',
    failed: 'bg-gradient-to-br from-red-500 via-red-600 to-red-700 shadow-red-500/20'
  }
  return classes[status] || 'bg-gradient-to-br from-slate-500 via-slate-600 to-slate-700 shadow-slate-500/20'
}

function getCloudBadgeClass(provider) {
  const classes = {
    aws: 'bg-orange-500',
    azure: 'bg-blue-500',
    gcp: 'bg-red-500'
  }
  return classes[provider] || 'bg-slate-500'
}

function formatPlatformType(type) {
  const types = {
    'aws-eks': 'EKS',
    'aws-ec2': 'EC2',
    'aws-ecs': 'ECS',
    'azure-aks': 'AKS',
    'gcp-gke': 'GKE'
  }
  return types[type] || type?.toUpperCase()
}

function formatDate(dateString) {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

function onCloudProviderChange() {
  const provider = cloudProviders.value.find(p => p.id === newPlatform.value.cloud_provider)
  if (provider?.platform_types?.length > 0) {
    newPlatform.value.type = provider.platform_types.find(t => t.enabled)?.id || provider.platform_types[0].id
  }
  if (provider?.regions?.length > 0) {
    newPlatform.value.region = provider.regions[0].value
  }
}

function addEnv() {
  newPlatform.value.envs.push('')
}

function removeEnv(index) {
  newPlatform.value.envs.splice(index, 1)
}

function viewPlatform(platform) {
  router.push(`/platforms/${platform.id || platform.name}`)
}

function confirmDelete(platform) {
  platformToDelete.value = platform
  showDeleteModal.value = true
}

async function fetchData() {
  try {
    loading.value = true
    
    const [platformsResponse, providersResponse, statsData, settingsData] = await Promise.all([
      originApi.getPlatforms().catch(() => ({ platforms: [] })),
      originApi.getCloudProviders().catch(() => ({ providers: [] })),
      originApi.getPlatformStats().catch(() => ({})),
      originApi.getGitOpsSettings().catch(() => ({}))
    ])
    
    // Extract arrays from response objects
    platforms.value = platformsResponse?.platforms || platformsResponse || []
    cloudProviders.value = providersResponse?.providers || providersResponse || []
    stats.value = {
      total_platforms: statsData?.total_platforms || platforms.value.length,
      estimated_monthly_cost: statsData?.estimated_monthly_cost || '$0'
    }
    
    if (settingsData) {
      gitOpsSettings.value = {
        repo_url: settingsData.repo_url || '',
        branch: settingsData.branch || 'main',
        base_path: settingsData.base_path || 'crossplane/environments'
      }
    }
  } catch (err) {
    console.error('Failed to fetch data:', err)
  } finally {
    loading.value = false
  }
}

async function createPlatform() {
  try {
    creating.value = true
    
    const payload = {
      ...newPlatform.value,
      envs: newPlatform.value.envs.filter(e => e.trim())
    }
    
    await originApi.createPlatform(payload)
    showCreateModal.value = false
    
    // Reset form
    newPlatform.value = {
      name: '',
      description: '',
      cloud_provider: 'aws',
      type: 'aws-eks',
      region: 'us-east-1',
      vpc_id: '',
      vpc_cidr: '10.0.0.0/16',
      envs: ['DEV', 'PROD'],
      cluster_name: '',
      k8s_version: '1.29',
      instance_type: 't3.medium',
      min_nodes: 2,
      max_nodes: 5,
      subnets: [],
      tags: []
    }
    
    await fetchData()
  } catch (err) {
    console.error('Failed to create platform:', err)
    alert('Failed to create platform: ' + err.message)
  } finally {
    creating.value = false
  }
}

async function deletePlatform() {
  if (!platformToDelete.value) return
  
  try {
    deleting.value = true
    await originApi.deletePlatform(platformToDelete.value.id || platformToDelete.value.name)
    showDeleteModal.value = false
    platformToDelete.value = null
    await fetchData()
  } catch (err) {
    console.error('Failed to delete platform:', err)
    alert('Failed to delete platform: ' + err.message)
  } finally {
    deleting.value = false
  }
}

async function saveGitOpsSettings() {
  try {
    savingSettings.value = true
    await originApi.updateGitOpsSettings(gitOpsSettings.value)
    showSettingsModal.value = false
  } catch (err) {
    console.error('Failed to save settings:', err)
    alert('Failed to save settings: ' + err.message)
  } finally {
    savingSettings.value = false
  }
}

onMounted(() => {
  fetchData()
})
</script>
