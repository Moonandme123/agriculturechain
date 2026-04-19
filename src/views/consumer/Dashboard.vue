<template>
  <div class="consumer-dashboard page-container">
    <div class="page-header">
      <h2 class="page-title">消费者主页</h2>
      <div class="page-description">欢迎使用农链平台,享受优质农产品</div>
    </div>

    <div class="user-info-card">
      <div class="user-avatar-container">
        <div class="user-avatar">
          <img src="/pictures/farmer-avatar.png" alt="用户头像" />
        </div>
        <div class="user-level-badge">{{ currentUser.level || '普通会员' }}</div>
      </div>
      <div class="user-details">
        <h3 class="user-name">{{ currentUser.name || '游客用户' }}</h3>
        <div class="user-stats">
          <div class="stat-item">
            <div class="stat-value">{{ currentUser.points || 0 }}</div>
            <div class="stat-label">积分</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ currentUser.orderCount || 0 }}</div>
            <div class="stat-label">订单数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ currentUser.totalSpent || 0 }}</div>
            <div class="stat-label">累计消费(元)</div>
          </div>
        </div>
      </div>
      <div class="user-actions">
        <button @click="goToPoints" class="btn-primary">积分兑换</button>
      </div>
    </div>

    <div class="quick-actions-banner">
      <div class="quick-actions-grid">
        <div class="quick-action-item" @click="goToGroupBuy">
          <div class="action-icon">🛒</div>
          <div class="action-name">社区团购</div>
          <div class="action-desc">优质农产品团购</div>
        </div>
        <div class="quick-action-item" @click="goToTraceability">
          <div class="action-icon">🔍</div>
          <div class="action-name">溯源查询</div>
          <div class="action-desc">扫码查看产品来源</div>
        </div>
        <div class="quick-action-item" @click="goToMyOrders">
          <div class="action-icon">📋</div>
          <div class="action-name">我的订单</div>
          <div class="action-desc">查看订单状态</div>
          <div v-if="currentUser.orderCount > 0" class="action-badge">{{ currentUser.orderCount }}</div>
        </div>
        <div class="quick-action-item" @click="goToPoints">
          <div class="action-icon">⭐</div>
          <div class="action-name">我的积分</div>
          <div class="action-desc">积分兑换好礼</div>
          <div v-if="currentUser.points > 0" class="action-badge">{{ currentUser.points }}</div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">热销推荐</h3>
        <button @click="goToMoreProducts" class="btn-secondary">查看更多</button>
      </div>
      <div class="products-grid">
        <div v-for="product in recommendedProducts" :key="product.id" class="product-card" @click="viewProductDetail(product.id)">
          <div class="product-image">
            <img :src="getProductImagePath(product.name)" alt="产品图片" @error="$event.target.src='/pictures/tomato.png'" />
            <div v-if="product.isTraceable" class="traceable-badge">可溯源</div>
          </div>
          <div class="product-info">
            <h4 class="product-name">{{ product.name }}</h4>
            <div class="product-price">¥{{ product.price }}</div>
            <div class="product-desc">{{ product.description }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="card" v-if="recentOrders.length > 0">
      <div class="card-header">
        <h3 class="card-title">最近订单</h3>
        <button @click="goToMyOrders" class="btn-secondary">查看全部</button>
      </div>
      <div class="data-list">
        <div v-for="order in recentOrders" :key="order.id" class="data-list-item">
          <div class="data-list-title">
            <span>订单号: {{ order.orderNo }}</span>
            <span class="order-status" :class="getStatusClass(order.status)">
              {{ getStatusText(order.status) }}
            </span>
          </div>
          <div class="data-list-meta">
            <span>金额: ¥{{ order.totalAmount }}</span>
            <span>时间: {{ order.orderTime }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'

const router = useRouter()
const store = useStore()

const currentUser = computed(() => store.state.user.currentUser || {})

const recommendedProducts = ref([])
const recentOrders = ref([])

const goToGroupBuy = () => router.push('/consumer/group-buy')
const goToTraceability = () => router.push('/consumer/traceability')
const goToMyOrders = () => router.push('/consumer/orders')
const goToPoints = () => router.push('/consumer/points')
const goToMoreProducts = () => router.push('/consumer/products')

const viewProductDetail = (id) => {
  router.push(`/consumer/product/${id}`)
}

const getProductImagePath = (name) => {
  const images = {
    '西红柿': '/pictures/tomato.png',
    '黄瓜': '/pictures/cucumber.png',
    '苹果': '/pictures/apple.png',
    '香蕉': '/pictures/banana.png'
  }
  return images[name] || '/pictures/tomato.png'
}

const getStatusClass = (status) => {
  if (status === 'pending') return 'low'
  if (status === 'processed') return 'normal'
  if (status === 'completed') return 'out'
  return 'normal'
}

const getStatusText = (status) => {
  if (status === 'pending') return '待处理'
  if (status === 'processed') return '已处理'
  if (status === 'completed') return '已完成'
  return '正常'
}

const loadData = async () => {
  try {
    recommendedProducts.value = [
      { id: 1, name: '西红柿', price: 8.8, description: '新鲜采摘,有机种植', isTraceable: true },
      { id: 2, name: '黄瓜', price: 5.5, description: '绿色蔬菜,健康之选', isTraceable: true },
      { id: 3, name: '苹果', price: 12.0, description: '进口苹果,口感脆甜', isTraceable: false },
      { id: 4, name: '香蕉', price: 6.8, description: '热带水果,营养丰富', isTraceable: true }
    ]
    recentOrders.value = [
      { id: 1, orderNo: 'ORD20240101', totalAmount: 88.8, orderTime: '2024-01-01', status: 'completed' },
      { id: 2, orderNo: 'ORD20240102', totalAmount: 55.5, orderTime: '2024-01-02', status: 'processed' }
    ]
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

onMounted(() => loadData())
</script>

<style scoped>
.consumer-dashboard {
  padding: 20px;
}

.user-info-card {
  background: white;
  border-radius: 6px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #d9d9d9;
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}

.user-avatar-container {
  position: relative;
  flex-shrink: 0;
}

.user-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid #1890ff;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-level-badge {
  position: absolute;
  bottom: -4px;
  right: -4px;
  background: #1890ff;
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.user-details {
  flex: 1;
  min-width: 200px;
}

.user-name {
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.user-stats {
  display: flex;
  gap: 32px;
  flex-wrap: wrap;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1890ff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.user-actions {
  display: flex;
  align-items: center;
}

.quick-actions-banner {
  background: white;
  border-radius: 6px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #d9d9d9;
}

.quick-actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 16px;
}

.quick-action-item {
  padding: 20px;
  background: #f8f9fa;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: center;
  position: relative;
}

.quick-action-item:hover {
  background: white;
  border-color: #1890ff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.action-icon {
  font-size: 32px;
  margin-bottom: 12px;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  margin-left: auto;
  margin-right: auto;
}

.action-name {
  font-size: 14px;
  color: #333;
  font-weight: 500;
  margin-bottom: 4px;
}

.action-desc {
  font-size: 12px;
  color: #666;
}

.action-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background: #ff4d4f;
  color: white;
  border-radius: 12px;
  padding: 4px 8px;
  font-size: 12px;
  font-weight: 500;
}

.card {
  background: white;
  border-radius: 6px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #d9d9d9;
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.product-card {
  background: #f8f9fa;
  border-radius: 6px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid #d9d9d9;
}

.product-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  border-color: #1890ff;
}

.product-image {
  position: relative;
  width: 100%;
  padding-top: 75%;
  overflow: hidden;
}

.product-image img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.traceable-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background: #52c41a;
  color: white;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.product-info {
  padding: 16px;
}

.product-name {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.product-price {
  font-size: 18px;
  font-weight: 700;
  color: #ff4d4f;
  margin-bottom: 8px;
}

.product-desc {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.data-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.data-list-item {
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.data-list-item:last-child {
  border-bottom: none;
}

.data-list-title {
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.order-status {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  margin-left: 16px;
}

.order-status.normal { background: #e6fffb; color: #20c997; }
.order-status.low { background: #fff7e6; color: #faad14; }
.order-status.out { background: #fff1f0; color: #ff4d4f; }

.data-list-meta {
  font-size: 12px;
  color: #666;
  display: flex;
  gap: 16px;
}

@media (max-width: 768px) {
  .user-info-card {
    flex-direction: column;
    text-align: center;
  }
  
  .user-stats {
    justify-content: center;
  }
  
  .products-grid {
    grid-template-columns: 1fr;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .data-list-item {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 480px) {
  .user-info-card {
    padding: 16px;
  }
  
  .user-avatar {
    width: 60px;
    height: 60px;
  }
  
  .stat-value {
    font-size: 20px;
  }
  
  .action-icon {
    font-size: 28px;
    width: 44px;
    height: 44px;
  }
  
  .action-name {
    font-size: 13px;
  }
  
  .action-desc {
    font-size: 11px;
  }
}
</style>
