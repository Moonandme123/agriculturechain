<template>
  <div class="group-buy page-container">
    <div class="page-header">
      <h2 class="page-title">社区团购</h2>
      <div class="page-description">参与社区团购，享受优质农产品</div>
    </div>

    <div class="control-bar">
      <div class="search">
        <a-input-search
          v-model:value="searchKeyword"
          placeholder="搜索团购商品"
          allow-clear
          enter-button
          @search="searchGroups"
        />
      </div>
      <div class="controls">
        <a-select
          v-model:value="categoryFilter"
          placeholder="商品分类"
          allow-clear
          style="width: 120px"
        >
          <a-select-option value="vegetable">蔬菜</a-select-option>
          <a-select-option value="fruit">水果</a-select-option>
          <a-select-option value="grain">粮油</a-select-option>
          <a-select-option value="egg">禽蛋</a-select-option>
          <a-select-option value="other">其他</a-select-option>
        </a-select>
        <a-select
          v-model:value="sortOption"
          placeholder="排序方式"
          style="width: 140px"
        >
          <a-select-option value="newest">最新上线</a-select-option>
          <a-select-option value="popularity">人气优先</a-select-option>
          <a-select-option value="price-asc">价格从低到高</a-select-option>
          <a-select-option value="price-desc">价格从高到低</a-select-option>
          <a-select-option value="ending-soon">即将结束</a-select-option>
        </a-select>
      </div>
    </div>

    <div class="group-buy-list">
      <div v-for="group in filteredGroups" :key="group.id" class="group-buy-card">
        <div class="card-header">
          <div class="group-status" :class="getGroupStatusClass(group)">
            {{ getGroupStatusText(group) }}
          </div>
          <div class="group-countdown">
            {{ group.status !== 'ended' ? formatTime(group.endTime) : '已结束' }}
          </div>
        </div>

        <div class="card-body">
          <div class="group-image">
            <img :src="group.imageUrl" :alt="group.title" />
            <div class="group-participant">
              <UserOutlined /> {{ group.participantCount }}人已参团
            </div>
          </div>

          <div class="group-info">
            <h3 class="group-title">{{ group.title }}</h3>
            <p class="group-description">{{ group.description }}</p>

            <div class="group-farm">
              <ShopOutlined /> {{ group.farmName }}
            </div>

            <div class="group-progress-container">
              <div class="progress-info">
                <span>成团进度</span>
                <span>{{ group.participantCount }}/{{ group.minParticipants }}人</span>
              </div>
              <div class="progress-bar">
                <div
                  class="progress-fill"
                  :style="{ width: (group.participantCount / group.minParticipants * 100) + '%' }"
                ></div>
              </div>
            </div>

            <div class="group-specs">
              <div class="spec-item" v-for="(spec, index) in group.specs" :key="index">
                {{ spec.name }}：{{ spec.value }}
              </div>
            </div>

            <div class="group-price-container">
              <div class="price-info">
                <span class="group-price">{{ formatAmountWithSymbol(group.groupPrice) }}</span>
                <span class="original-price">{{ formatAmountWithSymbol(group.originalPrice) }}</span>
                <span class="discount">{{ Math.round(group.groupPrice / group.originalPrice * 10) }}折</span>
              </div>

              <div class="buy-info">
                <span class="min-buy">起购{{ group.minBuyAmount }}{{ group.unit }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card-footer">
          <div class="group-actions">
            <a-button
              type="primary"
              @click="joinGroup(group)"
              :disabled="group.status === 'ended' || group.status === 'full'"
              :loading="joiningGroups.includes(group.id)"
            >
              {{ getJoinButtonText(group) }}
            </a-button>
            <a-button @click="shareGroup(group)" type="link">
              <ShareAltOutlined /> 分享
            </a-button>
          </div>

          <div class="group-extra">
            <div class="shipping-info">
              <CarOutlined /> {{ group.shippingMethod }}
            </div>
            <div class="location-info">
              <EnvironmentOutlined /> {{ group.location }}
            </div>
          </div>
        </div>

        <div class="group-members" v-if="group.participants && group.participants.length > 0">
          <div class="members-label">参团成员</div>
          <div class="members-list">
            <div
              v-for="(member, index) in group.participants"
              :key="index"
              class="member-item"
              :title="member.name"
            >
              <img :src="member.avatar" :alt="member.name" />
              <span class="member-name">{{ member.name }}</span>
            </div>
            <div
              v-if="group.remainingSeats > 0"
              class="member-item join-placeholder"
              @click="joinGroup(group)"
            >
              <div class="placeholder-text">点击参团</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="filteredGroups.length === 0" class="empty">暂无符合条件的团购活动</div>

    <div class="pagination" v-if="filteredGroups.length > 0">
      <a-pagination
        v-model:current="currentPage"
        :page-size="pageSize"
        :total="totalGroups"
        show-size-changer
        show-quick-jumper
        show-total="(total) => `共 ${total} 条`"
        @change="handlePageChange"
      />
    </div>

    <a-modal
      v-model:open="joinModalVisible"
      title="确认参团"
      @ok="confirmJoin"
      @cancel="cancelJoin"
      width="600px"
    >
      <div v-if="selectedGroup" class="join-confirm">
        <div class="confirm-image">
          <img :src="selectedGroup.imageUrl" :alt="selectedGroup.title" />
        </div>
        <div class="confirm-info">
          <h3>{{ selectedGroup.title }}</h3>
          <p class="confirm-description">{{ selectedGroup.description }}</p>

          <div class="confirm-price">
            <span class="group-price">{{ formatAmountWithSymbol(selectedGroup.groupPrice) }}</span>
            <span class="original-price">{{ formatAmountWithSymbol(selectedGroup.originalPrice) }}</span>
          </div>

          <div class="quantity-selector">
            <span class="quantity-label">购买数量：</span>
            <a-input-number
              v-model:value="purchaseQuantity"
              :min="selectedGroup.minBuyAmount"
              :step="selectedGroup.minBuyAmount"
              :addon-after="selectedGroup.unit"
            />
          </div>

          <div class="delivery-address">
            <span class="address-label">收货地址：</span>
            <a-select v-model:value="selectedAddressId" placeholder="选择收货地址">
              <a-select-option
                v-for="address in userAddresses"
                :key="address.id"
                :value="address.id"
              >
                {{ address.name }} {{ address.phone }} {{ address.province }}{{ address.city }}{{ address.district }}{{ address.detail }}
              </a-select-option>
            </a-select>
          </div>

          <div class="total-amount">
            总计：<span class="total-price">{{ calculateAndFormatTotal(selectedGroup.groupPrice, purchaseQuantity) }}</span>
          </div>
        </div>
      </div>
    </a-modal>

    <a-modal
      v-model:open="shareModalVisible"
      title="分享团购"
      footer=""
      width="400px"
    >
      <div v-if="selectedGroup" class="share-modal">
        <div class="share-qrcode">
          <img src="https://via.placeholder.com/200x200?text=二维码" alt="团购二维码" />
        </div>
        <div class="share-info">
          <h4>{{ selectedGroup.title }}</h4>
          <p>扫描二维码分享给好友</p>
        </div>
        <div class="share-buttons">
          <a-button @click="shareToWechat" type="link">
            <img src="https://via.placeholder.com/24x24?text=微信" alt="微信" /> 微信好友
          </a-button>
          <a-button @click="shareToWechatMoment" type="link">
            <img src="https://via.placeholder.com/24x24?text=朋友圈" alt="朋友圈" /> 朋友圈
          </a-button>
          <a-button @click="copyLink" type="link">
            <CopyOutlined /> 复制链接
          </a-button>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { 
  UserOutlined, 
  ShopOutlined, 
  ShareAltOutlined, 
  CarOutlined, 
  EnvironmentOutlined,
  CopyOutlined
} from '@ant-design/icons-vue'

const router = useRouter()
const store = useStore()

const searchKeyword = ref('')
const categoryFilter = ref('')
const sortOption = ref('newest')

const currentPage = ref(1)
const pageSize = ref(10)
const totalGroups = ref(0)

const joinModalVisible = ref(false)
const shareModalVisible = ref(false)
const selectedGroup = ref(null)
const purchaseQuantity = ref(1)
const selectedAddressId = ref('')
const joiningGroups = ref([])

const allGroups = ref([
  {
    id: '1',
    title: '新鲜有机西红柿团购',
    description: '农场直供，无农药，自然成熟，酸甜可口，富含维生素C',
    imageUrl: 'https://via.placeholder.com/400x300?text=西红柿',
    farmName: '绿源农场',
    groupPrice: 9.5,
    originalPrice: 15.8,
    minParticipants: 10,
    participantCount: 7,
    remainingSeats: 3,
    status: 'active',
    endTime: Date.now() + 6 * 60 * 60 * 1000,
    minBuyAmount: 1,
    unit: '份',
    shippingMethod: '次日达',
    location: '北京市顺义区',
    category: 'vegetable',
    specs: [
      { name: '规格', value: '500g/份' },
      { name: '产地', value: '北京顺义' },
      { name: '保质期', value: '3天' }
    ],
    participants: [
      { id: '1', name: '张小明', avatar: 'https://via.placeholder.com/40x40?text=1' },
      { id: '2', name: '李华', avatar: 'https://via.placeholder.com/40x40?text=2' },
      { id: '3', name: '王芳', avatar: 'https://via.placeholder.com/40x40?text=3' }
    ]
  },
  {
    id: '2',
    title: '优质苹果特惠团购',
    description: '红富士苹果，脆甜多汁，产地直发，自然生长无添加',
    imageUrl: 'https://via.placeholder.com/400x300?text=苹果',
    farmName: '苹果之乡农场',
    groupPrice: 19.5,
    originalPrice: 29.8,
    minParticipants: 15,
    participantCount: 12,
    remainingSeats: 3,
    status: 'active',
    endTime: Date.now() + 3 * 60 * 60 * 1000,
    minBuyAmount: 2,
    unit: 'kg',
    shippingMethod: '当日达',
    location: '山东省烟台市',
    category: 'fruit',
    specs: [
      { name: '规格', value: '80mm以上' },
      { name: '产地', value: '山东烟台' },
      { name: '保质期', value: '15天' }
    ],
    participants: [
      { id: '4', name: '刘军', avatar: 'https://via.placeholder.com/40x40?text=4' },
      { id: '5', name: '赵娜', avatar: 'https://via.placeholder.com/40x40?text=5' }
    ]
  },
  {
    id: '3',
    title: '新鲜蔬菜组合套餐',
    description: '时令蔬菜5种组合，每日新鲜配送，包含西红柿、黄瓜、生菜、茄子、胡萝卜',
    imageUrl: 'https://via.placeholder.com/400x300?text=蔬菜',
    farmName: '城市菜园',
    groupPrice: 29.5,
    originalPrice: 45.8,
    minParticipants: 20,
    participantCount: 15,
    remainingSeats: 5,
    status: 'active',
    endTime: Date.now() + 9 * 60 * 60 * 1000,
    minBuyAmount: 1,
    unit: '份',
    shippingMethod: '次日达',
    location: '上海市浦东新区',
    category: 'vegetable',
    specs: [
      { name: '规格', value: '约2.5kg/份' },
      { name: '产地', value: '上海崇明' },
      { name: '保质期', value: '3天' }
    ],
    participants: [
      { id: '6', name: '陈明', avatar: 'https://via.placeholder.com/40x40?text=6' }
    ]
  },
  {
    id: '4',
    title: '农家土鸡蛋团购',
    description: '农家散养土鸡蛋，蛋黄饱满，营养丰富，无抗生素',
    imageUrl: '/pictures/egg.png',
    farmName: '土鸡养殖场',
    groupPrice: 25.5,
    originalPrice: 39.8,
    minParticipants: 25,
    participantCount: 25,
    remainingSeats: 0,
    status: 'full',
    endTime: Date.now() + 12 * 60 * 60 * 1000,
    minBuyAmount: 1,
    unit: '份(30枚)',
    shippingMethod: '次日达',
    location: '河南省郑州市',
    category: 'egg',
    specs: [
      { name: '规格', value: '30枚/份' },
      { name: '产地', value: '河南新郑' },
      { name: '保质期', value: '30天' }
    ],
    participants: [
      { id: '7', name: '杨丽', avatar: 'https://via.placeholder.com/40x40?text=7' },
      { id: '8', name: '张伟', avatar: 'https://via.placeholder.com/40x40?text=8' }
    ]
  },
  {
    id: '5',
    title: '东北大米团购',
    description: '东北优质大米，软糯香甜，一年一季，口感极佳',
    imageUrl: 'https://via.placeholder.com/400x300?text=大米',
    farmName: '东北水稻种植基地',
    groupPrice: 59.5,
    originalPrice: 79.8,
    minParticipants: 30,
    participantCount: 18,
    remainingSeats: 12,
    status: 'active',
    endTime: Date.now() + 24 * 60 * 60 * 1000,
    minBuyAmount: 1,
    unit: '袋(10kg)',
    shippingMethod: '3日内送达',
    location: '黑龙江省五常市',
    category: 'grain',
    specs: [
      { name: '规格', value: '10kg/袋' },
      { name: '产地', value: '黑龙江五常' },
      { name: '保质期', value: '12个月' }
    ],
    participants: [
      { id: '9', name: '周强', avatar: 'https://via.placeholder.com/40x40?text=9' }
    ]
  }
])

const userAddresses = ref([
  {
    id: '1',
    name: '张小明',
    phone: '138****1234',
    province: '北京市',
    city: '北京市',
    district: '朝阳区',
    detail: '某某小区1号楼101室'
  },
  {
    id: '2',
    name: '张小明',
    phone: '138****1234',
    province: '北京市',
    city: '北京市',
    district: '海淀区',
    detail: '某某大厦B座2001室'
  }
])

const filteredGroups = computed(() => {
  let filtered = [...allGroups.value]

  if (searchKeyword.value) {
    filtered = filtered.filter(group =>
      group.title.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
      group.description.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
      group.farmName.toLowerCase().includes(searchKeyword.value.toLowerCase())
    )
  }

  if (categoryFilter.value) {
    filtered = filtered.filter(group => group.category === categoryFilter.value)
  }

  switch (sortOption.value) {
    case 'newest':
      filtered.sort((a, b) => new Date(b.endTime) - new Date(a.endTime))
      break
    case 'popularity':
      filtered.sort((a, b) => b.participantCount - a.participantCount)
      break
    case 'price-asc':
      filtered.sort((a, b) => a.groupPrice - b.groupPrice)
      break
    case 'price-desc':
      filtered.sort((a, b) => b.groupPrice - a.groupPrice)
      break
    case 'ending-soon':
      filtered.sort((a, b) => new Date(a.endTime) - new Date(b.endTime))
      break
  }

  totalGroups.value = filtered.length

  const startIndex = (currentPage.value - 1) * pageSize.value
  const endIndex = startIndex + pageSize.value
  return filtered.slice(startIndex, endIndex)
})

const searchGroups = () => {
  currentPage.value = 1
}

const handlePageChange = (page) => {
  currentPage.value = page
}

const getGroupStatusClass = (group) => {
  if (group.status === 'active') return 'status-active'
  if (group.status === 'full') return 'status-full'
  if (group.status === 'ended') return 'status-ended'
  return ''
}

const getGroupStatusText = (group) => {
  if (group.status === 'active') return '拼团中'
  if (group.status === 'full') return '已满员'
  if (group.status === 'ended') return '已结束'
  return group.status
}

const getJoinButtonText = (group) => {
  if (group.status === 'ended') return '已结束'
  if (group.status === 'full') return '已满员'
  return '立即参团'
}

const formatTime = (targetTime) => {
  const now = Date.now()
  const diff = targetTime - now

  if (diff <= 0) {
    return '已结束'
  }

  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

const joinGroup = (group) => {
  selectedGroup.value = group
  purchaseQuantity.value = group.minBuyAmount

  if (userAddresses.value.length > 0 && !selectedAddressId.value) {
    selectedAddressId.value = userAddresses.value[0].id
  }

  joinModalVisible.value = true
}

const confirmJoin = async () => {
  if (!selectedGroup.value || !selectedAddressId.value) {
    store.dispatch('showNotification', {
      message: '请选择收货地址',
      type: 'error'
    })
    return
  }

  joiningGroups.value.push(selectedGroup.value.id)

  try {
    await new Promise(resolve => setTimeout(resolve, 1000))

    store.dispatch('showNotification', {
      message: '参团成功！',
      type: 'success'
    })

    joinModalVisible.value = false
    joiningGroups.value = joiningGroups.value.filter(id => id !== selectedGroup.value.id)
  } catch (error) {
    store.dispatch('showNotification', {
      message: '参团失败，请重试',
      type: 'error'
    })
    joiningGroups.value = joiningGroups.value.filter(id => id !== selectedGroup.value.id)
  }
}

const cancelJoin = () => {
  joinModalVisible.value = false
  selectedGroup.value = null
}

const shareGroup = (group) => {
  selectedGroup.value = group
  shareModalVisible.value = true
}

const shareToWechat = () => {
  store.dispatch('showNotification', {
    message: '分享到微信好友功能开发中',
    type: 'info'
  })
  shareModalVisible.value = false
}

const shareToWechatMoment = () => {
  store.dispatch('showNotification', {
    message: '分享到朋友圈功能开发中',
    type: 'info'
  })
  shareModalVisible.value = false
}

const copyLink = () => {
  store.dispatch('showNotification', {
    message: '链接已复制',
    type: 'success'
  })
  shareModalVisible.value = false
}

const formatAmountWithSymbol = (amount) => {
  return `¥${amount.toFixed(2)}`
}

const calculateAndFormatTotal = (price, quantity) => {
  return `¥${(price * quantity).toFixed(2)}`
}
</script>

<style scoped>
.group-buy {
  padding: var(--spacing-lg);
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-xl);
  padding-bottom: var(--spacing-md);
  border-bottom: 2px solid var(--border-color);
}

.page-title {
  font-size: var(--font-size-2xl);
  font-weight: 600;
  color: var(--text-primary);
}

.page-description {
  font-size: var(--font-size-base);
  color: var(--text-secondary);
}

.control-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-xl);
  gap: var(--spacing-md);
  flex-wrap: wrap;
}

.search :deep(.ant-input-search) {
  width: 280px;
}

.controls {
  display: flex;
  gap: var(--spacing-sm);
  flex-wrap: wrap;
}

.group-buy-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--spacing-lg);
}

.group-buy-card {
  background-color: var(--bg-white);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: all 0.3s ease;
}

.group-buy-card:hover {
  box-shadow: var(--shadow-md);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md);
  background-color: var(--bg-light);
  border-bottom: 1px solid var(--border-color);
}

.group-status {
  padding: 4px 12px;
  border-radius: var(--radius-sm);
  font-size: var(--font-size-sm);
  font-weight: 500;
}

.group-status.status-active {
  background-color: #e6f7ff;
  color: #1890ff;
}

.group-status.status-full {
  background-color: #fff1f0;
  color: #ff4d4f;
}

.group-status.status-ended {
  background-color: #f0f0f0;
  color: #8c8c8c;
}

.group-countdown {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.card-body {
  display: flex;
  padding: var(--spacing-md);
  gap: var(--spacing-md);
}

.group-image {
  flex-shrink: 0;
  width: 120px;
  height: 120px;
  border-radius: var(--radius-md);
  overflow: hidden;
}

.group-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.group-participant {
  position: absolute;
  bottom: 8px;
  left: 8px;
  right: 8px;
  background-color: rgba(255, 255, 255, 0.9);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 4px;
}

.group-info {
  flex: 1;
}

.group-title {
  font-size: var(--font-size-lg);
  font-weight: 600;
  margin: 0 0 8px 0;
  color: var(--text-primary);
}

.group-description {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin: 0 0 12px 0;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
  -webkit-line-clamp: 2;
}

.group-farm {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.group-progress-container {
  margin-bottom: 12px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background-color: var(--bg-light);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: #1890ff;
  border-radius: var(--radius-sm);
  transition: width 0.3s ease;
}

.group-specs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.spec-item {
  padding: 4px 8px;
  background-color: var(--bg-light);
  border-radius: var(--radius-sm);
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.group-price-container {
  margin-bottom: 12px;
}

.price-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.group-price {
  font-size: var(--font-size-xl);
  font-weight: 600;
  color: var(--primary-color);
}

.original-price {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  text-decoration: line-through;
}

.discount {
  padding: 2px 6px;
  background-color: #ff4d4f;
  color: #fff;
  border-radius: var(--radius-sm);
  font-size: var(--font-size-sm);
  font-weight: 500;
}

.buy-info {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md);
  background-color: var(--bg-light);
  border-top: 1px solid var(--border-color);
}

.group-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.group-extra {
  display: flex;
  gap: var(--spacing-md);
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.shipping-info,
.location-info {
  display: flex;
  align-items: center;
  gap: 4px;
}

.group-members {
  padding: var(--spacing-md);
  background-color: var(--bg-light);
  border-top: 1px solid var(--border-color);
}

.members-label {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: var(--spacing-sm);
}

.members-list {
  display: flex;
  gap: var(--spacing-sm);
  align-items: center;
  flex-wrap: wrap;
}

.member-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: default;
}

.member-item img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 2px solid var(--border-color);
}

.member-name {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  max-width: 60px;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.join-placeholder {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: var(--bg-light);
  border: 2px dashed var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.join-placeholder:hover {
  background-color: #e6f7ff;
  border-color: #1890ff;
}

.placeholder-text {
  font-size: var(--font-size-xs);
  color: #1890ff;
  text-align: center;
  line-height: 1.2;
}

.empty {
  text-align: center;
  padding: var(--spacing-xl);
  color: var(--text-secondary);
}

.pagination {
  text-align: center;
  margin-top: var(--spacing-xl);
}

.join-confirm {
  display: flex;
  gap: var(--spacing-md);
}

.confirm-image {
  width: 120px;
  height: 120px;
  border-radius: var(--radius-md);
  overflow: hidden;
  flex-shrink: 0;
}

.confirm-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.confirm-info {
  flex: 1;
}

.confirm-info h3 {
  margin: 0 0 var(--spacing-sm) 0;
  font-size: var(--font-size-lg);
  font-weight: 600;
}

.confirm-description {
  margin: 0 0 var(--spacing-md) 0;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
  -webkit-line-clamp: 2;
}

.confirm-price {
  margin-bottom: var(--spacing-md);
}

.quantity-selector {
  margin-bottom: var(--spacing-md);
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.quantity-label {
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  white-space: nowrap;
}

.delivery-address {
  margin-bottom: var(--spacing-md);
}

.address-label {
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  margin-right: var(--spacing-sm);
}

.total-amount {
  font-size: var(--font-size-lg);
  font-weight: 600;
}

.total-price {
  color: var(--primary-color);
  font-size: var(--font-size-xl);
}

.share-modal {
  text-align: center;
}

.share-qrcode {
  margin-bottom: var(--spacing-md);
}

.share-qrcode img {
  width: 180px;
  height: 180px;
}

.share-info h4 {
  margin: 0 0 var(--spacing-sm) 0;
  font-size: var(--font-size-lg);
  font-weight: 600;
}

.share-info p {
  margin: 0 0 var(--spacing-md) 0;
  color: var(--text-secondary);
}

.share-buttons {
  display: flex;
  justify-content: center;
  gap: var(--spacing-lg);
}

.share-buttons .a-button {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.share-buttons .a-button img {
  width: 24px;
  height: 24px;
}

@media (max-width: 768px) {
  .control-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .search :deep(.ant-input-search) {
    width: 100%;
  }

  .controls {
    width: 100%;
  }

  .controls :deep(.ant-select) {
    width: 100%;
  }

  .group-buy-list {
    grid-template-columns: 1fr;
  }

  .card-body {
    flex-direction: column;
  }

  .group-image {
    width: 100%;
    height: 180px;
  }

  .card-footer {
    flex-direction: column;
    gap: var(--spacing-md);
  }

  .group-actions {
    justify-content: center;
    width: 100%;
  }

  .group-extra {
    justify-content: center;
    width: 100%;
  }

  .members-list {
    justify-content: center;
  }

  .join-confirm {
    flex-direction: column;
    align-items: center;
  }

  .quantity-selector {
    justify-content: center;
    flex-direction: column;
    align-items: stretch;
  }

  .share-buttons {
    flex-direction: column;
    gap: var(--spacing-md);
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: var(--font-size-xl);
  }

  .group-title {
    font-size: var(--font-size-base);
  }

  .group-price {
    font-size: var(--font-size-lg);
  }
}
</style>
