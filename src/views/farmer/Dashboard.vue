<template>
  <!-- 仪表盘 -->
  <div class="dashboard">
    <div class="dashboard-header">
      <div class="welcome-text">
        <div class="poem-quote">
          <span class="poem-text">「春播千粒盼秋实，汗滴禾下土生金」</span>
        </div>
        <h2>欢迎回来，勤劳的农户</h2>
        <p>{{ todayDate }} 天气 : {{ weatherInfo.text }} {{ weatherInfo.temperature }}</p>
      </div>
      <div class="logout-section">
      </div>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card order-card">
        <div class="stat-icon">📋</div>
        <div class="stat-content">
          <div class="stat-value">{{ unviewedOrdersCount }}</div>
          <div class="stat-label">待查看订单</div>
        </div>
      </div>
      
      <div class="stat-card alert-card" @click="showAlertDetails">
        <div class="stat-icon">⚠️</div>
        <div class="stat-content">
          <div class="stat-value">{{ unhandledAlertsCount }}</div>
          <div class="stat-label">未处理警告</div>
        </div>
      </div>
      
      <div class="stat-card inventory-card">
        <div class="stat-icon">📦</div>
        <div class="stat-content">
          <div class="stat-value">{{ inventoryAlertCount }}</div>
                <div class="stat-label">库存预警</div>
        </div>
      </div>
      
      <div class="stat-card sales-card">
        <div class="stat-icon">💰</div>
        <div class="stat-content">
          <div class="stat-value">{{ orderStats?.todaySales}}</div>
          <div class="stat-label">今日销售额</div>
        </div>
      </div>
    </div>
    
    <div class="quick-actions-banner">
      <div class="quick-actions-grid">
        <div class="quick-action-item xlarge-item" @click="router.push('/orders')" style="grid-column: 1; grid-row: 1 / span 2;">
          <div class="action-icon">
            📋
            <div v-if="unviewedOrdersCount > 0" class="action-badge">{{ unviewedOrdersCount }}</div>
          </div>
          <div class="action-name">管理订单</div>
        </div>
        <div class="quick-action-item medium-item" @click="router.push('/iot-monitor')" style="grid-column: 2; grid-row: 1;">
          <div class="action-icon">
            🌡️
            <div v-if="unhandledAlertsCount > 0" class="action-badge">{{ unhandledAlertsCount }}</div>
          </div>
          <div class="action-name">环境监控</div>
        </div>
        <div class="quick-action-item small-item" @click="router.push('/inventory')" style="grid-column: 3; grid-row: 1;">
          <div class="action-icon">
            📦
            <div v-if="inventoryAlertCount && inventoryAlertCount > 0" class="action-badge">{{ inventoryAlertCount }}</div>
          </div>
          <div class="action-name">库存管理</div>
        </div>
        <div class="quick-action-item small-item" @click="router.push('/agricultural-supply')" style="grid-column: 2; grid-row: 2;">
          <div class="action-icon">🌱</div>
          <div class="action-name">农资管理</div>
        </div>
        <div class="quick-action-item small-item" @click="router.push('/rules')" style="grid-column: 3; grid-row: 2;">
          <div class="action-icon">⚙️</div>
          <div class="action-name">系统设置</div>
        </div>
      </div>
    </div>
    
    <!-- 警告详情对话框 -->
    <a-modal
      v-model:open="alertModalVisible"
      title="警告详情"
      ok-text="关闭"
      :cancel-button-props="{ style: { display: 'none' } }"
      @ok="alertModalVisible = false"
      width="800px"
      :destroyOnClose="true"
    >
      <div class="alert-details-container">
        <div class="alert-summary">
          <div class="summary-item">
            <span class="summary-label">总警告数：</span>
            <span class="summary-value">{{ alerts.length }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">未处理：</span>
            <span class="summary-value unhandled">{{ unhandledAlertsCount }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">已处理：</span>
            <span class="summary-value handled">{{ handledAlertsCount }}</span>
          </div>
        </div>
        
        <a-divider />
        
        <div class="alerts-list">
          <div v-if="alerts.length === 0" class="no-alerts">
            <div class="no-alerts-icon">🎉</div>
            <div class="no-alerts-text">暂无警告信息</div>
            <div class="no-alerts-subtext">系统运行正常</div>
          </div>
          <div v-else>
            <div 
              v-for="alert in alerts" 
              :key="alert.id" 
              class="alert-item"
              :class="getAlertItemClass(alert)"
            >
              <div class="alert-icon">
                {{ getAlertIcon(alert.level) }}
              </div>
              <div class="alert-content">
                <div class="alert-title">{{ alert.message }}</div>
                <div class="alert-meta">
                  <span class="alert-level">
                    <a-tag :color="getAlertLevelColor(alert.level)">
                      {{ getAlertLevelText(alert.level) }}
                    </a-tag>
                  </span>
                  <span class="alert-type">类型: {{ alert.type }}</span>
                  <span class="alert-device">设备: {{ alert.device }}</span>
                  <span class="alert-time">{{ formatTime(alert.time) }}</span>
                </div>
              </div>
              <div class="alert-status">
                <a-tag :color="alert.warning_status === 'handled' ? 'green' : 'orange'">
                  {{ alert.warning_status === 'handled' ? '已处理' : '未处理' }}
                </a-tag>
              </div>
            </div>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script>
import { ref, onMounted, computed} from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

export default {
  name: 'Dashboard',
  setup() {
    const store = useStore()
    const router = useRouter()
    
    // 计算属性
    const allAlerts = computed(() => store.state.iotData.alerts || [])
    const alerts = computed(() => allAlerts.value.slice(0, 5))
    const orderStats = computed(() => store.state.orders.statistics)
    const inventoryList = computed(() => store.state.inventory.inventoryList)
    const inventoryAlertCount = computed(() => {
      return inventoryList.value.filter(item => item.quantity <= item.threshold).length
    })
    const todayDate = computed(() => {
      const date = new Date()
      return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
    })
    
    // 天气信息
    const weatherInfo = ref({
      text: '--',
      temperature: '--',
      city: ''
    })
    
    // 获取天气信息
    const fetchWeather = async () => {
      try {
        const response = await fetch('https://uapis.cn/api/v1/misc/weather', {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
          mode: 'cors'
        })
        
        if (response.ok) {
          const data = await response.json()
          weatherInfo.value = {
            text: data.weather,
            temperature: `${data.temperature}°C`,
            city: '本地'
          }
        } else {
          weatherInfo.value = {
            text: '晴',
            temperature: '--°C',
            city: '本地'
          }
        }
      } catch (error) {
        weatherInfo.value = {
          text: '晴',
          temperature: '--°C',
          city: '本地'
        }
      }
    }
    
    const unviewedOrdersCount = computed(() => {
      const orders = store.state.orders.orderList
      return orders.filter(order => order.status === 'pending').length
    })
    
    const formatTime = (timeStr) => {
      const date = new Date(timeStr)
      const now = new Date()
      const diff = now - date
      const minutes = Math.floor(diff / 60000)
      const hours = Math.floor(diff / 3600000)
      const days = Math.floor(diff / 86400000)
      
      if (minutes < 60) return `${minutes}分钟前`
      if (hours < 24) return `${hours}小时前`
      return `${days}天前`
    }
    
    const alertModalVisible = ref(false)
    
    // 计算属性
    const unhandledAlertsCount = computed(() => {
      return allAlerts.value.filter(alert => alert.warning_status !== 'handled').length
    })
    
    const handledAlertsCount = computed(() => {
      return allAlerts.value.filter(alert => alert.warning_status === 'handled').length
    })
    
    const showAlertDetails = () => {
      alertModalVisible.value = true
    }
    
    const getAlertItemClass = (alert) => {
      return {
        'info': alert.level === 'info',
        'warning': alert.level === 'warning',
        'critical': alert.level === 'critical'
      }
    }
    
    const getAlertIcon = (level) => {
      const icons = {
        info: 'ℹ️',
        warning: '⚠️',
        critical: '🚨'
      }
      return icons[level] || 'ℹ️'
    }
    
    const getAlertLevelColor = (level) => {
      const colors = {
        'Ⅰ': 'red',
        'Ⅱ': 'orange',
        'Ⅲ': 'blue'
      }
      return colors[level] || 'blue'
    }
    
    const getAlertLevelText = (level) => {
      const texts = {
        'Ⅰ': '严重',
        'Ⅱ': '警告',
        'Ⅲ': '信息'
      }
      return texts[level] || '未知'
    }

    // 获取数据
    const fetchData = async () => {
      await store.dispatch('iotData/fetchRealTimeData')
      await store.dispatch('iotData/fetchAlerts')
      await store.dispatch('orders/fetchOrders')
      await store.dispatch('orders/fetchOrderStatistics')
      await store.dispatch('inventory/fetchInventoryList')
      await store.dispatch('traceability/checkBlockchainStatus')
    }
    
    onMounted(async () => {
      await fetchData()
      
      // 获取天气信息
      await fetchWeather()
      
      // 定时更新数据
      setInterval(() => {
        store.dispatch('iotData/fetchRealTimeData')
        store.dispatch('iotData/fetchAlerts')
      }, 10000)
      
      // 每30分钟更新一次天气
      setInterval(() => {
        fetchWeather()
      }, 1800000)
    })
    
    return {
      alerts,
      orderStats,
      inventoryAlertCount,
      todayDate,
      formatTime,
      router,
      allAlerts,
      alertModalVisible,
      unhandledAlertsCount,
      handledAlertsCount,
      showAlertDetails,
      getAlertItemClass,
      getAlertIcon,
      getAlertLevelColor,
      getAlertLevelText,
      unviewedOrdersCount,
      weatherInfo
    }
  }
}
</script>

<style scoped>
.alert-details-container {
  padding: 16px 0;
  font-size: 14px;
}

.alert-summary {
  display: flex;
  gap: 32px; 
  margin-bottom: 20px;
  flex-wrap: wrap; 
}

.alerts-list {
  max-height: 400px; 
  overflow-y: auto;
  padding-right: 8px; 
}

.alert-item {
  display: flex;
  align-items: flex-start;
  padding: 16px; 
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  margin-bottom: 12px; 
  background-color: #ffffff;
  transition: all 0.3s ease;
}

.alert-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06); 
}

.alert-icon {
  font-size: 20px;
  margin-right: 12px; 
  margin-top: 2px;
}
.alert-content {
  flex: 1; 
}
.alert-title {
  font-weight: 500;
  color: #333333;
  margin-bottom: 8px; 
  line-height: 1.5;
}
.alert-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  color: #666666;
  font-size: 12px;
}
.alert-status {
  margin-left: 2px;
  margin-top: 16px;
}

.alerts-list::-webkit-scrollbar {
  width: 6px;
}
.alerts-list::-webkit-scrollbar-thumb {
  background-color: #dcdfe6;
  border-radius: 3px;
}
.alerts-list::-webkit-scrollbar-track {
  background-color: #f5f5f5;
  border-radius: 3px;
}

.dashboard {
  background-color: #f5f7fa;
  min-height: auto;
  display: flex;
  flex-direction: column;
  padding: clamp(12px, 2vh, 20px) clamp(12px, 2vw, 20px);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', 'SimSun', sans-serif;
  position: relative;
  overflow-x: hidden;
  box-sizing: border-box;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 24px;
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.poem-quote {
  margin-bottom: 16px;
  text-align: left;
}

.poem-text {
  font-family: 'Microsoft YaHei', 'SimSun', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #1a5f7a;
  letter-spacing: 0.5px;
}

.welcome-text h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1a5f7a;
}

.welcome-text p {
  margin: 4px 0 0 0;
  font-size: 14px;
  color: #666666;
}

.logout-section {
  display: flex;
  align-items: center;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  padding: 16px;
  background: #ffffff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e0e0e0;
  position: relative;
  overflow: hidden;
  transition: all 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.stat-card.order-card {
  border-left: 4px solid #1a5f7a;
}

.stat-card.alert-card {
  border-left: 4px solid #c72c41;
  cursor: pointer;
  transition: all 0.2s;
}

.alert-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(199, 44, 65, 0.15);
}

.stat-card.inventory-card {
  border-left: 4px solid #d4a017;
}

.stat-card.sales-card {
  border-left: 4px solid #2e8b57;
}

.stat-icon {
  font-size: 22px;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  flex-shrink: 0;
}

.order-card .stat-icon {
  background-color: rgba(26, 95, 122, 0.12);
  color: #1a5f7a;
}

.alert-card .stat-icon {
  background-color: rgba(199, 44, 65, 0.12);
  color: #c72c41;
}

.inventory-card .stat-icon {
  background-color: rgba(212, 160, 23, 0.12);
  color: #d4a017;
}

.sales-card .stat-icon {
  background-color: rgba(46, 139, 87, 0.12);
  color: #2e8b57;
}

.stat-content {
  text-align: left;
  flex: 1;
  min-width: 0;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 4px;
  color: #1a5f7a;
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: #666666;
  font-weight: 500;
}

.quick-actions-banner {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 24px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  position: relative;
  overflow: hidden;
  min-height: clamp(180px, 25vh, 280px);
  display: flex;
  flex-direction: column;
  flex: 1;
}

.quick-actions-banner h3 {
  position: relative;
  z-index: 2;
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1a5f7a;
  flex-shrink: 0;
}

.quick-actions-grid {
  display: grid;
  grid-template-columns: 3fr 2fr 1fr;
  grid-template-rows: 2fr 1fr;
  gap: clamp(8px, 1.5vw, 16px);
  position: relative;
  z-index: 2;
  flex: 1;
  min-height: 0;
}

.quick-action-item {
  background: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #333333;
  min-height: 0;
  padding: clamp(12px, 2vw, 20px);
}

.quick-action-item.xlarge-item {
  padding: 24px 20px;
  background: #ffffff;
  border: 1px solid #e0e0e0;
  font-size: 1.1em;
}

.quick-action-item.medium-item {
  padding: 16px 12px;
  background: #ffffff;
  border: 1px solid #e0e0e0;
  font-size: 1em;
}

.quick-action-item.small-item {
  padding: 12px 10px;
  background: #ffffff;
  border: 1px solid #e0e0e0;
  font-size: 0.9em;
}

.quick-action-item:hover {
  background: #f5f7fa;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  border-color: #1a5f7a;
}

.action-icon {
  position: relative;
  margin-bottom: clamp(8px, 2vw, 12px);
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.quick-action-item.xlarge-item .action-icon {
  font-size: clamp(28px, 5vw, 40px);
  width: clamp(64px, 8vw, 80px);
  height: clamp(64px, 8vw, 80px);
  margin-bottom: clamp(12px, 2vw, 16px);
  border-radius: 8px;
}

.quick-action-item.medium-item .action-icon {
  font-size: clamp(24px, 4vw, 32px);
  width: clamp(56px, 7vw, 64px);
  height: clamp(56px, 7vw, 64px);
  margin-bottom: clamp(10px, 1.5vw, 14px);
  border-radius: 8px;
}

.quick-action-item.small-item .action-icon {
  font-size: clamp(20px, 3vw, 24px);
  width: clamp(48px, 6vw, 56px);
  height: clamp(48px, 6vw, 56px);
  margin-bottom: clamp(8px, 1.5vw, 12px);
  border-radius: 8px;
}

.action-badge {
  position: absolute;
  top: clamp(-4px, -0.5vw, -6px);
  right: clamp(-4px, -0.5vw, -6px);
  background: #c72c41;
  color: white;
  border-radius: 50%;
  min-width: clamp(16px, 2vw, 22px);
  height: clamp(16px, 2vw, 22px);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: clamp(9px, 1.2vw, 11px);
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(199, 44, 65, 0.3);
  transition: all 0.2s ease;
}

.action-name {
  font-weight: 600;
  text-align: center;
  line-height: clamp(1.2, 1.5vw, 1.4);
  letter-spacing: clamp(0.2px, 0.1vw, 0.4px);
  transition: all 0.2s ease;
}

@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 12px;
  }
  
  .quick-actions-grid {
    grid-template-columns: 2fr 1fr;
    grid-template-rows: 1fr 1fr 1fr;
    min-height: 180px;
  }
}

@media (max-width: 768px) {
  .dashboard {
    padding: clamp(8px, 1.5vh, 16px) clamp(8px, 1.5vw, 16px);
  }
  
  .dashboard-header {
    padding: 16px;
    margin-bottom: 16px;
  }
  
  .welcome-text h2 {
    font-size: 18px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    margin-bottom: 16px;
  }
  
  .stat-card {
    padding: 12px;
    gap: 10px;
    min-height: 80px;
  }
  
  .stat-icon {
    width: 40px;
    height: 40px;
    font-size: 20px;
  }
  
  .stat-value {
    font-size: 20px;
  }
  
  .stat-label {
    font-size: 12px;
  }
  
  .quick-actions-banner {
    padding: 12px;
    min-height: clamp(150px, 20vh, 200px);
    margin-bottom: 16px;
  }
  
  .quick-actions-grid {
    grid-template-columns: 1fr;
    grid-template-rows: 2fr 1fr 1fr 1fr;
    gap: 8px;
    min-height: 0;
  }
  
  .quick-action-item.xlarge-item {
    grid-column: 1;
    grid-row: 1;
    padding: 16px 12px;
    min-height: 120px;
  }
  
  .quick-action-item.medium-item {
    grid-column: 1;
    grid-row: 2;
    padding: 12px 10px;
    min-height: 80px;
  }
  
  .quick-action-item.small-item {
    grid-column: 1;
    padding: 12px 10px;
    min-height: 70px;
  }
  
  .quick-action-item.small-item:nth-child(3) {
    grid-row: 3;
  }
  
  .quick-action-item.small-item:nth-child(4) {
    grid-row: 4;
  }
  
  .action-icon {
    width: 40px;
    height: 40px;
    font-size: 18px;
  }
  
  .action-name {
    font-size: 12px;
  }
}

@media (max-width: 480px) {
  .dashboard {
    padding: 12px 10px;
  }
  
  .dashboard-header {
    padding: 12px;
    margin-bottom: 12px;
  }
  
  .welcome-text h2 {
    font-size: 16px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 10px;
    margin-bottom: 12px;
  }
  
  .stat-card {
    padding: 12px;
    min-height: 76px;
  }
  
  .stat-icon {
    width: 36px;
    height: 36px;
    font-size: 18px;
  }
  
  .stat-value {
    font-size: 18px;
  }
  
  .stat-label {
    font-size: 11px;
  }
  
  .quick-actions-banner {
    padding: 10px;
    min-height: clamp(120px, 15vh, 160px);
    margin-bottom: 12px;
  }
  
  .quick-actions-grid {
    grid-template-columns: 1fr;
    grid-template-rows: 2fr 1fr 1fr 1fr;
    gap: 6px;
  }
  
  .action-icon {
    width: 36px;
    height: 36px;
    font-size: 16px;
  }
  
  .action-name {
    font-size: 11px;
  }
}

@media (max-width: 480px) {
  .dashboard {
    padding: 12px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 12px;
    margin-bottom: 14px;
  }
  
  .quick-actions-grid {
    grid-template-columns: 1fr;
    grid-template-rows: 2fr 1fr 1fr 1fr;
    gap: 10px;
    min-height: 0;
  }
  
  .quick-action-item.large-item {
    padding: 18px 14px;
    min-height: 130px;
  }
  
  .quick-action-item.small-item {
    padding: 14px 12px;
    min-height: 72px;
  }
  
  .stat-card {
    padding: 16px;
    min-height: 84px;
  }
  
  .stat-value {
    font-size: 21px;
  }
  
  .quick-actions-banner {
    padding: 14px;
    min-height: 140px;
    margin-bottom: 14px;
  }
  
  .quick-actions-banner h3 {
    font-size: 17px;
    margin-bottom: 10px;
  }
  
  .dashboard-header {
    padding: 14px;
  }
  
  .welcome-text h2 {
    font-size: 19px;
  }
  
  .welcome-text p {
    font-size: 14px;
  }
  
  .stat-label {
    font-size: 13px;
  }
  
  .action-label {
    font-size: 13px;
  }
}

/* 横屏优化 */
@media (orientation: landscape) and (max-height: 500px) {
  .dashboard {
    padding: 10px;
  }
  
  .dashboard-header {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 12px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    margin-bottom: 12px;
  }
  
  .stat-card {
    padding: 12px;
    min-height: 72px;
  }
  
  .stat-icon {
    width: 36px;
    height: 36px;
    font-size: 18px;
  }
  
  .stat-value {
    font-size: 18px;
  }
  
  .stat-label {
    font-size: 12px;
  }
  
  .quick-actions-grid {
    grid-template-columns: 2fr 1fr 1fr;
    grid-template-rows: 1fr 1fr;
    gap: 10px;
  }
  
  .quick-action-item.large-item {
    grid-column: 1;
    grid-row: 1 / 3;
    padding: 14px;
    min-height: 100px;
  }
  
  .quick-action-item.small-item {
    padding: 12px;
    min-height: 64px;
  }
  
  .quick-actions-banner {
    padding: 12px;
    min-height: 120px;
    margin-bottom: 12px;
  }
  
  .quick-actions-banner h3 {
    font-size: 16px;
    margin-bottom: 8px;
  }
  
  .action-icon {
    width: 36px;
    height: 36px;
    font-size: 18px;
    margin-bottom: 6px;
  }
  
  .action-label {
    font-size: 12px;
  }
}
</style>