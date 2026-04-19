<template>
  <div class="orders-management page-container">
    <div class="page-header">
      <h2 class="page-title">订单管理</h2>
      <div class="page-description">管理订单信息,实时跟踪订单状态</div>
    </div>

    <div class="control-bar">
      <div class="search">
        <input v-model="searchKeyword" placeholder="搜索订单编号..." />
      </div>
      <div class="controls">
        <button @click="toggleFilterPanel" :class="['filter-btn', { active: showFilterPanel }]">
          {{ showFilterPanel ? '收起筛选' : '展开筛选' }}
        </button>
      </div>
    </div>

    <div v-if="showFilterPanel" class="filter-panel">
      <div class="filter-row">
        <div class="filter-group">
          <label>订单状态：</label>
          <select v-model="filters.status" class="filter-select">
            <option value="">全部状态</option>
            <option value="pending">待查看</option>
            <option value="processed">已处理</option>
            <option value="ended">已结束</option>
          </select>
        </div>
        <div class="filter-group">
          <label>物流状态：</label>
          <select v-model="filters.logisticsStatus" class="filter-select">
            <option value="">全部物流</option>
            <option value="待发货">待发货</option>
            <option value="已发货">已发货</option>
          </select>
        </div>
        <div class="filter-group">
          <label>商品名称：</label>
          <input v-model="filters.productName" placeholder="输入商品名称" class="filter-input" />
        </div>
        <div class="filter-group">
          <label>订单金额：</label>
          <input v-model.number="filters.minAmount" type="number" placeholder="最小金额" class="filter-number" />
          <span class="range-separator">-</span>
          <input v-model.number="filters.maxAmount" type="number" placeholder="最大金额" class="filter-number" />
        </div>
      </div>
      <div class="filter-row">
        <div class="filter-group">
          <label>下单时间：</label>
          <input v-model="selectedDate" type="date" class="filter-input" />
        </div>
        <div class="filter-group">
          <label>订单编号：</label>
          <input v-model="filters.orderNo" placeholder="输入订单编号" class="filter-input" />
        </div>
        <div class="filter-actions">
          <button @click="resetFilters" class="filter-reset-btn">重置</button>
          <button @click="applyFilters" class="filter-apply-btn">筛选</button>
        </div>
      </div>
    </div>

    <div class="table-wrapper">
      <table class="table">
        <thead>
          <tr>
            <th>订单编号</th>
            <th>状态</th>
            <th>物流状态</th>
            <th>商品名称</th>
            <th>订单金额</th>
            <th>下单时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in paginatedOrders" :key="order.id">
            <td>{{ order.orderNo || order.orderNumber }}</td>
            <td>
              <div class="status">
                <div :class="['dot', getStatusClass(order.status)]"></div>
                {{ getStatusText(order.status) }}
              </div>
            </td>
            <td>{{ order.logisticsStatus || '未选择' }}</td>
            <td>{{ order.items || '暂无商品信息' }}</td>
            <td>¥{{ order.totalAmount || 0 }}</td>
            <td>{{ order.orderTime || order.createTime }}</td>
            <td>
              <div class="actions">
                <button @click="viewDetails(order)">查看</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="totalPages > 1" class="pagination">
      <div class="pagination-info">显示 {{ startItem }} - {{ endItem }} 条，共 {{ filteredOrders.length }} 条</div>
      <div class="pagination-controls">
        <button class="pagination-btn" @click="currentPage--" :disabled="currentPage <= 1">上一页</button>
        <button class="pagination-btn" v-for="page in visiblePages" :key="page" @click="currentPage = page" 
                :class="{ active: page === currentPage }">{{ page }}</button>
        <button class="pagination-btn" @click="currentPage++" :disabled="currentPage >= totalPages">下一页</button>
        <select v-model.number="pageSize" class="page-size-select">
          <option :value="10">每页10条</option>
          <option :value="15">每页15条</option>
          <option :value="20">每页20条</option>
        </select>
      </div>
    </div>

    <a-modal v-model:open="detailModalopen" title="订单详情">
      <div v-if="selectedOrder" class="order-detail">
        <div class="info-item"><span>订单编号</span><span>{{ selectedOrder.orderNo || selectedOrder.orderNumber }}</span></div>
        <div class="info-item"><span>下单时间</span><span>{{ selectedOrder.orderTime || selectedOrder.createTime }}</span></div>
        <div class="info-item"><span>收件人</span><span>{{ selectedOrder.recipient || '未填写' }}</span></div>
        <div class="info-item"><span>联系电话</span><span>{{ selectedOrder.customerPhone || '未填写' }}</span></div>
        <div class="info-item"><span>收货地址</span><span>{{ selectedOrder.shippingAddress || selectedOrder.customerAddress || '未填写' }}</span></div>
        <div class="info-item"><span>订单金额</span><span>{{ selectedOrder.totalAmount || 0 }}</span></div>
        <div class="info-item"><span>物流方式</span><span>{{ selectedOrder.logisticsMethod || '未选择' }}</span></div>
        <div class="info-item"><span>物流状态</span><span>{{ selectedOrder.logisticsStatus || '未选择' }}</span></div>
        <div class="product-title">商品列表</div>
        <div class="products-list">
          <div v-if="!selectedOrder.items" class="product-item">
            <span>暂无商品信息</span>
          </div>
          <template v-else>
            <div v-if="typeof selectedOrder.items === 'string'" class="product-item">
              <span>{{ selectedOrder.items }}</span>
              <span>数量：1</span>
            </div>
            <div v-else class="product-item" v-for="(item, index) in selectedOrder.items" :key="index">
              <span>{{ item.name || item }}</span>
              <span>数量：{{ item.quantity || 1 }}</span>
            </div>
          </template>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useStore } from 'vuex'
import { message } from 'ant-design-vue'

const store = useStore()
const searchKeyword = ref('')
const pageSize = ref(10)
const currentPage = ref(1)
const showFilterPanel = ref(false)
const detailModalopen = ref(false)
const selectedOrder = ref(null)
const selectedDate = ref(null)

const filters = ref({
  status: '',
  logisticsStatus: '',
  productName: '',
  orderNo: '',
  minAmount: null,
  maxAmount: null
})

currentPage.value = 1

const orderList = computed(() => store.state.orders?.orderList || [])

const shouldIncludeOrder = (order) => {
  if (searchKeyword.value && !order.orderNo?.includes(searchKeyword.value)) {
    return false
  }
  if (filters.value.status && order.status !== filters.value.status) {
    return false
  }
  if (filters.value.logisticsStatus && order.logisticsStatus !== filters.value.logisticsStatus) {
    return false
  }
  if (filters.value.productName && !order.items?.includes(filters.value.productName)) {
    return false
  }
  if (filters.value.orderNo && !order.orderNo?.includes(filters.value.orderNo)) {
    return false
  }
  if (filters.value.minAmount !== null && order.totalAmount < filters.value.minAmount) {
    return false
  }
  if (filters.value.maxAmount !== null && order.totalAmount > filters.value.maxAmount) {
    return false
  }
  if (selectedDate.value) {
    const orderDateStr = order.orderTime || order.createTime || ''
    if (!orderDateStr) return false
    const orderDate = new Date(orderDateStr)
    const targetDate = new Date(selectedDate.value)
    const isSameDay = 
      orderDate.getFullYear() === targetDate.getFullYear() &&
      orderDate.getMonth() === targetDate.getMonth() &&
      orderDate.getDate() === targetDate.getDate();
    if (!isSameDay) {return false;
    }
  }
  return true
}


const filteredOrders = computed(() => orderList.value.filter(shouldIncludeOrder))

const paginatedOrders = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredOrders.value.slice(start, end)
})

const totalPages = computed(() => Math.ceil(filteredOrders.value.length / pageSize.value))
const startItem = computed(() => (currentPage.value - 1) * pageSize.value + 1)
const endItem = computed(() => Math.min(currentPage.value * pageSize.value, filteredOrders.value.length))
const visiblePages = computed(() => {
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

function getStatusClass(status) {
  if (status === 'pending') return 'low'
  if (status === 'processed') return 'normal'
  if (status === 'ended') return 'out'
  return 'normal'
}

function getStatusText(status) {
  if (status === 'pending') return '待查看'
  if (status === 'processed') return '已处理'
  if (status === 'ended') return '已结束'
  return '正常'
}

function viewDetails(order) {
  selectedOrder.value = order
  detailModalopen.value = true
}

function toggleFilterPanel() {
  showFilterPanel.value = !showFilterPanel.value
}

function applyFilters() {
  currentPage.value = 1
}

function resetFilters() {
  filters.value = {
    status: '',
    logisticsStatus: '',
    productName: '',
    orderNo: '',
    minAmount: null,
    maxAmount: null,
    currentPage: 1
  }
  selectedDate.value = null
}


watch([searchKeyword, filters, selectedDate], () => {
  currentPage.value = 1
}, { deep: true })
watch([pageSize], () => {
  currentPage.value = 1
})

// 加载状态
const loading = ref(false)

// 获取订单列表
const fetchOrders = async () => {
  loading.value = true
  try {
    await store.dispatch('orders/fetchOrderList')
  } catch (err) {
    console.error('获取订单失败', err)
  } finally {
    loading.value = false
  }
}

// 页面加载时调用
onMounted(() => {
  fetchOrders()
})
</script>

<style scoped>
.orders-management {
  padding: 20px;
}

.control-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.search input {
  padding: 10px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  width: 300px;
  font-size: 14px;
  transition: all 0.2s ease;
}

.filter-btn {
  padding: 10px 16px;
  border: 3px solid #057ef8;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.filter-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.filter-btn.active {
  background: #1da228ba;
  border: 1px solid #ffffff;
  color: white;
}

.filter-panel {
  background: #f8f9fa;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 16px;
}
.filter-row:last-child {
  margin-bottom: 0;
}

.filter-select,
.filter-input,
.filter-number {
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background: white;
  font-size: 14px;
  height: 36px;
  flex: 1;
  min-width: 120px;
}

.filter-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  flex-wrap: wrap;
}

.filter-reset-btn,
.filter-apply-btn {
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.filter-reset-btn {
  border: 1px solid #d9d9d9;
  background: white;
  color: #333;
}

.filter-reset-btn:hover {
  border-color: #1e78c7;
  color: #1e78c7;
}

.filter-apply-btn {
  border: 1px solid #1890ff;
  background: #1890ff;
  color: white;
}

.filter-apply-btn:hover {
  background: #096dd9;
  border-color: #096dd9;
}

.page-size-select {
  padding: 8px 36px 8px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background: white;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23666' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  transition: all 0.2s ease;
  min-width: 140px;
  height: 40px;
}

.page-size-select:hover {
  border-color: #1890ff;
}

.page-size-select:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1);
}

.table-wrapper {
  background: white;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #d9d9d9;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 12px;
  text-align: center;
  border-bottom: 1px solid #f0f0f0;
}

th {
  background: #f5f7fa;
  font-weight: 600;
  color: #333;
}

td:last-child {
  text-align: center;
}

.status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.dot.normal { background: #52c41a; }
.dot.low { background: #faad14; }
.dot.out { background: #ff4d4f; }

.actions button {
  border: 3px solid #107bed;
  border-radius: 10px;
  background: rgb(255, 255, 255);
  cursor: pointer;
  font-size: 15px;
  transition: all 0.2s ease;
  min-width: 60px;
}

.actions button:hover {
  border-color: #1890ff;
  color: #1890ff;
}


.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-top: 1px solid #d9d9d9;
  background: #fafafa;
  border-radius: 0 0 6px 6px;
  flex-wrap: wrap;
  gap: 12px;
}

.pagination-info {
  color: #666;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: white;
  border-radius: 6px;
  border: 1px solid #d9d9d9;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.pagination-btn {
  padding: 8px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
  min-width: 60px;
  height: 36px;
}

.pagination-btn:hover:not(:disabled) {
  border-color: #1890ff;
  color: #1890ff;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-btn.active {
  background: #1890ff;
  color: white;
  border-color: #1890ff;
}

.order-detail {
  padding: 16px 0;
}

.info-item {
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: flex-start;
}

.info-item span:first-child {
  width: 100px;
  color: #666;
  font-weight: 500;
  flex-shrink: 0;
}

.info-item span:last-child {
  flex: 1;
  color: #333;
  line-height: 1.5;
}

.product-title {
  font-weight: 600;
  color: #333;
  margin: 16px 0 8px;
  font-size: 16px;
}

.products-list {
  padding: 16px 0;
}

.product-item {
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-item span:first-child {
  color: #333;
}

.product-item span:last-child {
  color: #999;
  font-size: 14px;
}

:deep(.ant-modal-body) {
  padding: 24px;
}

:deep(.ant-modal-title) {
  color: #333;
  font-weight: 600;
}

:deep(.ant-modal-footer) {
  border-top: 1px solid #d9d9d9;
  padding: 12px 24px;
}

:deep(.ant-btn) {
  border-radius: 6px;
  height: 40px;
}

@media (max-width: 768px) {
  .control-bar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search input {
    width: 100%;
  }
  
  .filter-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-group {
    width: 100%;
    margin-bottom: 12px;
  }
  
  .filter-actions {
    margin-left: 0;
    justify-content: flex-end;
    width: 100%;
  }
  
  .actions {
    flex-direction: column;
  }
  
  .pagination {
    flex-direction: column;
    align-items: center;
  }
  
  .pagination-controls {
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .actions {
    flex-direction: column;
  }
  
  .pagination {
    flex-direction: column;
    align-items: center;
  }
  
  .pagination-controls {
    justify-content: center;
  }
}
</style>
