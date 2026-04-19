<template>
  <div class="identity-selection-container">
    <div class="selection-wrapper">
      <div class="brand-section">
        <div class="welcome-text">
          <h1 class="welcome-title">欢迎使用农链平台</h1>
          <p class="welcome-description">请选择您的身份开始使用</p>
        </div>
      </div>
      
      <div class="identity-cards">
        <div 
          class="identity-card producer-card" 
          @click="selectIdentity('producer')"
          :class="{ active: selectedIdentity === 'producer' }"
        >
          <div class="identity-icon">
            <span>🌾</span>
          </div>
          <div class="card-content">
            <h3 class="card-title">我是生产方</h3>
            <p class="card-description">管理农产品生产、销售和溯源</p>
          </div>
        </div>
        
        <div 
          class="identity-card consumer-card" 
          @click="selectIdentity('consumer')"
          :class="{ active: selectedIdentity === 'consumer' }"
        >
          <div class="identity-icon">
            <span>🛒</span>
          </div>
          <div class="card-content">
            <h3 class="card-title">我是消费方</h3>
            <p class="card-description">购买农产品、参与团购和溯源查询</p>
          </div>
        </div>
        
        <div 
          class="identity-card logistics-card" 
          @click="selectIdentity('logistics')"
          :class="{ active: selectedIdentity === 'logistics' }"
        >
          <div class="identity-icon">
            <span>🚚</span>
          </div>
          <div class="card-content">
            <h3 class="card-title">我是物流方</h3>
            <p class="card-description">提供农产品运输配送服务</p>
          </div>
        </div>
        
        <div 
          class="identity-card retailer-card" 
          @click="selectIdentity('retailer')"
          :class="{ active: selectedIdentity === 'retailer' }"
        >
          <div class="identity-icon">
            <span>🏪</span>
          </div>
          <div class="card-content">
            <h3 class="card-title">我是零售方</h3>
            <p class="card-description">经营零售门店，对接供应链</p>
          </div>
        </div>
      </div>
      
      <div class="action-section">
        <a-button 
          type="primary" 
          size="large"
          class="confirm-button" 
          :disabled="!selectedIdentity"
          :loading="loading"
          @click="confirmSelection"
        >
          确认选择
        </a-button>
        
        <div class="hint-text" v-if="!selectedIdentity">
          <span>💡</span>
          请先选择一个身份
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { authApi } from '@/api'

const IDENTITY_CONFIG = {
  producer: {
    id: 1,
    username: 'producer123',
    name: '生产方',
    avatar: '🌾',
    route: '/dashboard',
    roleName: '生产方'
  },
  consumer: {
    id: 2,
    username: 'consumer123',
    name: '消费方',
    avatar: '🛒',
    route: '/consumer/dashboard',
    roleName: '消费方'
  },
  logistics: {
    id: 3,
    username: 'logistics123',
    name: '物流方王五',
    avatar: '🚚',
    route: '/logistics/dashboard',
    roleName: '物流方'
  },
  retailer: {
    id: 4,
    username: 'retailer123',
    name: '零售方',
    avatar: '🏪',
    route: '/retailer/dashboard',
    roleName: '零售方'
  }
}

const VALID_IDENTITIES = Object.keys(IDENTITY_CONFIG)

export default {
  name: 'IdentitySelection',
  
  setup() {
    const router = useRouter()
    const store = useStore()
    
    const selectedIdentity = ref(null)
    const loading = ref(false)
    
    const selectIdentity = (identity) => {
      selectedIdentity.value = identity
    }
    
    const confirmSelection = async () => {
      console.log('confirmSelection called, selectedIdentity:', selectedIdentity.value)
      if (!selectedIdentity.value) {
        console.log('No identity selected, showing warning')
        store.dispatch('showNotification', {
          message: '请先选择一个身份',
          type: 'warning'
        })
        return
      }
      
      loading.value = true
      
      try {
        const identityData = IDENTITY_CONFIG[selectedIdentity.value]
        console.log('Attempting login with:', identityData.username)
        
        const response = await authApi.login({
          username: identityData.username,
          password: '123456'
        })
        
        console.log('Login response:', response)
        
        if (response.data.success) {
          const token = response.data.token
          localStorage.setItem('token', token)
          localStorage.setItem('userRole', selectedIdentity.value)
          
          store.commit('user/SET_USER_INFO', response.data.data)
          
          store.dispatch('showNotification', {
            message: `欢迎${identityData.roleName}使用农链平台`,
            type: 'success',
            duration: 3
          })
          
          console.log('Navigating to:', identityData.route)
          router.push(identityData.route)
        } else {
          console.error('Login failed:', response.data.message)
          store.dispatch('showNotification', {
            message: response.data.message || '登录失败',
            type: 'error'
          })
        }
      } catch (error) {
        console.error('登录失败:', error)
        console.error('Error details:', error.response?.data || error.message)
        store.dispatch('showNotification', {
          message: '登录失败，请检查网络连接',
          type: 'error'
        })
      } finally {
        loading.value = false
      }
    }
    
    onMounted(() => {
      const lastIdentity = localStorage.getItem('userRole')
      if (VALID_IDENTITIES.includes(lastIdentity)) {
        selectedIdentity.value = lastIdentity
      }
    })
    
    return {
      selectedIdentity,
      loading,
      selectIdentity,
      confirmSelection
    }
  }
}
</script>

<style scoped>
.identity-selection-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f7fa;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', 'SimSun', sans-serif;
}

.selection-wrapper {
  width: 100%;
  max-width: 1000px;
  padding: 40px 30px;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  text-align: center;
  margin: 20px;
  border: 1px solid #e0e0e0;
}

.brand-section {
  margin-bottom: 40px;
}

.welcome-text {
  margin-top: 20px;
}

.welcome-title {
  color: #1a5f7a;
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 8px;
}

.welcome-description {
  color: #666666;
  font-size: 16px;
  opacity: 0.8;
}

.identity-cards {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-bottom: 40px;
}

.identity-card {
  flex: 1;
  max-width: 280px;
  padding: 30px 25px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  cursor: pointer;
  background: #ffffff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  position: relative;
  transition: all 0.2s;
}

.identity-card:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.identity-card.active {
  border-color: #1a5f7a;
  background: #f5f7fa;
}

.identity-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 20px auto;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 40px;
}

.producer-card .identity-icon {
  border-color: rgba(26, 95, 122, 0.2);
}

.consumer-card .identity-icon {
  border-color: rgba(26, 95, 122, 0.2);
}

.logistics-card .identity-icon {
  border-color: rgba(26, 95, 122, 0.2);
}

.retailer-card .identity-icon {
  border-color: rgba(26, 95, 122, 0.2);
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #1a5f7a;
}

.card-description {
  font-size: 14px;
  line-height: 1.5;
  margin-bottom: 20px;
  color: #666666;
}

.identity-card::after {
  content: '';
  position: absolute;
  top: 15px;
  right: 15px;
  width: 20px;
  height: 20px;
  border: 2px solid #e0e0e0;
  border-radius: 50%;
  background: transparent;
  transition: all 0.2s;
}

.identity-card.active::after {
  content: '✓';
  display: flex;
  align-items: center;
  justify-content: center;
  border-color: #1a5f7a;
  background: #1a5f7a;
  color: white;
  font-size: 14px;
  font-weight: bold;
  line-height: 1;
}

.action-section {
  text-align: center;
}

.confirm-button {
  width: 100%;
  max-width: 300px;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
  border-radius: 6px;
}

.hint-text {
  margin-top: 15px;
  color: #666666;
  font-size: 14px;
}

@media (max-width: 768px) {
  .selection-wrapper {
    margin: 10px;
    padding: 20px 15px;
  }
  
  .brand-section {
    margin-bottom: 25px;
  }
  
  .welcome-title {
    font-size: 20px;
  }
  
  .welcome-description {
    font-size: 14px;
  }
  
  .identity-cards {
    flex-direction: column;
    align-items: center;
    gap: 15px;
  }
  
  .identity-card {
    max-width: 100%;
    width: 100%;
    padding: 24px 20px;
    min-height: 140px;
  }
  
  .identity-icon {
    width: 64px;
    height: 64px;
    margin-bottom: 16px;
    font-size: 32px;
  }
  
  .card-title {
    font-size: 18px;
    font-weight: 600;
  }
  
  .card-description {
    font-size: 14px;
    line-height: 1.5;
  }
  
  .confirm-button {
    max-width: 100%;
    width: 100%;
    height: 48px;
    font-size: 16px;
    min-height: 48px;
  }
  
  .hint-text {
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .selection-wrapper {
    margin: 8px;
    padding: 20px 16px;
  }
  
  .brand-section {
    margin-bottom: 24px;
  }
  
  .welcome-title {
    font-size: 19px;
  }
  
  .welcome-description {
    font-size: 14px;
  }
  
  .identity-cards {
    gap: 14px;
  }
  
  .identity-card {
    padding: 20px 16px;
    min-height: 130px;
  }
  
  .identity-icon {
    width: 56px;
    height: 56px;
    margin-bottom: 14px;
    font-size: 28px;
  }
  
  .card-title {
    font-size: 17px;
  }
  
  .card-description {
    font-size: 13px;
  }
  
  .confirm-button {
    height: 48px;
    font-size: 15px;
    min-height: 48px;
  }
}
</style>
