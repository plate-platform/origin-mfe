/**
 * Origin API Service
 * 
 * Handles platforms, clusters, cloud providers, and infrastructure management.
 * Routes to the origin service (port 8081).
 */

const ORIGIN_API_BASE = 'http://localhost:8081/api/v1'

/**
 * Get the authentication token from the shell or localStorage
 */
function getAuthToken() {
  // Check for shell-provided token first (when embedded)
  if (window.__PLATE_AUTH_TOKEN__) {
    return window.__PLATE_AUTH_TOKEN__
  }
  // Fall back to localStorage (standalone mode)
  return localStorage.getItem('plate_auth_token')
}

/**
 * Make an authenticated API request
 */
async function apiRequest(method, path, data = null) {
  const token = getAuthToken()
  
  const headers = {
    'Content-Type': 'application/json',
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  const config = {
    method,
    headers,
  }
  
  if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    config.body = JSON.stringify(data)
  }
  
  const url = `${ORIGIN_API_BASE}${path}`
  
  try {
    const response = await fetch(url, config)
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || errorData.error || `HTTP ${response.status}`)
    }
    
    // Handle 204 No Content
    if (response.status === 204) {
      return null
    }
    
    return await response.json()
  } catch (error) {
    console.error(`[Origin API] ${method} ${path} failed:`, error)
    throw error
  }
}

/**
 * Origin API client
 */
export const originApi = {
  // Platform management
  getPlatforms: () => apiRequest('GET', '/platforms'),
  
  getPlatform: (id) => apiRequest('GET', `/platforms/${id}`),
  
  createPlatform: (data) => apiRequest('POST', '/platforms', data),
  
  updatePlatform: (id, data) => apiRequest('PUT', `/platforms/${id}`, data),
  
  deletePlatform: (id) => apiRequest('DELETE', `/platforms/${id}`),

  getPlatformProjects: (platformName) => 
    apiRequest('GET', `/platforms/${platformName}/projects`),
  
  getPlatformDeployments: (platformName) => 
    apiRequest('GET', `/platforms/${platformName}/deployments`),

  // Platform status (from Supabase via backend)
  getPlatformStatus: (platformName) => 
    apiRequest('GET', `/platforms/${platformName}/status`),
  
  getPlatformStatusEvents: (platformName) => 
    apiRequest('GET', `/platforms/${platformName}/status/events`),

  // Cloud providers
  getCloudProviders: () => apiRequest('GET', '/cloud-providers'),

  // GitOps settings
  getGitOpsSettings: () => apiRequest('GET', '/settings/gitops'),
  
  updateGitOpsSettings: (data) => apiRequest('PUT', '/settings/gitops', data),

  // Platform statistics
  getPlatformStats: () => apiRequest('GET', '/stats'),

  // Generic CRUD operations
  get: (path) => apiRequest('GET', path),
  post: (path, data) => apiRequest('POST', path, data),
  put: (path, data) => apiRequest('PUT', path, data),
  delete: (path) => apiRequest('DELETE', path),
  patch: (path, data) => apiRequest('PATCH', path, data)
}

export default originApi
