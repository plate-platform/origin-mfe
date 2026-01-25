import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('../views/DashboardView.vue'),
    meta: { title: 'Dashboard' }
  },
  {
    path: '/platforms',
    name: 'Platforms',
    component: () => import('../views/PlatformsView.vue'),
    meta: { title: 'Platforms' }
  },
  {
    path: '/platforms/:id',
    name: 'PlatformDetail',
    component: () => import('../views/PlatformDetailView.vue'),
    meta: { title: 'Platform Details' }
  },
  {
    path: '/environments',
    name: 'Environments',
    component: () => import('../views/EnvironmentsView.vue'),
    meta: { title: 'Environments' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
