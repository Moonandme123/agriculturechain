<template>
  <div class="inventory-management page-container">
    <div class="page-header">
      <h2 class="page-title">库存管理</h2>
      <div class="page-description">管理产品库存信息，实时监控库存状态</div>
    </div>

    <div class="control-bar">
      <div class="search">
        <input v-model="searchKeyword" placeholder="搜索产品名称..." />
      </div>
      <div class="controls">
        <button @click="toggleFilterPanel" :class="['filter-btn', { active: showFilterPanel }]">
          {{ showFilterPanel ? '收起筛选' : '展开筛选' }}
        </button>
        <button @click="toggleAdminMode" :class="['admin-btn', { active: isAdminMode }]">
          {{ isAdminMode ? '退出管理' : '管理模式' }}
        </button>
      </div>
    </div>

    <div v-if="showFilterPanel" class="filter-panel">
      <div class="filter-row">
        <div class="filter-group">
          <label>库存状态：</label>
          <select v-model="filters.status" class="filter-select">
            <option value="">全部状态</option>
            <option value="normal">正常</option>
            <option value="low">偏低</option>
            <option value="out">缺货</option>
          </select>
        </div>
        <div class="filter-group">
          <label>仓库位置：</label>
          <input v-model="filters.warehouse" placeholder="输入仓库位置" class="filter-input" />
        </div>
        <div class="filter-group">
          <label>生产基地：</label>
          <input v-model="filters.productionBase" placeholder="输入生产基地" class="filter-input" />
        </div>
        <div class="filter-group">
          <label>库存数量：</label>
          <input v-model.number="filters.minQuantity" type="number" placeholder="最小数量" class="filter-number" step="any" />
          <span class="range-separator">-</span>
          <input v-model.number="filters.maxQuantity" type="number" placeholder="最大数量" class="filter-number" step="any" />
        </div>
      </div>
      <div class="filter-row">
        <div class="filter-group">
          <label>管理员备注：</label>
          <input v-model="filters.adminRemark" placeholder="搜索备注内容" class="filter-input" />
        </div>
        <div class="filter-actions">
          <button @click="resetFilters" class="filter-reset-btn">重置</button>
          <button @click="applyFilters" class="filter-apply-btn">筛选</button>
        </div>
      </div>
    </div>

    <div class="inventory-section">
      <div class="admin-bar" v-if="isAdminMode">
        <button @click="openAddModal" class="btn-primary">+ 新增库存</button>
      </div>
      <div class="table-wrapper">
        <table class="table">
          <thead>
            <tr>
              <th>产品序列</th>
              <th>产品名称</th>
              <th>库存数量</th>
              <th>警告阈值</th>
              <th>生产基地</th>
              <th>仓库位置</th>
              <th>库存状态</th>
              <th>管理员备注</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in paginatedInventory" :key="item.id" :class="getStatusClass(item)">
              <td>{{ item.id }}</td>
              <td>{{ item.name }}</td>
              <td>{{ item.quantity }} {{ item.unit }}</td>
              <td>{{ item.threshold }} {{ item.unit }}</td>
              <td>{{ item.productionBase }}</td>
              <td>{{ item.warehouse }}</td>
              <td>
                <div class="status">
                  <div :class="['dot', getStatusClass(item)]"></div>
                  {{ getStatusText(item) }}
                </div>
              </td>
              <td>{{ item.adminRemark || '暂无' }}</td>
              <td>
                <div class="actions">
                  <button @click="viewDetails(item)" v-if="!isAdminMode">查看</button>
                  <button @click="editItem(item)" v-if="isAdminMode">编辑</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-if="filteredInventory.length === 0" class="empty">暂无库存数据</div>
      </div>

      <div v-if="totalPages > 1" class="pagination">
        <div class="pagination-info">显示 {{ startItem }} - {{ endItem }} 条，共 {{ filteredInventory.length }} 条</div>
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
    </div>
  </div>


<!-- 库存详情弹窗 -->
<a-modal
  v-model:open="showDetailModal"
  title="📋 库存详情信息"
  width="600px"
  :footer="null"
  destroyOnClose
>
  <div class="detail-card">
    <div class="detail-row">
      <div class="detail-label">产品序列</div>
      <div class="detail-value">{{ currentDetail.id || '-' }}</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">产品名称</div>
      <div class="detail-value">{{ currentDetail.name || '-' }}</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">库存数量</div>
      <div class="detail-value highlight-text">{{ currentDetail.quantity || 0 }} {{ currentDetail.unit || 'kg' }}</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">警告阈值</div>
      <div class="detail-value">{{ currentDetail.threshold || 0 }} {{ currentDetail.unit || 'kg' }}</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">生产基地</div>
      <div class="detail-value">{{ currentDetail.productionBase || '-' }}</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">仓库位置</div>
      <div class="detail-value">{{ currentDetail.warehouse || '-' }}</div>
    </div>
    <div class="detail-row">
      <div class="detail-label">库存状态</div>
      <div class="detail-value">
        <span :class="['status-tag', getStatusClass(currentDetail)]">
          {{ getStatusText(currentDetail) }}
        </span>
      </div>
    </div>
    <div class="detail-row remark-row">
      <div class="detail-label">管理员备注</div>
      <div class="detail-value">{{ currentDetail.adminRemark || '暂无备注信息' }}</div>
    </div>
  </div>
</a-modal>


<!-- 新增/编辑库存弹窗 -->
<a-modal
  v-model:open="showEditModal"
  title="✏️ 新增/编辑库存"
  width="600px"
  @cancel="closeEditModal"
  destroyOnClose
>
  <div class="form-wrapper">
    <a-form ref="formRef" layout="vertical" :model="editForm">
      <a-form-item label="产品名称" required>
        <a-input v-model:value="editForm.name" placeholder="请输入产品名称" />
      </a-form-item>

      <a-form-item label="库存数量" required>
        <a-input-number v-model:value="editForm.quantity" :min="0" placeholder="请输入库存数量" style="width:100%" />
      </a-form-item>

      <a-form-item label="警告阈值" required>
        <a-input-number v-model:value="editForm.threshold" :min="0" placeholder="请设定警告阈值" style="width:100%" />
      </a-form-item>

      <a-form-item label="仓库位置" required>
        <a-input v-model:value="editForm.warehouse" placeholder="请输入仓库位置" />
      </a-form-item>

      <a-form-item label="生产基地" required>
        <a-input v-model:value="editForm.productionBase" placeholder="请输入生产基地" />
      </a-form-item>

      <a-form-item label="管理员备注">
        <a-textarea v-model:value="editForm.adminRemark" placeholder="请输入备注信息" />
      </a-form-item>
    </a-form>
  </div>

  <template #footer>
    <a-button @click="closeEditModal">取消</a-button>
    <a-button type="primary" :loading="isSubmitting" @click="saveItem">
      保存
    </a-button>
  </template>
</a-modal>


</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useStore } from 'vuex'
import { message } from 'ant-design-vue'

const store = useStore()
const searchKeyword = ref('')
const pageSize = ref(10)
const currentPage = ref(1)
const isAdminMode = ref(false)
const showDetailModal = ref(false)
const showEditModal = ref(false)
const currentDetail = ref({})
const editForm = ref(initForm())
const showFilterPanel = ref(false)
const isSubmitting = ref(false)
const formRef = ref()

const filters = ref({
  status: '',
  warehouse: '',
  productionBase: '',
  minQuantity: null,
  maxQuantity: null,
  adminRemark: ''
})

currentPage.value = 1

const inventoryList = computed(() => store.state.inventory.inventoryList)

const shouldIncludeItem = (item) => {
  if (searchKeyword.value && !item.name.toLowerCase().includes(searchKeyword.value.toLowerCase())) {
    return false
  }
  if (filters.value.status) {
    const status = getStatusClass(item)
    if (status !== filters.value.status) {
      return false
    }
  }
  if (filters.value.warehouse && !item.warehouse?.includes(filters.value.warehouse)) {
    return false
  }
  if (filters.value.productionBase && !item.productionBase?.includes(filters.value.productionBase)) {
    return false
  }
  if (filters.value.minQuantity !== null && item.quantity < filters.value.minQuantity) {
    return false
  }
  if (filters.value.maxQuantity !== null && item.quantity > filters.value.maxQuantity) {
    return false
  }
  if (filters.value.adminRemark && !item.adminRemark?.includes(filters.value.adminRemark)) {
    return false
  }
  return true
}

const filteredInventory = computed(() => inventoryList.value.filter(shouldIncludeItem))

const paginatedInventory = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredInventory.value.slice(start, end)
})

const totalPages = computed(() => Math.ceil(filteredInventory.value.length / pageSize.value))
const startItem = computed(() => (currentPage.value - 1) * pageSize.value + 1)
const endItem = computed(() => Math.min(currentPage.value * pageSize.value, filteredInventory.value.length))
const visiblePages = computed(() => {
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

function initForm() {
  return { id: '', name: '', quantity: null, threshold: null, warehouse: '', productionBase: '', adminRemark: '' }
}

function getStatusClass(item) {
  if (!item.quantity) return 'out'
  if (item.quantity <= item.threshold) return 'low'
  return 'normal'
}

function getStatusText(item) {
  if (!item.quantity) return '缺货'
  if (item.quantity <= item.threshold) return '偏低'
  return '正常'
}

function viewDetails(item) {
  currentDetail.value = item
  showDetailModal.value = true
}

function toggleAdminMode() {
  isAdminMode.value = !isAdminMode.value
}

function openAddModal() {
  editForm.value = initForm()
  showEditModal.value = true
}

function editItem(item) {
  editForm.value = { ...item }
  showEditModal.value = true
}

function closeEditModal() {
  showEditModal.value = false
  isSubmitting.value = false
  setTimeout(() => {
    editForm.value = initForm()
  }, 300)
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
    warehouse: '',
    productionBase: '',
    minQuantity: null,
    maxQuantity: null,
    adminRemark: ''
  }
}

async function saveItem() {
  try {
    isSubmitting.value = true
    const data = {
      ...editForm.value,
      unit: 'kg',
      expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }
    if (!data.id) {
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
      data.id = letters[Math.floor(Math.random() * letters.length)] + 
                letters[Math.floor(Math.random() * letters.length)] + 
                letters[Math.floor(Math.random() * letters.length)] + 
                Math.floor(Math.random() * 9000 + 1000)
      const now = new Date()
      data.addTime = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    }
    await store.dispatch('inventory/updateInventory', data)
    message.success(editForm.value.id ? '库存更新成功！' : '库存添加成功！')
    closeEditModal()
  } catch (err) {
    message.error(err.message || (editForm.value.id ? '更新失败' : '添加失败'))
  } finally {
    isSubmitting.value = false
  }
}

onMounted(() => store.dispatch('inventory/fetchInventoryList'))

watch([searchKeyword], () => currentPage.value = 1)
watch([pageSize], () => {
  currentPage.value = 1
})
</script>

<style scoped>
.inventory-management {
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

.search input:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1);
}

.controls {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.filter-btn,
.admin-btn {
  padding: 10px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
  height: 40px;
  min-width: 100px;
}

.filter-btn:hover,
.admin-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.filter-btn.active {
  background: #1890ff;
  color: white;
  border-color: #1890ff;
}

.admin-btn.active {
  background: #ff4d4f;
  color: white;
  border-color: #ff4d4f;
}

.filter-panel {
  background: #f8f9fa;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 16px;
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.filter-row:last-child {
  margin-bottom: 0;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-group label {
  font-size: 14px;
  color: #333;
  min-width: 80px;
  text-align: right;
  font-weight: 500;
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

.filter-select {
  min-width: 120px;
}

.filter-input {
  min-width: 120px;
}

.filter-number {
  min-width: 80px;
}

.filter-number::-webkit-outer-spin-button,
.filter-number::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.range-separator {
  margin: 0 4px;
  color: #999;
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
  height: 36px;
  transition: all 0.2s ease;
}

.filter-reset-btn {
  border: 1px solid #d9d9d9;
  background: white;
  color: #333;
}

.filter-reset-btn:hover {
  border-color: #ff4d4f;
  color: #ff4d4f;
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

.admin-bar {
  margin-bottom: 16px;
}

.admin-bar button {
  padding: 10px 20px;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.admin-bar button:hover {
  background: #096dd9;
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


/* 详情弹窗全局美化 */
:deep(.ant-modal-header) {
  background: #f5f7fa;
  border-bottom: 1px solid #e8e8e8;
  border-radius: 8px 8px 0 0;
}
:deep(.ant-modal-title) {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}
:deep(.ant-modal-body) {
  padding: 24px;
}

.detail-card {
  background: #ffffff;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #f0f0f0;
}
.detail-row {
  display: flex;
  padding: 12px 0;
  border-bottom: 1px dashed #f5f5f5;
  align-items: flex-start;
}
.detail-row:last-child {
  border-bottom: none;
}
.remark-row {
  padding-top: 16px;
}
.detail-label {
  width: 120px;
  color: #666;
  font-weight: 500;
  flex-shrink: 0;
}
.detail-value {
  flex: 1;
  color: #333;
}
.highlight-text {
  font-weight: 600;
  color: #1890ff;
  font-size: 15px;
}

/* 状态标签配色 和表格统一 */
.status-tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 13px;
  color: #fff;
}
.status-tag.normal {
  background-color: #52c41a;
}
.status-tag.low {
  background-color: #faad14;
}
.status-tag.out {
  background-color: #ff4d4f;
}
</style>
