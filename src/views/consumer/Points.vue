<template>
  <div class="points-page page-container">
    <div class="page-header">
      <h2 class="page-title">我的积分</h2>
      <div class="page-description">管理您的积分，享受会员权益</div>
    </div>
      <!-- 积分总览卡片 -->
      <div class="points-overview">
        <div class="points-card">
          <div class="points-header">
            <h3>当前积分</h3>
            <div class="points-expiry">有效期至：{{ currentPointsExpiry }}</div>
          </div>
          <div class="points-balance">
            <span class="points-value">{{ currentPoints }}</span>
            <span class="points-unit">积分</span>
          </div>
          <div class="points-stats">
            <div class="stat-item">
              <div class="stat-label">本月获取</div>
              <div class="stat-value">{{ monthlyEarned }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">本月使用</div>
              <div class="stat-value">{{ monthlyUsed }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">累计积分</div>
              <div class="stat-value">{{ totalPoints }}</div>
            </div>
          </div>
        </div>
        
        <!-- 积分等级 -->
        <div class="points-level">
          <div class="level-header">
            <h3>会员等级</h3>
            <div class="level-name">{{ currentLevel }}</div>
          </div>
          <div class="level-progress">
            <div class="progress-bar">
              <div 
                class="progress-fill" 
                :style="{ width: levelProgress + '%' }"
              ></div>
            </div>
            <div class="progress-info">
              <span>{{ currentPoints }}/{{ nextLevelThreshold }}积分</span>
              <span>距离{{ nextLevel }}还需{{ pointsToNextLevel }}积分</span>
            </div>
          </div>
          <div class="level-benefits">
            <div class="benefit-item" v-for="benefit in currentLevelBenefits" :key="benefit.name">
              <div class="benefit-icon">{{ benefit.icon }}</div>
              <div class="benefit-name">{{ benefit.name }}</div>
              <div class="benefit-desc">{{ benefit.description }}</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 积分功能标签页 -->
      <a-tabs v-model:active-key="activeTab">
        <!-- 积分任务 -->
        <a-tab-pane tab="积分任务" key="tasks">
          <div class="tasks-content">
            <div class="task-categories">
              <a-tabs v-model:active-key="activeTaskCategory" type="card">
                <a-tab-pane tab="新手任务" key="newbie">
                  <div class="task-list">
                    <div 
                      v-for="task in newbieTasks" 
                      :key="task.id" 
                      class="task-item"
                      :class="{ 
                        'completed': task.status === 'completed',
                        'in-progress': task.status === 'in-progress',
                        'not-started': task.status === 'not-started'
                      }"
                    >
                      <div class="task-info">
                        <div class="task-icon">{{ task.icon }}</div>
                        <div class="task-details">
                          <div class="task-title">{{ task.title }}</div>
                          <div class="task-description">{{ task.description }}</div>
                          <div v-if="task.status === 'in-progress'" class="task-progress-text">
                            {{ task.progressText }}
                          </div>
                        </div>
                      </div>
                      <div class="task-reward">
                        <span class="reward-points">+{{ task.reward }}</span>
                        <a-button 
                          type="primary" 
                          @click="completeTask(task)"
                          :disabled="task.status === 'completed' || task.status !== 'in-progress'"
                          :loading="claimingTask === task.id"
                        >
                          {{ getTaskButtonText(task) }}
                        </a-button>
                      </div>
                    </div>
                  </div>
                </a-tab-pane>
                <a-tab-pane tab="日常任务" key="daily">
                  <div class="task-list">
                    <div 
                      v-for="task in dailyTasks" 
                      :key="task.id" 
                      class="task-item"
                      :class="{ 
                        'completed': task.status === 'completed',
                        'in-progress': task.status === 'in-progress',
                        'not-started': task.status === 'not-started'
                      }"
                    >
                      <div class="task-info">
                        <div class="task-icon">{{ task.icon }}</div>
                        <div class="task-details">
                          <div class="task-title">{{ task.title }}</div>
                          <div class="task-description">{{ task.description }}</div>
                          <div v-if="task.status === 'in-progress'" class="task-progress-text">
                            {{ task.progressText }}
                          </div>
                        </div>
                      </div>
                      <div class="task-reward">
                        <span class="reward-points">+{{ task.reward }}</span>
                        <a-button 
                          type="primary" 
                          @click="completeTask(task)"
                          :disabled="task.status === 'completed' || task.status !== 'in-progress'"
                          :loading="claimingTask === task.id"
                        >
                          {{ getTaskButtonText(task) }}
                        </a-button>
                      </div>
                    </div>
                  </div>
                </a-tab-pane>
                <a-tab-pane tab="成长任务" key="growth">
                  <div class="task-list">
                    <div 
                      v-for="task in growthTasks" 
                      :key="task.id" 
                      class="task-item"
                      :class="{ 
                        'completed': task.status === 'completed',
                        'in-progress': task.status === 'in-progress',
                        'not-started': task.status === 'not-started'
                      }"
                    >
                      <div class="task-info">
                        <div class="task-icon">{{ task.icon }}</div>
                        <div class="task-details">
                          <div class="task-title">{{ task.title }}</div>
                          <div class="task-description">{{ task.description }}</div>
                          <div v-if="task.status === 'in-progress'" class="task-progress-text">
                            {{ task.progressText }}
                          </div>
                        </div>
                      </div>
                      <div class="task-reward">
                        <span class="reward-points">+{{ task.reward }}</span>
                        <a-button 
                          type="primary" 
                          @click="completeTask(task)"
                          :disabled="task.status === 'completed' || task.status !== 'in-progress'"
                          :loading="claimingTask === task.id"
                        >
                          {{ getTaskButtonText(task) }}
                        </a-button>
                      </div>
                    </div>
                  </div>
                </a-tab-pane>
              </a-tabs>
            </div>
          </div>
        </a-tab-pane>
        
        <!-- 积分兑换 -->
        <a-tab-pane tab="积分兑换" key="exchange">
          <div class="exchange-content">
            <div class="exchange-header">
              <div class="search-filter">
                <a-input-search
                  placeholder="搜索兑换商品"
                  v-model:value="exchangeKeyword"
                  allow-clear
                  enter-button
                  @search="searchExchangeItems"
                  style="width: 280px;"
                />
                <a-select 
                  v-model:value="exchangeCategory" 
                  placeholder="兑换分类" 
                  allow-clear
                  style="width: 150px; margin-left: 16px;"
                >
                  <a-select-option value="coupon">优惠券</a-select-option>
                  <a-select-option value="product">农产品</a-select-option>
                  <a-select-option value="gift">礼品</a-select-option>
                  <a-select-option value="service">服务</a-select-option>
                </a-select>
              </div>
              <div class="filter-sort">
                <a-select 
                  v-model:value="exchangeSort" 
                  placeholder="排序方式"
                  style="width: 150px;"
                >
                  <a-select-option value="points-asc">积分从低到高</a-select-option>
                  <a-select-option value="points-desc">积分从高到低</a-select-option>
                  <a-select-option value="popularity">人气优先</a-select-option>
                  <a-select-option value="newest">最新上线</a-select-option>
                </a-select>
              </div>
            </div>
            
            <div class="exchange-items">
              <div 
                v-for="item in filteredExchangeItems" 
                :key="item.id" 
                class="exchange-item"
                :class="{ 'out-of-stock': item.stock === 0 }"
              >
                <div class="item-image">
                  <img :src="item.imageUrl" :alt="item.name">
                  <div v-if="item.stock === 0" class="out-of-stock-overlay">
                    已兑完
                  </div>
                </div>
                <div class="item-info">
                  <div class="item-name">{{ item.name }}</div>
                  <div class="item-description">{{ item.description }}</div>
                  <div class="item-stats">
                    <span class="item-stock">库存：{{ item.stock }}</span>
                    <span class="item-exchanges">已兑换：{{ item.exchangeCount }}</span>
                  </div>
                </div>
                <div class="item-price">
                  <div class="price-points">{{ item.points }}</div>
                  <div class="price-unit">积分</div>
                </div>
                <div class="item-action">
                  <a-button 
                    type="primary" 
                    @click="exchangeItem(item)"
                    :disabled="item.points > currentPoints || item.stock === 0"
                    :loading="exchangingItem === item.id"
                  >
                    立即兑换
                  </a-button>
                  <a-button 
                    type="dashed" 
                    @click="addFavorites(item)"
                    :disabled="isInFavorites(item.id)"
                    class="favorite-btn"
                  >
                    <heart-outlined :class="{ 'active': isInFavorites(item.id) }" />
                  </a-button>
                </div>
              </div>
            </div>
            
            <div v-if="filteredExchangeItems.length === 0" class="no-exchange-items">
              暂无符合条件的兑换商品
            </div>
            
            <div class="exchange-pagination">
              <a-pagination 
                v-model:current="exchangePage" 
                :page-size="10" 
                :total="exchangeItems.length" 
                show-size-changer 
                show-quick-jumper 
                show-total="(total) => `共 ${total} 条`"
                @change="handleExchangePageChange"
              />
            </div>
          </div>
        </a-tab-pane>
        
        <!-- 积分历史 -->
        <a-tab-pane tab="积分历史" key="history">
          <div class="history-content">
            <div class="history-filter">
              <div class="filter-group">
                <span class="filter-label">积分类型：</span>
                <a-radio-group v-model:value="historyType" button-style="solid">
                  <a-radio-button value="all">全部</a-radio-button>
                  <a-radio-button value="earn">获得</a-radio-button>
                  <a-radio-button value="use">使用</a-radio-button>
                </a-radio-group>
              </div>
              <div class="filter-group">
                <span class="filter-label">时间范围：</span>
                <a-range-picker v-model:value="historyDateRange" @change="handleDateRangeChange" />
              </div>
            </div>
            
            <a-table 
              :columns="historyColumns" 
              :data-source="filteredHistory" 
              row-key="id"
              :pagination="{ 
                current: historyPage, 
                pageSize: 10, 
                total: filteredHistory.length,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total) => `共 ${total} 条`
              }"
              @change="handleHistoryPageChange"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.dataIndex === 'points'">
                  <span :class="{ 'earn': record.type === 'earn', 'use': record.type === 'use' }">
                    {{ record.type === 'earn' ? '+' : '-' }}{{ record.points }}
                  </span>
                </template>
                <template v-if="column.dataIndex === 'status'">
                  <span :class="{ 
                    'status-pending': record.status === 'pending',
                    'status-success': record.status === 'success',
                    'status-failed': record.status === 'failed'
                  }">
                    {{ getStatusText(record.status) }}
                  </span>
                </template>
                <template v-if="column.dataIndex === 'time'">
                  {{ formatDateTime(record.time) }}
                </template>
              </template>
            </a-table>
            
            <div v-if="filteredHistory.length === 0" class="no-history">
              暂无积分记录
            </div>
          </div>
        </a-tab-pane>
        
        <!-- 积分商城 -->
        <a-tab-pane tab="积分商城" key="mall">
          <div class="mall-content">
            <div class="mall-banners">
              <a-carousel :autoplay="true">
                <div class="banner-item">
                  <img src="https://via.placeholder.com/1200x300?text=积分兑换优惠活动" alt="积分兑换活动">
                </div>
                <div class="banner-item">
                  <img src="https://via.placeholder.com/1200x300?text=新用户专享礼包" alt="新用户专享">
                </div>
                <div class="banner-item">
                  <img src="https://via.placeholder.com/1200x300?text=限时兑换特惠" alt="限时特惠">
                </div>
              </a-carousel>
            </div>
            
            <div class="mall-categories">
              <div 
                v-for="category in mallCategories" 
                :key="category.id" 
                class="category-item"
                @click="showCategoryItems(category.id)"
              >
                <div class="category-icon">{{ category.icon }}</div>
                <div class="category-name">{{ category.name }}</div>
              </div>
            </div>
            
            <div class="mall-featured">
              <h3 class="featured-title">精选商品</h3>
              <div class="featured-items">
                <div 
                  v-for="item in featuredItems" 
                  :key="item.id" 
                  class="featured-item"
                >
                  <div class="featured-image">
                    <img :src="item.imageUrl" :alt="item.name">
                    <div v-if="item.discount" class="discount-badge">{{ item.discount }}折</div>
                  </div>
                  <div class="featured-info">
                    <div class="featured-name">{{ item.name }}</div>
                    <div class="featured-points">{{ item.points }}积分</div>
                    <a-button 
                      type="primary" 
                      size="small" 
                      @click="exchangeItem(item)"
                      :disabled="item.points > currentPoints || item.stock === 0"
                    >
                      立即兑换
                    </a-button>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="mall-recommendations">
              <h3 class="recommendations-title">为您推荐</h3>
              <div class="recommendations-items">
                <div 
                  v-for="item in recommendedItems" 
                  :key="item.id" 
                  class="recommended-item"
                >
                  <div class="recommended-image">
                    <img :src="item.imageUrl" :alt="item.name">
                  </div>
                  <div class="recommended-info">
                    <div class="recommended-name">{{ item.name }}</div>
                    <div class="recommended-points">{{ item.points }}积分</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </a-tab-pane>
      </a-tabs>

      <!-- 积分兑换确认对话框 -->
      <a-modal
        v-model:open="exchangeModalVisible"
        title="确认兑换"
        @ok="confirmExchange"
        @cancel="cancelExchange"
        width="600px"
      >
        <div v-if="selectedExchangeItem" class="exchange-confirm">
          <div class="confirm-image">
            <img :src="selectedExchangeItem.imageUrl" :alt="selectedExchangeItem.name">
          </div>
          <div class="confirm-info">
            <h3>{{ selectedExchangeItem.name }}</h3>
            <p class="confirm-description">{{ selectedExchangeItem.description }}</p>
            
            <div class="confirm-price">
              <span class="price-points">{{ selectedExchangeItem.points }}</span>
              <span class="price-unit">积分</span>
            </div>
            
            <div class="confirm-stats">
              <div class="stat-item">
                <span class="label">库存：</span>
                <span class="value">{{ selectedExchangeItem.stock }}</span>
              </div>
              <div class="stat-item">
                <span class="label">已兑换：</span>
                <span class="value">{{ selectedExchangeItem.exchangeCount }}</span>
              </div>
            </div>
            
            <div class="confirm-user-points">
              <span>当前积分：</span>
              <span class="user-points">{{ currentPoints }}</span>
            </div>
            
            <div class="confirm-delivery">
              <span class="delivery-label">配送地址：</span>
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
          </div>
        </div>
      </a-modal>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import {
    CheckCircleOutlined,
    ClockCircleOutlined,
    GiftOutlined,
    ShoppingCartOutlined,
    StarOutlined,
    UserOutlined,
    HistoryOutlined,
    GiftFilled,
    ShoppingOutlined,
    CoffeeOutlined
} from '@ant-design/icons-vue'

export default {
  name: 'Points',
  components: {
    CheckCircleOutlined,
    ClockCircleOutlined,
    GiftOutlined,
    ShoppingCartOutlined,
    StarOutlined,
    UserOutlined,
    HistoryOutlined,
    GiftFilled,
    ShoppingOutlined,
    CoffeeOutlined
  },
  setup() {
    const store = useStore()
    
    // 标签页状态
    const activeTab = ref('tasks')
    
    // 积分数据
    const currentPoints = ref(2580)
    const currentPointsExpiry = ref('2024-12-31')
    const monthlyEarned = ref(560)
    const monthlyUsed = ref(320)
    const totalPoints = ref(5800)
    
    // 会员等级
    const currentLevel = ref('银卡会员')
    const nextLevel = ref('金卡会员')
    const nextLevelThreshold = ref(3000)
    const levelProgress = ref(86)
    const pointsToNextLevel = computed(() => nextLevelThreshold.value - currentPoints.value)
    
    const currentLevelBenefits = ref([
      {
        name: '积分加速',
        description: '购物获得1.2倍积分',
        icon: 'StarOutlined'
      },
      {
        name: '专属折扣',
        description: '每周二会员日9折优惠',
        icon: 'GiftOutlined'
      },
      {
        name: '生日礼包',
        description: '生日当月获得100积分礼包',
        icon: 'GiftFilled'
      }
    ])
    
    // 任务相关
    const activeTaskCategory = ref('newbie')
    const claimingTask = ref(null)
    
    const newbieTasks = ref([
      {
        id: 'newbie-1',
        title: '完善个人资料',
        description: '填写完整的个人资料',
        reward: 50,
        status: 'completed',
        icon: 'UserOutlined'
      },
      {
        id: 'newbie-2',
        title: '首次下单',
        description: '完成第一次购买',
        reward: 100,
        status: 'completed',
        icon: 'ShoppingCartOutlined'
      },
      {
        id: 'newbie-3',
        title: '关注公众号',
        description: '关注农链公众号',
        reward: 30,
        status: 'in-progress',
        progressText: '待领取',
        icon: 'UserOutlined'
      },
      {
        id: 'newbie-4',
        title: '邀请好友',
        description: '邀请1位好友注册',
        reward: 200,
        status: 'not-started',
        icon: 'UserOutlined'
      }
    ])
    
    const dailyTasks = ref([
      {
        id: 'daily-1',
        title: '每日签到',
        description: '连续签到可获得额外积分',
        reward: 5,
        status: 'in-progress',
        progressText: '已连续签到3天',
        icon: 'CheckCircleOutlined'
      },
      {
        id: 'daily-2',
        title: '浏览商品',
        description: '浏览5个商品详情页',
        reward: 10,
        status: 'not-started',
        icon: 'ShoppingOutlined'
      },
      {
        id: 'daily-3',
        title: '分享商品',
        description: '分享1个商品给好友',
        reward: 15,
        status: 'not-started',
        icon: 'GiftOutlined'
      }
    ])
    
    const growthTasks = ref([
      {
        id: 'growth-1',
        title: '累计购买',
        description: '累计购买满500元',
        reward: 300,
        status: 'in-progress',
        progressText: '已完成320/500元',
        icon: 'ShoppingCartOutlined'
      },
      {
        id: 'growth-2',
        title: '评价商品',
        description: '发表5条有效商品评价',
        reward: 100,
        status: 'in-progress',
        progressText: '已完成3/5条',
        icon: 'StarOutlined'
      },
      {
        id: 'growth-3',
        title: '参与活动',
        description: '参与3次团购活动',
        reward: 150,
        status: 'not-started',
        icon: 'GiftOutlined'
      }
    ])
    
    // 积分兑换相关
    const exchangeKeyword = ref('')
    const exchangeCategory = ref('')
    const exchangeSort = ref('points-asc')
    const exchangePage = ref(1)
    const selectedExchangeItem = ref(null)
    const exchangeModalVisible = ref(false)
    const exchangingItem = ref(null)
    const favorites = ref(['exchange-2', 'exchange-5'])
    
    const exchangeItems = ref([
      {
        id: 'exchange-1',
        name: '10元无门槛优惠券',
        description: '适用于所有农产品，有效期30天',
        imageUrl: 'https://via.placeholder.com/150x150?text=10元优惠券',
        points: 500,
        stock: 100,
        exchangeCount: 320,
        category: 'coupon'
      },
      {
        id: 'exchange-2',
        name: '有机蔬菜礼包',
        description: '5种时令有机蔬菜组合，总重量约2.5kg',
        imageUrl: 'https://via.placeholder.com/150x150?text=蔬菜礼包',
        points: 1200,
        stock: 50,
        exchangeCount: 89,
        category: 'product'
      },
      {
        id: 'exchange-3',
        name: '精品水果礼盒',
        description: '精选时令水果组合，包含苹果、橙子、葡萄等',
        imageUrl: 'https://via.placeholder.com/150x150?text=水果礼盒',
        points: 2500,
        stock: 30,
        exchangeCount: 45,
        category: 'product'
      },
      {
        id: 'exchange-4',
        name: '30元农场体验券',
        description: '可用于农场采摘体验活动抵扣',
        imageUrl: 'https://via.placeholder.com/150x150?text=体验券',
        points: 800,
        stock: 80,
        exchangeCount: 156,
        category: 'service'
      },
      {
        id: 'exchange-5',
        name: '农产品溯源礼盒',
        description: '含区块链溯源的精品农产品套装',
        imageUrl: 'https://via.placeholder.com/150x150?text=溯源礼盒',
        points: 3000,
        stock: 0,
        exchangeCount: 23,
        category: 'product'
      },
      {
        id: 'exchange-6',
        name: '农场纪念礼品',
        description: '精美的农场特色纪念品',
        imageUrl: 'https://via.placeholder.com/150x150?text=纪念品',
        points: 600,
        stock: 60,
        exchangeCount: 112,
        category: 'gift'
      }
    ])
    
    // 积分历史相关
    const historyType = ref('all')
    const historyDateRange = ref([])
    const historyPage = ref(1)
    
    const historyColumns = [
      {
        title: '类型',
        dataIndex: 'type',
        key: 'type',
        customRender: (text) => text === 'earn' ? '获得' : '使用'
      },
      {
        title: '来源/用途',
        dataIndex: 'source',
        key: 'source'
      },
      {
        title: '积分数量',
        dataIndex: 'points',
        key: 'points',
        align: 'right'
      },
      {
        title: '状态',
        dataIndex: 'status',
        key: 'status'
      },
      {
        title: '时间',
        dataIndex: 'time',
        key: 'time'
      }
    ]
    
    const historyRecords = ref([
      {
        id: '1',
        type: 'earn',
        source: '每日签到',
        points: 5,
        status: 'success',
        time: new Date()
      },
      {
        id: '2',
        type: 'use',
        source: '兑换10元优惠券',
        points: 500,
        status: 'success',
        time: new Date(Date.now() - 3600000)
      },
      {
        id: '3',
        type: 'earn',
        source: '购物返积分',
        points: 200,
        status: 'success',
        time: new Date(Date.now() - 86400000)
      },
      {
        id: '4',
        type: 'earn',
        source: '完善个人资料',
        points: 50,
        status: 'success',
        time: new Date(Date.now() - 172800000)
      },
      {
        id: '5',
        type: 'use',
        source: '兑换农场体验券',
        points: 800,
        status: 'success',
        time: new Date(Date.now() - 259200000)
      }
    ])
    
    // 积分商城相关
    const mallCategories = ref([
      {
        id: 'mall-coupon',
        name: '优惠券',
        icon: 'GiftOutlined'
      },
      {
        id: 'mall-product',
        name: '农产品',
        icon: 'ShoppingOutlined'
      },
      {
        id: 'mall-gift',
        name: '礼品',
        icon: 'GiftFilled'
      },
      {
        id: 'mall-service',
        name: '服务',
        icon: 'CoffeeOutlined'
      }
    ])
    
    const featuredItems = ref([
      {
        id: 'featured-1',
        name: '限时特惠-有机蔬菜礼包',
        imageUrl: 'https://via.placeholder.com/200x200?text=蔬菜礼包',
        points: 999,
        originalPoints: 1200,
        discount: 8.3,
        stock: 20
      },
      {
        id: 'featured-2',
        name: '新用户专享-15元优惠券',
        imageUrl: 'https://via.placeholder.com/200x200?text=15元优惠券',
        points: 600,
        originalPoints: 800,
        discount: 7.5,
        stock: 50
      },
      {
        id: 'featured-3',
        name: '限量版-农场纪念册',
        imageUrl: 'https://via.placeholder.com/200x200?text=纪念册',
        points: 1800,
        stock: 10
      }
    ])
    
    const recommendedItems = ref([
      {
        id: 'recommended-1',
        name: '农家土鸡蛋礼盒',
        imageUrl: '/pictures/egg.png',
        points: 1500
      },
      {
        id: 'recommended-2',
        name: '东北大米10kg',
        imageUrl: 'https://via.placeholder.com/150x150?text=大米',
        points: 2000
      },
      {
        id: 'recommended-3',
        name: '20元优惠券',
        imageUrl: 'https://via.placeholder.com/150x150?text=20元优惠券',
        points: 800
      },
      {
        id: 'recommended-4',
        name: '农场体验一日游',
        imageUrl: 'https://via.placeholder.com/150x150?text=体验游',
        points: 3500
      }
    ])
    
    // 用户地址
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
    
    const selectedAddressId = ref('')
    
    // 计算属性 - 过滤后的兑换商品
    const filteredExchangeItems = computed(() => {
      let items = [...exchangeItems.value]
      
      // 关键词搜索
      if (exchangeKeyword.value) {
        items = items.filter(item => 
          item.name.toLowerCase().includes(exchangeKeyword.value.toLowerCase()) ||
          item.description.toLowerCase().includes(exchangeKeyword.value.toLowerCase())
        )
      }
      
      // 分类过滤
      if (exchangeCategory.value) {
        items = items.filter(item => item.category === exchangeCategory.value)
      }
      
      // 排序
      switch (exchangeSort.value) {
        case 'points-asc':
          items.sort((a, b) => a.points - b.points)
          break
        case 'points-desc':
          items.sort((a, b) => b.points - a.points)
          break
        case 'popularity':
          items.sort((a, b) => b.exchangeCount - a.exchangeCount)
          break
        case 'newest':
          // 假设按ID降序为最新
          items.sort((a, b) => b.id.localeCompare(a.id))
          break
      }
      
      return items
    })
    
    // 计算属性 - 过滤后的历史记录
    const filteredHistory = computed(() => {
      let records = [...historyRecords.value]
      
      // 类型过滤
      if (historyType.value !== 'all') {
        records = records.filter(record => record.type === historyType.value)
      }
      
      // 日期范围过滤
      if (historyDateRange.value && historyDateRange.value.length === 2) {
        const startDate = historyDateRange.value[0]
        const endDate = historyDateRange.value[1]
        
        records = records.filter(record => {
          const recordDate = new Date(record.time)
          return recordDate >= startDate && recordDate <= endDate
        })
      }
      
      // 按时间倒序排列
      records.sort((a, b) => new Date(b.time) - new Date(a.time))
      
      return records
    })
    
    // 方法
    const getTaskButtonText = (task) => {
      switch (task.status) {
        case 'completed':
          return '已完成'
        case 'in-progress':
          return '领取奖励'
        case 'not-started':
          return '去完成'
        default:
          return '去完成'
      }
    }
    
    const completeTask = async (task) => {
      if (task.status === 'completed') return
      
      if (task.status === 'not-started') {
        // 跳转到相关页面完成任务
        store.dispatch('showNotification', {
          message: `即将跳转到${task.title}页面`,
          type: 'info'
        })
        return
      }
      
      claimingTask.value = task.id
      
      try {
        // 模拟领取奖励
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // 更新任务状态
        task.status = 'completed'
        
        // 更新积分
        currentPoints.value += task.reward
        monthlyEarned.value += task.reward
        totalPoints.value += task.reward
        
        // 添加历史记录
        historyRecords.value.unshift({
          id: Date.now().toString(),
          type: 'earn',
          source: task.title,
          points: task.reward,
          status: 'success',
          time: new Date()
        })
        
        store.dispatch('showNotification', {
          message: `成功领取${task.reward}积分！`,
          type: 'success'
        })
      } catch (error) {
        store.dispatch('showNotification', {
          message: '领取失败，请重试',
          type: 'error'
        })
      } finally {
        claimingTask.value = null
      }
    }
    
    const searchExchangeItems = () => {
      exchangePage.value = 1
    }
    
    const handleExchangePageChange = (page) => {
      exchangePage.value = page
    }
    
    const isInFavorites = (itemId) => {
      return favorites.value.includes(itemId)
    }
    
    const addFavorites = (item) => {
      if (isInFavorites(item.id)) {
        favorites.value = favorites.value.filter(id => id !== item.id)
        store.dispatch('showNotification', {
          message: '已取消收藏',
          type: 'info'
        })
      } else {
        favorites.value.push(item.id)
        store.dispatch('showNotification', {
          message: '收藏成功',
          type: 'success'
        })
      }
    }
    
    const exchangeItem = (item) => {
      if (item.points > currentPoints.value) {
        store.dispatch('showNotification', {
          message: '积分不足',
          type: 'warning'
        })
        return
      }
      
      if (item.stock === 0) {
        store.dispatch('showNotification', {
          message: '商品已兑完',
          type: 'warning'
        })
        return
      }
      
      selectedExchangeItem.value = item
      
      // 默认选择第一个地址
      if (userAddresses.value.length > 0 && !selectedAddressId.value) {
        selectedAddressId.value = userAddresses.value[0].id
      }
      
      exchangeModalVisible.value = true
    }
    
    const confirmExchange = async () => {
      if (!selectedExchangeItem.value || !selectedAddressId.value) {
        store.dispatch('showNotification', {
          message: '请选择收货地址',
          type: 'warning'
        })
        return
      }
      
      exchangingItem.value = selectedExchangeItem.value.id
      
      try {
        // 模拟兑换请求
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // 更新积分
        currentPoints.value -= selectedExchangeItem.value.points
        monthlyUsed.value += selectedExchangeItem.value.points
        
        // 更新商品库存
        const itemIndex = exchangeItems.value.findIndex(item => item.id === selectedExchangeItem.value.id)
        if (itemIndex !== -1) {
          exchangeItems.value[itemIndex].stock -= 1
          exchangeItems.value[itemIndex].exchangeCount += 1
        }
        
        // 添加历史记录
        historyRecords.value.unshift({
          id: Date.now().toString(),
          type: 'use',
          source: `兑换${selectedExchangeItem.value.name}`,
          points: selectedExchangeItem.value.points,
          status: 'success',
          time: new Date()
        })
        
        store.dispatch('showNotification', {
          message: '兑换成功！',
          type: 'success'
        })
        
        exchangeModalVisible.value = false
      } catch (error) {
        store.dispatch('showNotification', {
          message: '兑换失败，请重试',
          type: 'error'
        })
      } finally {
        exchangingItem.value = null
      }
    }
    
    const cancelExchange = () => {
      exchangeModalVisible.value = false
    }
    
    const handleDateRangeChange = () => {
      historyPage.value = 1
    }
    
    const handleHistoryPageChange = (page) => {
      historyPage.value = page
    }
    
    const getStatusText = (status) => {
      switch (status) {
        case 'pending':
          return '处理中'
        case 'success':
          return '成功'
        case 'failed':
          return '失败'
        default:
          return status
      }
    }
    
    const formatDateTime = (date) => {
      if (!date) return ''
      const d = new Date(date)
      return d.toLocaleString('zh-CN')
    }
    
    const showCategoryItems = (categoryId) => {
      // 模拟切换到对应分类的商品列表
      store.dispatch('showNotification', {
        message: `即将显示${categoryId}分类的商品`,
        type: 'info'
      })
    }
    
    onMounted(() => {
      // 初始化默认地址
      if (userAddresses.value.length > 0 && !selectedAddressId.value) {
        selectedAddressId.value = userAddresses.value[0].id
      }
    })
    
    return {
      activeTab,
      currentPoints,
      currentPointsExpiry,
      monthlyEarned,
      monthlyUsed,
      totalPoints,
      currentLevel,
      nextLevel,
      nextLevelThreshold,
      levelProgress,
      pointsToNextLevel,
      currentLevelBenefits,
      activeTaskCategory,
      newbieTasks,
      dailyTasks,
      growthTasks,
      claimingTask,
      exchangeKeyword,
      exchangeCategory,
      exchangeSort,
      exchangePage,
      filteredExchangeItems,
      selectedExchangeItem,
      exchangeModalVisible,
      exchangingItem,
      favorites,
      historyType,
      historyDateRange,
      historyPage,
      historyColumns,
      filteredHistory,
      mallCategories,
      featuredItems,
      recommendedItems,
      userAddresses,
      selectedAddressId,
      getTaskButtonText,
      completeTask,
      searchExchangeItems,
      handleExchangePageChange,
      isInFavorites,
      addFavorites,
      exchangeItem,
      confirmExchange,
      cancelExchange,
      handleDateRangeChange,
      handleHistoryPageChange,
      getStatusText,
      formatDateTime,
      showCategoryItems
    }
  }
}
</script>

<style scoped>
.points-page {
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

/* 积分总览 */
.points-overview {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-xl);
}

.points-card {
  background-color: var(--bg-white);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: var(--spacing-lg);
  box-shadow: var(--shadow-sm);
  color: var(--text-primary);
}

.points-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
}

.points-header h3 {
  margin: 0;
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--text-primary);
}

.points-expiry {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.points-balance {
  display: flex;
  align-items: baseline;
  margin-bottom: var(--spacing-lg);
}

.points-value {
  font-size: var(--font-size-2xl);
  font-weight: 600;
  margin-right: var(--spacing-sm);
  color: var(--primary-color);
}

.points-unit {
  font-size: var(--font-size-lg);
  color: var(--text-secondary);
}

.points-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-md);
}

.stat-item {
  text-align: center;
  padding: var(--spacing-md);
  background-color: var(--bg-light);
  border-radius: var(--radius-sm);
}

.stat-label {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin-bottom: var(--spacing-xs);
}

.stat-value {
  font-size: var(--font-size-xl);
  font-weight: 600;
  color: var(--text-primary);
}

/* 会员等级 */
.points-level {
  background-color: #fff;
  border-radius: 12px;
  padding: 24px;
  border: 1px solid #f0f0f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.level-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.level-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.level-name {
  font-size: 16px;
  font-weight: 500;
  color: #faad14;
}

.level-progress {
  margin-bottom: 20px;
}

.progress-bar {
  height: 12px;
  background-color: #f0f0f0;
  border-radius: 6px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #faad14 0%, #ff6b6b 100%);
  border-radius: 6px;
  transition: width 0.3s ease;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #666;
}

.level-benefits {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
}

.benefit-item {
  text-align: center;
  padding: 12px;
  background-color: #fafafa;
  border-radius: 8px;
}

.benefit-icon {
  font-size: 24px;
  color: #faad14;
  margin-bottom: 8px;
}

.benefit-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.benefit-desc {
  font-size: 12px;
  color: #666;
}

/* 任务相关 */
.tasks-content {
  padding: 16px 0;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.task-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.task-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.task-item.completed {
  border-color: #52c41a;
  background-color: #f6ffed;
}

.task-item.in-progress {
  border-color: #1890ff;
  background-color: #e6f7ff;
}

.task-info {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.task-icon {
  font-size: 24px;
  width: 48px;
  height: 48px;
  background-color: #f0f0f0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
}

.task-item.completed .task-icon {
  background-color: #b7eb8f;
  color: #52c41a;
}

.task-item.in-progress .task-icon {
  background-color: #91d5ff;
  color: #1890ff;
}

.task-details {
  flex: 1;
}

.task-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.task-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.task-progress-text {
  font-size: 12px;
  color: #1890ff;
}

.task-reward {
  display: flex;
  align-items: center;
  gap: 16px;
}

.reward-points {
  font-size: 18px;
  font-weight: 600;
  color: #ff4d4f;
}

/* 积分兑换 */
.exchange-content {
  padding: 16px 0;
}

.exchange-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.exchange-items {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.exchange-item {
  background-color: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 16px;
  transition: all 0.3s ease;
  position: relative;
}

.exchange-item:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  border-color: #1890ff;
}

.exchange-item.out-of-stock {
  opacity: 0.6;
}

.item-image {
  width: 100%;
  height: 200px;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 16px;
  position: relative;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.out-of-stock-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 600;
}

.item-info {
  margin-bottom: 16px;
}

.item-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.item-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.item-stats {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #999;
}

.item-price {
  display: flex;
  align-items: baseline;
  justify-content: center;
  margin-bottom: 16px;
}

.price-points {
  font-size: 28px;
  font-weight: 600;
  color: #ff4d4f;
  margin-right: 4px;
}

.price-unit {
  font-size: 16px;
  color: #666;
}

.item-action {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.favorite-btn {
  min-width: 40px;
  height: 32px;
}

.heart-outlined.active {
  color: #ff4d4f;
}

.exchange-pagination {
  text-align: center;
  margin-top: 32px;
}

.no-exchange-items {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

/* 积分历史 */
.history-content {
  padding: 16px 0;
}

.history-filter {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.filter-label {
  font-size: 14px;
  color: #666;
  white-space: nowrap;
}

.history-table :deep(.earn) {
  color: #52c41a;
  font-weight: 500;
}

.history-table :deep(.use) {
  color: #ff4d4f;
  font-weight: 500;
}

.status-pending {
  color: #faad14;
}

.status-success {
  color: #52c41a;
}

.status-failed {
  color: #ff4d4f;
}

.no-history {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

/* 积分商城 */
.mall-content {
  padding: 16px 0;
}

.mall-banners {
  margin-bottom: 32px;
}

.banner-item {
  height: 300px;
  overflow: hidden;
  border-radius: 8px;
}

.banner-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mall-categories {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.category-item {
  background-color: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 24px 16px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.category-item:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  border-color: #1890ff;
}

.category-icon {
  font-size: 32px;
  color: #1890ff;
  margin-bottom: 12px;
}

.category-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.mall-featured,
.mall-recommendations {
  margin-bottom: 32px;
}

.featured-title,
.recommendations-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 20px;
}

.featured-items {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
}

.featured-item {
  background-color: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 16px;
  transition: all 0.3s ease;
}

.featured-item:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.featured-image {
  width: 100%;
  height: 200px;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 16px;
  position: relative;
}

.featured-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.discount-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background-color: #ff4d4f;
  color: white;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
}

.featured-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.featured-name {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-right: 12px;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.featured-points {
  font-size: 16px;
  font-weight: 600;
  color: #ff4d4f;
  margin-right: 12px;
}

.recommendations-items {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 16px;
}

.recommended-item {
  background-color: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.recommended-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border-color: #1890ff;
}

.recommended-image {
  width: 100%;
  height: 120px;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 12px;
}

.recommended-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.recommended-info {
  text-align: center;
}

.recommended-name {
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.recommended-points {
  font-size: 16px;
  font-weight: 600;
  color: #ff4d4f;
}

/* 兑换确认对话框 */
.exchange-confirm {
  display: flex;
  gap: 20px;
}

.confirm-image {
  width: 150px;
  height: 150px;
  border-radius: 8px;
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
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 600;
}

.confirm-description {
  margin: 0 0 16px 0;
  font-size: 14px;
  color: #666;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.confirm-price {
  display: flex;
  align-items: baseline;
  margin-bottom: 16px;
}

.confirm-stats {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
}

.confirm-user-points {
  margin-bottom: 16px;
  font-size: 14px;
  color: #666;
}

.user-points {
  font-size: 18px;
  font-weight: 600;
  color: #1890ff;
  margin-left: 8px;
}

.confirm-delivery {
  margin-bottom: 8px;
}

.delivery-label {
  font-size: 14px;
  color: #333;
  margin-right: 12px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .points-overview {
    grid-template-columns: 1fr;
  }
  
  .points-stats {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .level-benefits {
    grid-template-columns: 1fr;
  }
  
  .task-item {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .task-reward {
    justify-content: space-between;
  }
  
  .exchange-header,
  .history-filter {
    flex-direction: column;
    align-items: stretch;
  }
  
  .exchange-items {
    grid-template-columns: 1fr;
  }
  
  .mall-categories {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .featured-items {
    grid-template-columns: 1fr;
  }
  
  .recommendations-items {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .exchange-confirm {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
}
</style>