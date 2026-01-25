// Origin MFE Configuration
// This file is loaded before the app starts and can be replaced via ConfigMap in Kubernetes
window.__ORIGIN_CONFIG__ = {
  // Application
  APP_TITLE: 'Origin',
  APP_DESCRIPTION: 'Platform management and infrastructure provisioning',
  
  // Authentication (for standalone mode - OAuth2 Authorization Code with PKCE)
  // Using same client as shell to avoid token audience issues when embedded
  AUTH_ENABLED: true,
  AUTH_AUTHORITY: 'https://authentik.konsolit.org/application/o/plate-local/',
  AUTH_CLIENT_ID: 'LL5SrnhX42gRML23o1DWpn9d09IWUIMKcPZXhtmt',
  AUTH_REDIRECT_URI: 'http://localhost:3001/',
  AUTH_POST_LOGOUT_REDIRECT_URI: 'http://localhost:3001/',
  AUTH_SCOPE: 'openid profile email',

  // API Endpoint
  ORIGIN_API_URL: 'http://localhost:8081/api/v1',
  
  // Features
  ENABLE_DARK_MODE: true,
  
  // Refresh intervals (in milliseconds)
  REFRESH_INTERVAL: 30000, // 30 seconds
}
