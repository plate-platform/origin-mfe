import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import federation from '@originjs/vite-plugin-federation'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'originMfe',
      filename: 'remoteEntry.js',
      exposes: {
        './OriginApp': './src/App.vue',
      },
      shared: ['vue', 'vue-router']
    })
  ],
  server: {
    port: 3001,
    cors: true
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
    modulePreload: false
  }
})
