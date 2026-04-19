<template>
  <div class="logistics-dashboard page-container">
    <div class="page-header">
      <h2 class="page-title">物流主页</h2>
      <div class="page-description">欢迎回来,物流方</div>
    </div>

    <div class="stats-grid">
      <div class="stat-card delivery-card">
        <div class="stat-icon">🚚</div>
        <div class="stat-content">
          <div class="stat-value">{{ activeDeliveriesCount }}</div>
          <div class="stat-label">进行中配送</div>
        </div>
      </div>
      
      <div class="stat-card pending-card">
        <div class="stat-icon">⏳</div>
        <div class="stat-content">
          <div class="stat-value">{{ pendingDeliveriesCount }}</div>
          <div class="stat-label">待接单配送</div>
        </div>
      </div>
      
      <div class="stat-card distance-card">
        <div class="stat-icon">📍</div>
        <div class="stat-content">
          <div class="stat-value">{{ totalDistance }}</div>
          <div class="stat-label">本月总里程</div>
        </div>
      </div>
      
      <div class="stat-card rating-card">
        <div class="stat-icon">⭐</div>
        <div class="stat-content">
          <div class="stat-value">{{ averageRating }}</div>
          <div class="stat-label">平均评分</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const todayDate = ref(new Date().toLocaleDateString('zh-CN', { 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric' 
}))

const activeDeliveriesCount = ref(5)
const pendingDeliveriesCount = ref(3)
const totalDistance = ref('1,250 km')
const averageRating = ref('4.8')

const loadData = () => {
  activeDeliveriesCount.value = 5
  pendingDeliveriesCount.value = 3
  totalDistance.value = '1,250 km'
  averageRating.value = '4.8'
}

onMounted(() => loadData())
</script>

<style scoped>
.logistics-dashboard {
  padding: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  padding: 20px;
  background: white;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #d9d9d9;
  transition: all 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.stat-card.delivery-card {
  background: #e6f7ff;
  border-color: #1890ff;
}

.stat-card.pending-card {
  background: #fff7e6;
  border-color: #faad14;
}

.stat-card.distance-card {
  background: #e6fffb;
  border-color: #20c997;
}

.stat-card.rating-card {
  background: #fff1f0;
  border-color: #ff4d4f;
}

.stat-icon {
  font-size: 36px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .stat-icon {
    font-size: 32px;
    width: 50px;
    height: 50px;
  }
  
  .stat-value {
    font-size: 20px;
  }
}
</style>
