import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import federation from '@originjs/vite-plugin-federation'
import path from 'path'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'originMfe',
      filename: 'remoteEntry.js',
      exposes: {
        './OriginApp': './src/App.vue',
        './DashboardView': './src/views/DashboardView.vue',
        './PlatformsView': './src/views/PlatformsView.vue',
        './PlatformDetailView': './src/views/PlatformDetailView.vue',
        './EnvironmentsView': './src/views/EnvironmentsView.vue',
      },
      shared: ['vue', 'vue-router']
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    port: 3001,
    cors: true,
    hmr: { port: 3001 }
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
    modulePreload: false
  }
})
