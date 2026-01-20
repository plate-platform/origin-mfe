<script setup>
import { ref } from 'vue'

const stats = ref([
  { label: 'Total Infrastructure', value: '47' },
  { label: 'Active Deployments', value: '23' },
  { label: 'Health Status', value: '98%' },
  { label: 'Avg Response Time', value: '45ms' },
])
</script>

<template>
  <div class="origin-container">
    <div class="header">
      <h1>🏗️ Origin - Infrastructure Management</h1>
      <p>Manage and monitor your infrastructure resources</p>
    </div>
    
    <div class="stats-grid">
      <div v-for="stat in stats" :key="stat.label" class="stat-card">
        <div class="stat-value">{{ stat.value }}</div>
        <div class="stat-label">{{ stat.label }}</div>
      </div>
    </div>
    
    <div class="content">
      <h2>Infrastructure Resources</h2>
      <p>Your infrastructure resources and deployments will be displayed here.</p>
    </div>
  </div>
</template>

<style scoped>
.origin-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
  color: white;
}

.header {
  margin-bottom: 2rem;
}

.header h1 {
  font-size: 2.5rem;
  margin: 0 0 0.5rem 0;
}

.header p {
  font-size: 1.1rem;
  opacity: 0.9;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  padding: 1.5rem;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.stat-value {
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 0.9rem;
  opacity: 0.8;
}

.content {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  padding: 2rem;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.content h2 {
  margin-top: 0;
}
</style>
