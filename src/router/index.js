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

// Detect if running inside shell (embedded mode)
// When embedded, shell mounts at /origin, so we need base path
const isEmbedded = window.self !== window.top || window.__PLATE_SHELL__ === true
const base = isEmbedded ? '/origin' : '/'

console.log('[Origin Router] Configuration:', { isEmbedded, base })

const router = createRouter({
  history: createWebHistory(base),
  routes
})

// Debug routing
router.beforeEach((to, from) => {
  console.log('[Origin Router] Navigating:', { from: from.fullPath, to: to.fullPath, base })
  return true
})

// Update document title on route change
router.afterEach((to) => {
  console.log('[Origin Router] Route changed to:', to.fullPath)
  document.title = to.meta.title 
    ? `${to.meta.title} - Origin` 
    : 'Origin Management'
  
  // When embedded in shell, notify parent of route changes so browser URL updates
  if (isEmbedded && window.parent !== window) {
    const fullPath = base + to.fullPath
    console.log('[Origin Router] Notifying parent of route change:', fullPath)
    window.parent.postMessage({
      type: 'plate:mfe:route-change',
      mfe: 'origin',
      path: fullPath
    }, '*')
  }
})

export default router
