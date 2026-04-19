<template>
  <div class="retailer-dashboard page-container">
    <div class="page-header">
      <h2 class="page-title">零售主页</h2>
      <div class="page-description">欢迎回来,零售方</div>
    </div>

    <div class="stats-grid">
      <div class="stat-card orders-card">
        <div class="stat-icon">📦</div>
        <div class="stat-content">
          <div class="stat-value">{{ todayOrdersCount }}</div>
          <div class="stat-label">今日订单</div>
        </div>
      </div>
      
      <div class="stat-card customers-card">
        <div class="stat-icon">👥</div>
        <div class="stat-content">
          <div class="stat-value">{{ todayCustomersCount }}</div>
          <div class="stat-label">今日客流</div>
        </div>
      </div>
      
      <div class="stat-card revenue-card">
        <div class="stat-icon">💰</div>
        <div class="stat-content">
          <div class="stat-value">{{ todayRevenue }}</div>
          <div class="stat-label">今日营收</div>
        </div>
      </div>
      
      <div class="stat-card inventory-card">
        <div class="stat-icon">📊</div>
        <div class="stat-content">
          <div class="stat-value">{{ lowStockCount }}</div>
          <div class="stat-label">库存预警</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const todayOrdersCount = ref(45)
const todayCustomersCount = ref(128)
const todayRevenue = ref('¥3,580')
const lowStockCount = ref(8)

const loadData = () => {
  todayOrdersCount.value = 45
  todayCustomersCount.value = 128
  todayRevenue.value = '¥3,580'
  lowStockCount.value = 8
}

onMounted(() => loadData())
</script>

<style scoped>
.retailer-dashboard {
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

.stat-card.orders-card {
  background: #e6f7ff;
  border-color: #1890ff;
}

.stat-card.customers-card {
  background: #f6ffed;
  border-color: #52c41a;
}

.stat-card.revenue-card {
  background: #fff7e6;
  border-color: #faad14;
}

.stat-card.inventory-card {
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
