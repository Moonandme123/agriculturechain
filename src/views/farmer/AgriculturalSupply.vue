<template>
  <div class="agricultural-supply page-container">
    <div class="page-header">
      <h2 class="page-title">农资管理</h2>
      <div class="page-description">基于区块链技术的农资全生命周期追溯平台</div>
    </div>

    <div class="control-bar">
      <div class="search">
        <input v-model="searchKeyword" placeholder="搜索农资名称..." />
      </div>
      <div class="controls">
        <button @click="showAddSupplyModal" class="btn-primary">
          + 新增农资
        </button>
      </div>
    </div>

    <div class="tabs-container">
      <div class="tabs-header">
        <div 
          v-for="tab in tabs" 
          :key="tab.key" 
          class="tab-item" 
          :class="{ active: activeTab === tab.key }"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </div>
      </div>

      <div class="tabs-content">
        <div v-if="activeTab === 'overview'" class="tab-pane">
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon">📦</div>
              <div class="stat-content">
                <div class="stat-value">{{ statistics?.totalSupplies || 0 }}</div>
                <div class="stat-label">农资种类</div>
              </div>
            </div>
            <div class="stat-card warning-card">
              <div class="stat-icon">⚠️</div>
              <div class="stat-content">
                <div class="stat-value">{{ statistics?.lowStockItems || 0 }}</div>
                <div class="stat-label">库存预警</div>
              </div>
            </div>
            <div class="stat-card value-card">
              <div class="stat-icon">💰</div>
              <div class="stat-content">
                <div class="stat-value">¥{{ formatCurrency(statistics?.totalValue || 0) }}</div>
                <div class="stat-label">库存总值</div>
              </div>
            </div>
            <div class="stat-card blockchain-card">
              <div class="stat-icon">⛓️</div>
              <div class="stat-content">
                <div class="stat-value">{{ onChainRate }}%</div>
                <div class="stat-label">上链率</div>
              </div>
            </div>
          </div>

          <div class="quick-actions">
            <div class="quick-actions-grid">
              <div class="quick-action-item" @click="showStockInModal">
                <div class="action-icon">📥</div>
                <div class="action-name">入库登记</div>
              </div>
              <div class="quick-action-item" @click="showStockOutModal">
                <div class="action-icon">📤</div>
                <div class="action-name">出库登记</div>
              </div>
              <div class="quick-action-item" @click="showUsageModal">
                <div class="action-icon">🔧</div>
                <div class="action-name">记录使用</div>
              </div>
              <div class="quick-action-item" @click="showSupplierModal">
                <div class="action-icon">👥</div>
                <div class="action-name">供应商管理</div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'inventory'" class="tab-pane">
          <div class="filter-panel">
            <div class="filter-row">
              <div class="filter-group">
                <label>分类：</label>
                <select v-model="selectedCategory" class="filter-select">
                  <option value="">全部分类</option>
                  <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                    {{ cat.icon }} {{ cat.name }}
                  </option>
                </select>
              </div>
              <div class="filter-actions">
                <button @click="handleSearch" class="filter-apply-btn">搜索</button>
              </div>
            </div>
          </div>

          <div class="table-wrapper">
            <table class="table">
              <thead>
                <tr>
                  <th>农资名称</th>
                  <th>分类</th>
                  <th>规格</th>
                  <th>供应商</th>
                  <th>采购价格</th>
                  <th>库存数量</th>
                  <th>库存状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in filteredSupplies" :key="item.id">
                  <td>{{ item.name }}</td>
                  <td>{{ getCategoryIcon(item.categoryId) }} {{ getCategoryText(item.categoryId) }}</td>
                  <td>{{ item.specification }}</td>
                  <td>{{ item.supplier }}</td>
                  <td>¥{{ item.purchasePrice }}</td>
                  <td>{{ item.stockQuantity }} {{ item.unit }}</td>
                  <td>
                    <div class="status">
                      <div :class="['dot', getStockStatusClass(item)]"></div>
                      {{ getStockStatusText(item) }}
                    </div>
                  </td>
                  <td>
                    <div class="actions">
                      <button @click="editSupply(item)" class="btn-secondary">编辑</button>
                      <button @click="stockInSingle(item)" class="btn-primary">入库</button>
                      <button @click="stockOutSingle(item)" class="btn-danger">出库</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
            <div v-if="!filteredSupplies.length" class="empty">暂无农资数据</div>
          </div>
        </div>

        <div v-if="activeTab === 'records'" class="tab-pane">
          <div class="filter-panel">
            <div class="filter-row">
              <div class="filter-group">
                <label>类型：</label>
                <select v-model="recordType" class="filter-select">
                  <option value="all">全部</option>
                  <option value="in">入库</option>
                  <option value="out">出库</option>
                </select>
              </div>
            </div>
          </div>
          <div class="table-wrapper">
            <table class="table">
              <thead>
                <tr>
                  <th>记录时间</th>
                  <th>类型</th>
                  <th>农资名称</th>
                  <th>数量</th>
                  <th>操作人</th>
                  <th>备注</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="record in filteredRecords" :key="record.id">
                  <td>{{ record.createTime }}</td>
                  <td>
                    <div class="status">
                      <div :class="['dot', record.type === 'in' ? 'normal' : 'low']"></div>
                      {{ record.type === 'in' ? '入库' : '出库' }}
                    </div>
                  </td>
                  <td>{{ record.supplyName }}</td>
                  <td>{{ record.quantity }} {{ record.unit }}</td>
                  <td>{{ record.operator }}</td>
                  <td>{{ record.remark || '无' }}</td>
                </tr>
              </tbody>
            </table>
            <div v-if="!filteredRecords.length" class="empty">暂无记录</div>
          </div>
        </div>

        <div v-if="activeTab === 'usage'" class="tab-pane">
          <div class="table-wrapper">
            <table class="table">
              <thead>
                <tr>
                  <th>使用时间</th>
                  <th>农资名称</th>
                  <th>分类</th>
                  <th>使用数量</th>
                  <th>使用面积</th>
                  <th>使用地点</th>
                  <th>操作人</th>
                  <th>备注</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="record in useRecords" :key="record.id">
                  <td>{{ record.createTime }}</td>
                  <td>{{ record.supplyName }}</td>
                  <td>{{ record.category }}</td>
                  <td>{{ record.quantity }} {{ record.unit }}</td>
                  <td>{{ record.usageArea }}</td>
                  <td>{{ record.usageLocation }}</td>
                  <td>{{ record.operator }}</td>
                  <td>{{ record.remark || '无' }}</td>
                </tr>
              </tbody>
            </table>
            <div v-if="!useRecords.length" class="empty">暂无使用记录</div>
          </div>
        </div>

        <div v-if="activeTab === 'statistics'" class="tab-pane">
          <div class="card">
            <h3 class="card-title">分类统计</h3>
            <div class="data-list">
              <div v-for="item in statistics?.categoryStats || []" :key="item.name" class="data-list-item">
                <div class="data-list-title">{{ item.name }}</div>
                <div class="data-list-meta">数量: {{ item.count }} 种 | 价值: ¥{{ formatCurrency(item.value) }}</div>
              </div>
            </div>
          </div>

          <div class="card" style="margin-top: 16px;">
            <h3 class="card-title">库存预警</h3>
            <div v-if="lowStockItems.length === 0" class="empty">暂无库存预警</div>
            <div v-else class="data-list">
              <div v-for="item in lowStockItems" :key="item.id" class="data-list-item">
                <div class="data-list-title">{{ item.name }}</div>
                <div class="data-list-meta">
                  当前库存: {{ item.stockQuantity }} {{ item.unit }} | 最低库存: {{ item.minStock }}
                </div>
                <button @click="stockInSingle(item)" class="btn-primary" style="margin-left: 16px;">补货</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="supplyModalVisible" class="modal-overlay">
      <div class="modal">
        <div class="modal-header">
          <h3>{{ editingSupply ? '编辑农资' : '新增农资' }}</h3>
          <button @click="supplyModalVisible = false" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group">
              <label>农资名称：</label>
              <input v-model="supplyForm.name" placeholder="请输入农资名称" />
            </div>
            <div class="form-group">
              <label>分类：</label>
              <select v-model="supplyForm.categoryId">
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                  {{ cat.icon }} {{ cat.name }}
                </option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>规格：</label>
              <input v-model="supplyForm.specification" placeholder="如：1kg/袋" />
            </div>
            <div class="form-group">
              <label>单位：</label>
              <input v-model="supplyForm.unit" placeholder="如：袋、瓶、把" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>供应商：</label>
              <select v-model="supplyForm.supplierId">
                <option v-for="sup in suppliers" :key="sup.id" :value="sup.id">
                  {{ sup.name }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label>采购价格：</label>
              <input v-model.number="supplyForm.purchasePrice" type="number" placeholder="请输入采购价格" step="0.01" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>库存数量：</label>
              <input v-model.number="supplyForm.stockQuantity" type="number" placeholder="请输入库存数量" />
            </div>
            <div class="form-group">
              <label>最低库存：</label>
              <input v-model.number="supplyForm.minStock" type="number" placeholder="库存预警阈值" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>存放位置：</label>
              <input v-model="supplyForm.location" placeholder="如：A区仓库-1号货架" />
            </div>
            <div class="form-group">
              <label>过期日期：</label>
              <input v-model="supplyForm.expiryDate" type="date" />
            </div>
          </div>
          <div class="form-group">
            <label>备注：</label>
            <textarea v-model="supplyForm.description" rows="3" placeholder="请输入备注信息"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="supplyModalVisible = false" class="btn-secondary">取消</button>
          <button @click="handleSupplySubmit" class="btn-primary">确定</button>
        </div>
      </div>
    </div>

    <div v-if="stockModalVisible" class="modal-overlay">
      <div class="modal">
        <div class="modal-header">
          <h3>{{ stockModalType === 'in' ? '入库登记' : '出库登记' }}</h3>
          <button @click="stockModalVisible = false" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>选择农资：</label>
            <select v-model="stockForm.supplyId">
              <option v-for="item in agriculturalSupplies" :key="item.id" :value="item.id">
                {{ item.name }} (库存: {{ item.stockQuantity }} {{ item.unit }})
              </option>
            </select>
          </div>
          <div class="form-group">
            <label>数量：</label>
            <input v-model.number="stockForm.quantity" type="number" placeholder="请输入数量" />
          </div>
          <div class="form-group">
            <label>备注：</label>
            <textarea v-model="stockForm.remark" rows="3" placeholder="请输入备注信息"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="stockModalVisible = false" class="btn-secondary">取消</button>
          <button @click="handleStockSubmit" class="btn-primary">确定</button>
        </div>
      </div>
    </div>

    <div v-if="usageModalVisible" class="modal-overlay">
      <div class="modal">
        <div class="modal-header">
          <h3>记录使用</h3>
          <button @click="usageModalVisible = false" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>选择农资：</label>
            <select v-model="usageForm.supplyId">
              <option v-for="item in agriculturalSupplies" :key="item.id" :value="item.id">
                {{ item.name }} (库存: {{ item.stockQuantity }} {{ item.unit }})
              </option>
            </select>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>使用数量：</label>
              <input v-model.number="usageForm.quantity" type="number" placeholder="请输入数量" />
            </div>
            <div class="form-group">
              <label>使用面积：</label>
              <input v-model="usageForm.usageArea" placeholder="如：50亩" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>使用地点：</label>
              <input v-model="usageForm.usageLocation" placeholder="如：A地块" />
            </div>
            <div class="form-group">
              <label>操作人：</label>
              <input v-model="usageForm.operator" placeholder="请输入操作人姓名" />
            </div>
          </div>
          <div class="form-group">
            <label>备注：</label>
            <textarea v-model="usageForm.remark" rows="3" placeholder="请输入备注信息"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="usageModalVisible = false" class="btn-secondary">取消</button>
          <button @click="handleUsageSubmit" class="btn-primary">确定</button>
        </div>
      </div>
    </div>

    <div v-if="supplierModalVisible" class="modal-overlay">
      <div class="modal">
        <div class="modal-header">
          <h3>供应商管理</h3>
          <button @click="supplierModalVisible = false" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <div class="control-bar" style="margin-bottom: 16px;">
            <button @click="showAddSupplierModal" class="btn-primary">+ 新增供应商</button>
          </div>
          <div class="table-wrapper">
            <table class="table">
              <thead>
                <tr>
                  <th>供应商名称</th>
                  <th>联系人</th>
                  <th>联系电话</th>
                  <th>地址</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="sup in suppliers" :key="sup.id">
                  <td>{{ sup.name }}</td>
                  <td>{{ sup.contact }}</td>
                  <td>{{ sup.phone }}</td>
                  <td>{{ sup.address }}</td>
                  <td>
                    <div class="actions">
                      <button @click="editSupplier(sup)" class="btn-secondary">编辑</button>
                      <button @click="deleteSupplier(sup.id)" class="btn-danger">删除</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
            <div v-if="!suppliers.length" class="empty">暂无供应商数据</div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="addSupplierModalVisible" class="modal-overlay">
      <div class="modal">
        <div class="modal-header">
          <h3>{{ editingSupplier ? '编辑供应商' : '新增供应商' }}</h3>
          <button @click="addSupplierModalVisible = false" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>供应商名称：</label>
            <input v-model="supplierForm.name" placeholder="请输入供应商名称" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>联系人：</label>
              <input v-model="supplierForm.contact" placeholder="请输入联系人" />
            </div>
            <div class="form-group">
              <label>联系电话：</label>
              <input v-model="supplierForm.phone" placeholder="请输入联系电话" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>地址：</label>
              <input v-model="supplierForm.address" placeholder="请输入地址" />
            </div>
            <div class="form-group">
              <label>邮箱：</label>
              <input v-model="supplierForm.email" placeholder="请输入邮箱" />
            </div>
          </div>
          <div class="form-group">
            <label>备注：</label>
            <textarea v-model="supplierForm.remark" rows="3" placeholder="请输入备注"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="addSupplierModalVisible = false" class="btn-secondary">取消</button>
          <button @click="handleSupplierSubmit" class="btn-primary">确定</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { message } from 'ant-design-vue'

const store = useStore()

const activeTab = ref('overview')
const searchKeyword = ref('')
const selectedCategory = ref(null)
const recordType = ref('all')

const tabs = [
  { key: 'overview', label: '概览' },
  { key: 'inventory', label: '库存管理' },
  { key: 'records', label: '出入库记录' },
  { key: 'usage', label: '使用记录' },
  { key: 'statistics', label: '统计分析' }
]

const agriculturalSupplies = computed(() => store.state.agriculturalSupply.agriculturalSupplies || [])
const categories = computed(() => store.state.agriculturalSupply.categories || [])
const suppliers = computed(() => store.state.agriculturalSupply.suppliers || [])
const stockRecords = computed(() => store.state.agriculturalSupply.stockRecords || [])
const useRecords = computed(() => store.state.agriculturalSupply.useRecords || [])
const statistics = computed(() => store.state.agriculturalSupply.statistics || {})
const lowStockItems = computed(() => store.getters['agriculturalSupply/lowStockItems'] || [])
const onChainRate = computed(() => store.getters['agriculturalSupply/onChainRate'] || 0)

const supplyModalVisible = ref(false)
const stockModalVisible = ref(false)
const stockModalType = ref('in')
const usageModalVisible = ref(false)
const supplierModalVisible = ref(false)
const addSupplierModalVisible = ref(false)

const editingSupply = ref(null)
const editingSupplier = ref(null)

const supplyForm = ref({
  name: '',
  categoryId: null,
  specification: '',
  unit: '',
  supplierId: null,
  purchasePrice: 0,
  stockQuantity: 0,
  minStock: 0,
  location: '',
  expiryDate: null,
  description: ''
})

const stockForm = ref({
  supplyId: null,
  quantity: 1,
  remark: ''
})

const usageForm = ref({
  supplyId: null,
  quantity: 1,
  usageArea: '',
  usageLocation: '',
  operator: '',
  remark: ''
})

const supplierForm = ref({
  name: '',
  contact: '',
  phone: '',
  address: '',
  email: '',
  remark: ''
})

const filteredSupplies = computed(() => {
  let result = [...agriculturalSupplies.value]
  if (searchKeyword.value) {
    result = result.filter(item => item.name.toLowerCase().includes(searchKeyword.value.toLowerCase()))
  }
  if (selectedCategory.value) {
    result = result.filter(item => item.categoryId === selectedCategory.value)
  }
  return result
})

const filteredRecords = computed(() => {
  if (recordType.value === 'all') {
    return stockRecords.value
  }
  return stockRecords.value.filter(r => r.type === recordType.value)
})

const formatCurrency = (value) => {
  return value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

const getCategoryIcon = (categoryId) => {
  const cat = categories.value.find(c => c.id === categoryId)
  return cat ? cat.icon : '📦'
}

const getCategoryText = (categoryId) => {
  const cat = categories.value.find(c => c.id === categoryId)
  return cat ? cat.name : '未知'
}

const getStockStatusClass = (record) => {
  if (record.stockQuantity <= 0) return 'out'
  if (record.stockQuantity <= record.minStock) return 'low'
  return 'normal'
}

const getStockStatusText = (record) => {
  if (record.stockQuantity <= 0) return '缺货'
  if (record.stockQuantity <= record.minStock) return '库存偏低'
  return '正常'
}

const loadData = async () => {
  try {
    await Promise.all([
      store.dispatch('agriculturalSupply/fetchAgriculturalSupplies'),
      store.dispatch('agriculturalSupply/fetchSuppliers'),
      store.dispatch('agriculturalSupply/fetchStockRecords'),
      store.dispatch('agriculturalSupply/fetchUseRecords')
    ])
    await store.dispatch('agriculturalSupply/fetchStatistics')
  } catch (error) {
    message.error('加载数据失败')
  }
}

const showAddSupplyModal = () => {
  editingSupply.value = null
  supplyForm.value = {
    name: '',
    categoryId: null,
    specification: '',
    unit: '',
    supplierId: null,
    purchasePrice: 0,
    stockQuantity: 0,
    minStock: 0,
    location: '',
    expiryDate: null,
    description: ''
  }
  supplyModalVisible.value = true
}

const editSupply = (record) => {
  editingSupply.value = record
  supplyForm.value = { ...record }
  supplyModalVisible.value = true
}

const handleSupplySubmit = async () => {
  try {
    if (editingSupply.value) {
      await store.dispatch('agriculturalSupply/updateAgriculturalSupply', {
        id: editingSupply.value.id,
        updates: supplyForm.value
      })
      message.success('更新成功')
    } else {
      const category = categories.value.find(c => c.id === supplyForm.value.categoryId)
      const supplier = suppliers.value.find(s => s.id === supplyForm.value.supplierId)
      await store.dispatch('agriculturalSupply/addAgriculturalSupply', {
        ...supplyForm.value,
        category: category?.name || '',
        supplier: supplier?.name || ''
      })
      message.success('添加成功')
    }
    supplyModalVisible.value = false
    await store.dispatch('agriculturalSupply/fetchStatistics')
  } catch (error) {
    message.error('操作失败')
  }
}

const deleteSupply = async (id) => {
  try {
    await store.dispatch('agriculturalSupply/deleteAgriculturalSupply', id)
    message.success('删除成功')
    await store.dispatch('agriculturalSupply/fetchStatistics')
  } catch (error) {
    message.error('删除失败')
  }
}

const showStockInModal = () => {
  stockModalType.value = 'in'
  stockForm.value = { supplyId: null, quantity: 1, remark: '' }
  stockModalVisible.value = true
}

const showStockOutModal = () => {
  stockModalType.value = 'out'
  stockForm.value = { supplyId: null, quantity: 1, remark: '' }
  stockModalVisible.value = true
}

const stockInSingle = (record) => {
  stockModalType.value = 'in'
  stockForm.value = { supplyId: record.id, quantity: 1, remark: '' }
  stockModalVisible.value = true
}

const stockOutSingle = (record) => {
  stockModalType.value = 'out'
  stockForm.value = { supplyId: record.id, quantity: 1, remark: '' }
  stockModalVisible.value = true
}

const handleStockSubmit = async () => {
  try {
    await store.dispatch(`agriculturalSupply/${stockModalType.value === 'in' ? 'stockIn' : 'stockOut'}`, stockForm.value)
    message.success('操作成功')
    stockModalVisible.value = false
    await store.dispatch('agriculturalSupply/fetchStatistics')
  } catch (error) {
    message.error('操作失败')
  }
}

const showUsageModal = () => {
  usageForm.value = {
    supplyId: null,
    quantity: 1,
    usageArea: '',
    usageLocation: '',
    operator: '',
    remark: ''
  }
  usageModalVisible.value = true
}

const handleUsageSubmit = async () => {
  try {
    await store.dispatch('agriculturalSupply/recordUsage', usageForm.value)
    message.success('记录成功')
    usageModalVisible.value = false
  } catch (error) {
    message.error('操作失败')
  }
}

const showSupplierModal = () => {
  supplierModalVisible.value = true
}

const showAddSupplierModal = () => {
  editingSupplier.value = null
  supplierForm.value = {
    name: '',
    contact: '',
    phone: '',
    address: '',
    email: '',
    remark: ''
  }
  addSupplierModalVisible.value = true
}

const editSupplier = (record) => {
  editingSupplier.value = record
  supplierForm.value = { ...record }
  addSupplierModalVisible.value = true
}

const handleSupplierSubmit = async () => {
  try {
    if (editingSupplier.value) {
      await store.dispatch('agriculturalSupply/updateSupplier', {
        id: editingSupplier.value.id,
        updates: supplierForm.value
      })
      message.success('更新成功')
    } else {
      await store.dispatch('agriculturalSupply/addSupplier', supplierForm.value)
      message.success('添加成功')
    }
    addSupplierModalVisible.value = false
    await store.dispatch('agriculturalSupply/fetchSuppliers')
  } catch (error) {
    message.error('操作失败')
  }
}

const deleteSupplier = async (id) => {
  try {
    await store.dispatch('agriculturalSupply/deleteSupplier', id)
    message.success('删除成功')
    await store.dispatch('agriculturalSupply/fetchSuppliers')
  } catch (error) {
    message.error('删除失败')
  }
}

onMounted(() => loadData())
</script>

<style scoped>
.agricultural-supply {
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

.btn-primary {
  padding: 10px 20px;
  border: 1px solid #1890ff;
  background: #1890ff;
  color: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
  min-width: 100px;
  height: 40px;
}

.btn-primary:hover {
  background: #096dd9;
  border-color: #096dd9;
}

.btn-secondary {
  padding: 8px 16px;
  border: 1px solid #d9d9d9;
  background: white;
  color: #333;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
  min-width: 80px;
  height: 36px;
}

.btn-secondary:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.btn-danger {
  padding: 8px 16px;
  border: 1px solid #ff4d4f;
  background: white;
  color: #ff4d4f;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
  min-width: 80px;
  height: 36px;
}

.btn-danger:hover {
  background: #ff4d4f;
  color: white;
}

.tabs-container {
  background: white;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #d9d9d9;
}

.tabs-header {
  display: flex;
  border-bottom: 1px solid #d9d9d9;
  background: #f5f7fa;
}

.tab-item {
  padding: 12px 24px;
  cursor: pointer;
  transition: all 0.2s ease;
  border-right: 1px solid #d9d9d9;
  color: #666;
}

.tab-item:hover {
  background: #e6f7ff;
  color: #1890ff;
}

.tab-item.active {
  background: white;
  color: #1890ff;
  border-bottom: 2px solid #1890ff;
}

.tab-item:last-child {
  border-right: none;
}

.tabs-content {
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
  background: #f8f9fa;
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

.stat-card.warning-card {
  background: #fff7e6;
  border-color: #faad14;
}

.stat-card.value-card {
  background: #e6f7ff;
  border-color: #1890ff;
}

.stat-card.blockchain-card {
  background: #f6ffed;
  border-color: #52c41a;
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

.quick-actions {
  margin-bottom: 24px;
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
}

.action-name {
  font-size: 14px;
  color: #333;
  font-weight: 500;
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

.filter-group {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-group label {
  font-size: 14px;
  color: #333;
  min-width: 60px;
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

.filter-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  flex-wrap: wrap;
}

.filter-apply-btn {
  padding: 8px 16px;
  border: 1px solid #1890ff;
  background: #1890ff;
  color: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  height: 36px;
  transition: all 0.2s ease;
}

.filter-apply-btn:hover {
  background: #096dd9;
  border-color: #096dd9;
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

.actions {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.empty {
  padding: 60px 20px;
  text-align: center;
  color: #999;
  font-size: 14px;
}

.card {
  background: white;
  border-radius: 6px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #d9d9d9;
  margin-bottom: 16px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.data-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.data-list-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.data-list-item:last-child {
  border-bottom: none;
}

.data-list-title {
  font-weight: 500;
  color: #333;
}

.data-list-meta {
  font-size: 14px;
  color: #666;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #d9d9d9;
}

.modal-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.modal-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.modal-close:hover {
  color: #333;
}

.modal-body {
  padding: 24px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.2s ease;
  box-sizing: border-box;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1);
}

.form-group textarea {
  resize: vertical;
  min-height: 80px;
}

.form-row {
  display: flex;
  gap: 16px;
}

.form-row .form-group {
  flex: 1;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 12px 24px;
  border-top: 1px solid #d9d9d9;
}

@media (max-width: 768px) {
  .control-bar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search input {
    width: 100%;
  }
  
  .tabs-header {
    overflow-x: auto;
  }
  
  .tab-item {
    min-width: 80px;
  }
  
  .form-row {
    flex-direction: column;
  }
  
  .modal {
    width: 95%;
    margin: 10px;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .action-icon {
    font-size: 28px;
    width: 44px;
    height: 44px;
  }
  
  .action-name {
    font-size: 13px;
  }
}
</style>
