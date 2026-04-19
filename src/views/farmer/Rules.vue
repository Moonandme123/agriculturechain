<template>
  <div class="warehouse-config-container page-container">
    <div class="page-header">
      <div>
        <h2 class="page-title">仓储预警规则配置中心</h2>
        <p class="page-description">拖拽式配置界面，无需代码即可设置仓储预警规则</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" @click="saveConfig" :disabled="isSaving">
          <span v-if="!isSaving">保存配置</span>
          <span v-else>保存中...</span>
        </button>
        <button class="btn btn-secondary" @click="resetConfig">重置为默认</button>
      </div>
    </div>

    <div class="main-content">
      <div class="config-status-bar">
        <span class="status-indicator" :class="{active: hasUnsavedChanges}"></span>
        {{ hasUnsavedChanges ? '有未保存的更改' : '所有更改已保存' }}
      </div>

      <div class="config-content">
      <!-- 左侧组件面板 -->
      <div class="components-panel">
        <h3>预警组件</h3>
        <p class="panel-description">拖拽组件到右侧配置区域</p>
        
        <div class="components-list">
          <div 
            v-for="component in availableComponents" 
            :key="component.id"
            class="draggable-component"
            draggable="true"
            @dragstart="onDragStart($event, component)"
            :style="{borderLeftColor: component.color}"
          >
            <div class="component-icon">
              <i :class="component.icon"></i>
            </div>
            <div class="component-info">
              <strong>{{ component.name }}</strong>
              <p>{{ component.description }}</p>
            </div>
          </div>
        </div>
        
        <div class="quick-actions">
          <h4>快速操作</h4>
          <button class="btn quick-action-btn" @click="addTemperatureRule">
            <i class="icon-temperature"></i> 添加温度预警
          </button>
          <button class="btn quick-action-btn" @click="addStockRule">
            <i class="icon-stock"></i> 添加库存预警
          </button>
          <button class="btn quick-action-btn" @click="addHumidityRule">
            <i class="icon-humidity"></i> 添加湿度预警
          </button>
        </div>
      </div>

      <!-- 中间配置画布 -->
      <div class="config-canvas">
        <div class="canvas-header">
          <h3>预警规则配置画布</h3>
          <div class="canvas-stats">
            <span class="stat">
              <i class="icon-rule"></i> {{ rules.length }} 条规则
            </span>
            <span class="stat">
              <i class="icon-active"></i> {{ activeRulesCount }} 条启用中
            </span>
          </div>
        </div>
        
        <div 
          class="rules-container"
          ref="rulesContainer"
          @dragover.prevent
          @drop="onDrop"
        >
          <div v-if="rules.length === 0" class="empty-state">
            <i class="icon-empty"></i>
            <h4>暂无预警规则</h4>
            <p>从左侧拖拽组件到此处，或使用"快速操作"添加规则</p>
          </div>
          
          <div 
            v-for="(rule, index) in rules" 
            :key="rule.id"
            class="rule-item"
            :class="{active: rule.active}"
            :style="{borderLeftColor: rule.color}"
          >
            <div class="rule-header">
              <div class="rule-title">
                <span class="rule-type-icon">
                  <i :class="rule.icon"></i>
                </span>
                <span class="rule-name">{{ rule.name }}</span>
                <span class="rule-status" :class="{active: rule.active}">
                  {{ rule.active ? '启用中' : '已禁用' }}
                </span>
              </div>
              <div class="rule-actions">
                <button class="icon-btn" @click="toggleRuleActive(rule.id)" :title="rule.active ? '禁用规则' : '启用规则'">
                  <i :class="rule.active ? 'icon-toggle-on' : 'icon-toggle-off'"></i>
                </button>
                <button class="icon-btn" @click="editRule(rule.id)" title="编辑规则">
                  <i class="icon-edit"></i>
                </button>
                <button class="icon-btn delete-btn" @click="removeRule(rule.id)" title="删除规则">
                  <i class="icon-delete"></i>
                </button>
                <button class="icon-btn drag-handle" title="拖拽排序">
                  <i class="icon-drag"></i>
                </button>
              </div>
            </div>
            
            <div class="rule-content">
              <div class="rule-condition">
                <span class="condition-label">条件：</span>
                <span class="condition-text">
                  {{ formatCondition(rule) }}
                </span>
              </div>
              <div class="rule-action">
                <span class="action-label">操作：</span>
                <span class="action-text">
                  <i :class="getActionIcon(rule.action)"></i>
                  {{ formatAction(rule) }}
                </span>
              </div>
              
              <div v-if="rule.schedule" class="rule-schedule">
                <span class="schedule-label">执行周期：</span>
                <span class="schedule-text">{{ formatSchedule(rule.schedule) }}</span>
              </div>
            </div>
            
            <!-- 阈值配置区域 -->
            <div class="rule-config">
              <div class="config-section">
                <div class="config-row">
                  <div class="config-label">阈值：</div>
                  <div class="config-value">
                    <div class="threshold-input">
                      <select v-model="rule.condition" @change="updateRule(rule.id)">
                        <option value=">">大于</option>
                        <option value="<">小于</option>
                        <option value=">=">大于等于</option>
                        <option value="<=">小于等于</option>
                        <option value="==">等于</option>
                      </select>
                      <input 
                        type="number" 
                        v-model="rule.threshold" 
                        @change="updateRule(rule.id)"
                        :step="rule.type === 'temperature' || rule.type === 'humidity' ? 0.1 : 1"
                      >
                      <span class="unit">{{ getUnit(rule.type) }}</span>
                    </div>
                  </div>
                </div>
                
                <div class="config-row">
                  <div class="config-label">触发操作：</div>
                  <div class="config-value">
                    <select v-model="rule.action" @change="updateRule(rule.id)">
                      <option value="sms">发送短信提醒</option>
                      <option value="email">发送邮件提醒</option>
                      <option value="auto_replenish">自动补货</option>
                      <option value="alert">系统报警</option>
                      <option value="multiple">短信+邮件+报警</option>
                    </select>
                  </div>
                </div>
                
                <div class="config-row">
                  <div class="config-label">执行周期：</div>
                  <div class="config-value">
                    <div class="schedule-input">
                      <select v-model="rule.schedule.unit" @change="updateRule(rule.id)">
                        <option value="minutes">分钟</option>
                        <option value="hours">小时</option>
                        <option value="days">天</option>
                      </select>
                      <input 
                        type="number" 
                        v-model="rule.schedule.value" 
                        @change="updateRule(rule.id)"
                        min="1"
                        max="10080"
                      >
                      <span class="schedule-text">检查一次</span>
                    </div>
                    <p class="schedule-note">配置周期缩短至分钟级，最快可设置1分钟检查一次</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧预览面板 -->
      <div class="preview-panel">
        <h3>规则预览与测试</h3>
        
        <div class="preview-section">
          <h4>规则概览</h4>
          <div class="preview-stats">
            <div class="preview-stat">
              <div class="stat-value">{{ rules.length }}</div>
              <div class="stat-label">总规则数</div>
            </div>
            <div class="preview-stat">
              <div class="stat-value">{{ activeRulesCount }}</div>
              <div class="stat-label">启用规则</div>
            </div>
            <div class="preview-stat">
              <div class="stat-value">{{ getActionCount('auto_replenish') }}</div>
              <div class="stat-label">自动补货规则</div>
            </div>
          </div>
        </div>
        
        <div class="preview-section">
          <h4>规则测试</h4>
          <div class="test-controls">
            <div class="test-input">
              <label>模拟温度值：</label>
              <div class="input-with-btn">
                <input type="number" v-model="testTemperature" step="0.1">
                <span class="unit">℃</span>
              </div>
            </div>
            <div class="test-input">
              <label>模拟库存百分比：</label>
              <div class="input-with-btn">
                <input type="number" v-model="testStockPercent" min="0" max="100">
                <span class="unit">%</span>
              </div>
            </div>
            <button class="btn test-btn" @click="runTest">
              <i class="icon-test"></i> 测试规则
            </button>
          </div>
          
          <div v-if="testResults.length > 0" class="test-results">
            <h5>测试结果：</h5>
            <div v-for="(result, index) in testResults" :key="index" class="test-result">
              <div class="result-header" :class="{triggered: result.triggered}">
                <i :class="result.triggered ? 'icon-triggered' : 'icon-not-triggered'"></i>
                {{ result.ruleName }}
              </div>
              <div class="result-details" v-if="result.triggered">
                条件满足：{{ result.condition }}，将执行：{{ result.action }}
              </div>
            </div>
          </div>
          <div v-else class="no-results">
            点击"测试规则"按钮查看哪些规则会被触发
          </div>
        </div>
        
        <div class="preview-section">
          <h4>配置日志</h4>
          <div class="log-container">
            <div v-for="(log, index) in logs" :key="index" class="log-entry">
              <span class="log-time">{{ formatTime(log.time) }}</span>
              <span class="log-message">{{ log.message }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
    
    <!-- 编辑规则模态框 -->
    <div v-if="editingRule" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <h3>编辑规则</h3>
          <button class="modal-close" @click="closeEditModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>规则名称</label>
            <input type="text" v-model="editingRule.name" class="form-control">
          </div>
          <div class="form-group">
            <label>规则描述</label>
            <textarea v-model="editingRule.description" class="form-control" rows="3"></textarea>
          </div>
          <div class="form-group">
            <label>通知接收人</label>
            <input type="text" v-model="editingRule.recipients" class="form-control" placeholder="多个邮箱/手机号用逗号分隔">
          </div>
          <div class="form-group">
            <label>规则严重程度</label>
            <select v-model="editingRule.severity" class="form-control">
              <option value="low">低</option>
              <option value="medium">中</option>
              <option value="high">高</option>
              <option value="critical">紧急</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeEditModal">取消</button>
          <button class="btn btn-primary" @click="saveEditedRule">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { message } from 'ant-design-vue'

// 规则类型配置
const ruleTypes = {
  temperature: {
    name: '温度监控',
    description: '监控存储环境温度变化', 
    icon: 'icon-thermometer',
    color: '#ff6b6b',
    defaultThreshold: 25,
    unit: '°C'
  },
  humidity: {
    name: '湿度监控',
    description: '监控存储环境湿度变化',
    icon: 'icon-droplet',
    color: '#4ecdc4',
    defaultThreshold: 60,
    unit: '%'
  },
  stock: {
    name: '库存预警',
    description: '监控商品库存数量',
    icon: 'icon-box',
    color: '#45b7d1',
    defaultThreshold: 10,
    unit: '件'
  },
  quality: {
    name: '品质监控',
    description: '监控产品质量指标',
    icon: 'icon-check-circle',
    color: '#96ceb4',
    defaultThreshold: 80,
    unit: '分'
  }
}

// 基础数据
const availableComponents = ref([
  {
    id: 'temperature',
    ...ruleTypes.temperature,
    type: 'temperature'
  },
  {
    id: 'humidity',
    ...ruleTypes.humidity,
    type: 'humidity'
  },
  {
    id: 'stock',
    ...ruleTypes.stock,
    type: 'stock'
  },
  {
    id: 'quality',
    ...ruleTypes.quality,
    type: 'quality'
  }
])

// 规则数据
const rules = ref([])
const editingRule = ref(null)
const isSaving = ref(false)
const testTemperature = ref(25)
const testStockPercent = ref(10)
const testResults = ref([])
const logs = ref([])

// 计算属性
const hasUnsavedChanges = computed(() => {
  // 简化的未保存更改检查
  return rules.value.some(rule => rule.isNew || rule.isModified)
})

const activeRulesCount = computed(() => {
  return rules.value.filter(rule => rule.active).length
})

// 方法
const addRule = (type) => {
  const newRule = {
    id: Date.now().toString(),
    type,
    name: getDefaultRuleName(type),
    description: getDefaultRuleDescription(type),
    condition: '>',
    threshold: getDefaultThreshold(type),
    action: 'alert',
    active: true,
    schedule: { value: 5, unit: 'minutes' },
    color: getRuleColor(type),
    icon: getRuleIcon(type),
    isNew: true
  }
  rules.value.push(newRule)
  addLog(`添加了新的${getDefaultRuleName(type)}规则`)
}

// 规则配置辅助函数
const getRuleConfig = (type) => {
  return ruleTypes[type] || {
    name: '新规则',
    description: '新规则描述',
    icon: 'icon-default',
    color: '#6b7280',
    defaultThreshold: 50,
    unit: ''
  }
}

const getDefaultRuleName = (type) => {
  return getRuleConfig(type).name + '预警'
}

const getDefaultRuleDescription = (type) => {
  return getRuleConfig(type).description
}

const getDefaultThreshold = (type) => {
  return getRuleConfig(type).defaultThreshold
}

const getRuleColor = (type) => {
  return getRuleConfig(type).color
}

const getRuleIcon = (type) => {
  return getRuleConfig(type).icon
}

const getUnit = (type) => {
  return getRuleConfig(type).unit
}

const updateRule = (id) => {
  const rule = rules.value.find(r => r.id === id)
  if (rule) {
    rule.isModified = true
  }
}

const removeRule = (id) => {
  const rule = rules.value.find(r => r.id === id)
  rules.value = rules.value.filter(r => r.id !== id)
  addLog(`删除了规则：${rule?.name || '未知'}`)
}

const toggleRuleActive = (id) => {
  const rule = rules.value.find(r => r.id === id)
  if (rule) {
    rule.active = !rule.active
    updateRule(id)
    addLog(`${rule.name}已${rule.active ? '启用' : '禁用'}`)
  }
}

const editRule = (id) => {
  const rule = rules.value.find(r => r.id === id)
  if (rule) {
    editingRule.value = { ...rule }
  }
}

const closeEditModal = () => {
  editingRule.value = null
}

const saveEditedRule = () => {
  if (editingRule.value) {
    const index = rules.value.findIndex(r => r.id === editingRule.value.id)
    if (index !== -1) {
      rules.value[index] = { ...editingRule.value, isModified: true }
      addLog(`更新了规则：${editingRule.value.name}`)
    }
    closeEditModal()
  }
}

const addTemperatureRule = () => addRule('temperature')
const addStockRule = () => addRule('stock')
const addHumidityRule = () => addRule('humidity')

const saveConfig = async () => {
  isSaving.value = true
  try {
    // 模拟保存操作
    await new Promise(resolve => setTimeout(resolve, 1000))
    message.success('配置保存成功！')
    rules.value.forEach(rule => {
      rule.isNew = false
      rule.isModified = false
    })
    addLog('配置已保存')
  } catch (error) {
    message.error('保存失败：' + error.message)
  } finally {
    isSaving.value = false
  }
}

const resetConfig = () => {
  if (confirm('确定要重置为默认配置吗？所有未保存的更改将丢失。')) {
    rules.value = []
    addLog('配置已重置')
    message.info('配置已重置为默认值')
  }
}

const runTest = () => {
  testResults.value = []
  
  rules.value.forEach(rule => {
    let triggered = false
    
    if (rule.type === 'temperature') {
      triggered = checkCondition(testTemperature.value, rule.condition, rule.threshold)
    } else if (rule.type === 'stock') {
      triggered = checkCondition(testStockPercent.value, rule.condition, rule.threshold)
    }
    
    if (triggered) {
      testResults.value.push({
        ruleName: rule.name,
        condition: `${rule.type === 'temperature' ? testTemperature.value : testStockPercent.value}${getUnit(rule.type)} ${rule.condition} ${rule.threshold}${getUnit(rule.type)}`,
        action: getActionText(rule.action),
        triggered: true
      })
    }
  })
  
  addLog(`测试完成，触发了${testResults.value.length}条规则`)
}

const checkCondition = (value, operator, threshold) => {
  switch(operator) {
    case '>': return value > threshold
    case '<': return value < threshold
    case '>=': return value >= threshold
    case '<=': return value <= threshold
    case '==': return value == threshold
    default: return false
  }
}

const getActionText = (action) => {
  const actions = {
    sms: '发送短信提醒',
    email: '发送邮件提醒',
    auto_replenish: '自动补货',
    alert: '系统报警',
    multiple: '短信+邮件+报警'
  }
  return actions[action] || action
}

const formatCondition = (rule) => {
  const conditionMap = {
    '>': '大于',
    '<': '小于',
    '>=': '大于等于',
    '<=': '小于等于',
    '==': '等于'
  }
  
  return `${conditionMap[rule.condition] || rule.condition} ${rule.threshold}${getUnit(rule.type)}`
}

const formatAction = (rule) => {
  const actionMap = {
    sms: '发送短信提醒',
    email: '发送邮件提醒',
    auto_replenish: '自动补货',
    alert: '系统报警',
    multiple: '短信+邮件+报警'
  }
  
  return actionMap[rule.action] || rule.action
}

const formatSchedule = (schedule) => {
  const unitMap = {
    minutes: '分钟',
    hours: '小时',
    days: '天'
  }
  
  return `每${schedule.value}${unitMap[schedule.unit]}检查一次`
}

const getActionIcon = (action) => {
  const iconMap = {
    sms: 'icon-sms',
    email: 'icon-email',
    auto_replenish: 'icon-replenish',
    alert: 'icon-alert',
    multiple: 'icon-multiple'
  }
  
  return iconMap[action] || 'icon-action'
}

const getActionCount = (action) => {
  return rules.value.filter(rule => rule.action === action).length
}

const addLog = (message) => {
  logs.value.unshift({
    time: new Date(),
    message: message
  })
  
  // 限制日志数量
  if (logs.value.length > 50) {
    logs.value = logs.value.slice(0, 50)
  }
}

const formatTime = (date) => {
  return date.toLocaleTimeString()
}

const onDragStart = (event, component) => {
  event.dataTransfer.setData('component', JSON.stringify(component))
}

const onDrop = (event) => {
  event.preventDefault()
  const componentData = event.dataTransfer.getData('component')
  if (componentData) {
    const component = JSON.parse(componentData)
    addRule(component.type)
  }
}

// 初始化示例规则
onMounted(() => {
  // 添加一些示例规则
  addRule('temperature')
  addRule('stock')
})
</script>

<style scoped>
.warehouse-config-container {
  padding: var(--spacing-lg);
  background-color: var(--bg-light);
  min-height: auto;
  font-family: var(--font-family);
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--spacing-xl);
  padding-bottom: var(--spacing-md);
  border-bottom: 2px solid var(--border-color);
}

.config-status-bar {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  font-weight: 500;
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--bg-white);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  margin-bottom: var(--spacing-lg);
  width: fit-content;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--text-tertiary);
  transition: all 0.2s;
}

.status-indicator.active {
  background-color: var(--error-color);
  box-shadow: 0 0 0 3px rgba(199, 44, 65, 0.2);
}

.config-content {
  display: grid;
  grid-template-columns: 300px 1fr 340px;
  gap: var(--spacing-lg);
  min-height: calc(100vh - 240px);
}

.components-panel, .config-canvas, .preview-panel {
  background-color: var(--bg-white);
  border-radius: var(--radius-md);
  padding: var(--spacing-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-color);
  overflow-y: auto;
  transition: all 0.2s;
}

.components-panel:hover, .config-canvas:hover, .preview-panel:hover {
  box-shadow: var(--shadow-md);
}

.components-panel h3, .config-canvas h3, .preview-panel h3 {
  margin: 0 0 var(--spacing-md) 0;
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--text-primary);
  position: relative;
  padding-bottom: var(--spacing-sm);
}

.components-panel h3::after, .config-canvas h3::after, .preview-panel h3::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 40px;
  height: 3px;
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-color-dark) 100%);
  border-radius: var(--radius-sm);
}

.panel-description {
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  margin: 0 0 var(--spacing-md) 0;
  line-height: 1.5;
}

.components-list {
  margin-bottom: var(--spacing-xl);
}

.draggable-component {
  display: flex;
  align-items: center;
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-sm);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  border-left-width: 6px;
  background-color: var(--bg-light);
  cursor: grab;
  transition: all 0.3s ease;
  position: relative;
}

.draggable-component:hover {
  border-color: var(--primary-color);
  background-color: var(--bg-hover);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.draggable-component:active {
  cursor: grabbing;
  transform: scale(0.98);
}

.component-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: white;
  border-radius: var(--radius-md);
  margin-right: var(--spacing-md);
  font-size: 18px;
  box-shadow: var(--shadow-sm);
  transition: transform 0.3s ease;
}

.draggable-component:hover .component-icon {
  transform: scale(1.1);
}

.component-info strong {
  display: block;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: var(--spacing-xs);
  font-size: var(--font-size-md);
}

.component-info p {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.4;
}

.quick-actions h4 {
  margin: var(--spacing-xl) 0 var(--spacing-md) 0;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.quick-action-btn {
  width: 100%;
  margin-bottom: var(--spacing-sm);
  justify-content: flex-start;
  background-color: white;
  border: 1px solid var(--border-color);
  padding: var(--spacing-sm) var(--spacing-md);
}

.quick-action-btn:hover {
  background-color: var(--bg-light);
  border-color: var(--primary-color);
}

/* 配置画布优化 */
.canvas-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
  padding-bottom: var(--spacing-sm);
  border-bottom: 1px solid var(--border-color);
}

.canvas-stats {
  display: flex;
  gap: var(--spacing-md);
}

.stat {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  font-weight: 500;
}

.rules-container {
  min-height: 500px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-tertiary);
}

.empty-state i {
  font-size: 64px;
  margin-bottom: var(--spacing-md);
  display: block;
  opacity: 0.5;
}

.rule-item {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  margin-bottom: var(--spacing-sm);
  border-left-width: 6px;
  transition: all 0.3s ease;
  background-color: var(--bg-white);
  overflow: hidden;
}

.rule-item:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
  border-color: var(--border-color);
}

.rule-item.active {
  border-color: var(--success-color);
  background: linear-gradient(135deg, var(--success-bg) 0%, #ecfdf5 100%);
}

.rule-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md) var(--spacing-lg);
  border-bottom: 1px solid var(--border-color);
  background-color: var(--bg-light);
}

.rule-title {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.rule-type-icon {
  font-size: 18px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: white;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
}

.rule-name {
  font-weight: 500;
  color: var(--text-primary);
  font-size: var(--font-size-md);
}

.rule-status {
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  transition: all 0.3s ease;
}

.rule-status.active {
  background: linear-gradient(135deg, var(--success-color) 0%, var(--success-color-dark) 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
}

.rule-status:not(.active) {
  background: linear-gradient(135deg, var(--warning-color) 0%, var(--warning-color-dark) 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(245, 158, 11, 0.3);
}

.rule-actions {
  display: flex;
  gap: var(--spacing-xs);
}

.icon-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background-color: white;
  cursor: pointer;
  transition: all 0.3s ease;
}

.icon-btn:hover {
  border-color: var(--primary-color);
  background-color: var(--bg-hover);
  transform: translateY(-1px);
  box-shadow: var(--shadow-sm);
}

.delete-btn:hover {
  border-color: var(--error-color);
  background-color: var(--error-bg);
  color: var(--error-color);
  transform: scale(1.05);
}

.drag-handle {
  cursor: move;
  opacity: 0.5;
  transition: opacity 0.3s ease;
}

.drag-handle:hover {
  opacity: 1;
}

.rule-content {
  padding: var(--spacing-lg);
  border-bottom: 1px solid var(--border-color);
  font-size: var(--font-size-sm);
  background-color: white;
}

.rule-condition, .rule-action, .rule-schedule {
  margin-bottom: var(--spacing-sm);
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.condition-label, .action-label, .schedule-label {
  font-weight: 600;
  color: #475569;
  min-width: 80px;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding-top: 2px;
}

.condition-text, .action-text, .schedule-text {
  color: #64748b;
  font-weight: 500;
  flex: 1;
}

.action-text {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rule-config {
  padding: 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-top: 1px solid #f1f5f9;
}

.config-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.config-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  background: white;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
}

.config-row:hover {
  border-color: #cbd5e1;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.config-label {
  width: 100px;
  font-weight: 600;
  color: #475569;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.config-value {
  flex: 1;
}

.threshold-input {
  display: flex;
  align-items: center;
  gap: 12px;
}

.threshold-input select,
.threshold-input input {
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.3s ease;
  background: white;
}

.threshold-input select:focus,
.threshold-input input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.threshold-input input {
  width: 120px;
}

.unit {
  color: #64748b;
  font-size: 14px;
  font-weight: 500;
}

.schedule-note {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 8px;
  font-style: italic;
}

/* 预览面板优化 */
.preview-section {
  margin-bottom: 28px;
  padding-bottom: 24px;
  border-bottom: 1px solid #f1f5f9;
}

.preview-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.preview-section h4 {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 2px solid #f1f5f9;
}

.preview-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.preview-stat {
  text-align: center;
  padding: 20px 16px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
}

.preview-stat:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #3b82f6;
  display: block;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #64748b;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.test-controls {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 24px;
}

.test-input {
  display: flex;
  align-items: center;
  gap: 16px;
}

.test-input label {
  width: 140px;
  font-weight: 600;
  color: #475569;
  font-size: 14px;
}

.input-with-btn {
  display: flex;
  align-items: center;
  flex: 1;
  gap: 8px;
}

.test-input input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
  background: white;
}

.test-input input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.test-btn {
  width: 100%;
  justify-content: center;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border: 1px solid #cbd5e1;
  font-weight: 600;
  margin-top: 8px;
}

.test-btn:hover {
  background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
  transform: translateY(-1px);
}

.test-results {
  margin-top: 20px;
}

.test-result {
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  margin-bottom: 12px;
  background: white;
  transition: all 0.3s ease;
}

.test-result:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.result-header {
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 600;
  margin-bottom: 8px;
  font-size: 14px;
}

.result-header.triggered {
  color: #ef4444;
}

.result-details {
  font-size: 13px;
  color: #64748b;
  padding-left: 24px;
}

.no-results {
  text-align: center;
  color: #94a3b8;
  padding: 24px 16px;
  font-style: italic;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px dashed #cbd5e1;
}

.log-container {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fafc;
}

.log-entry {
  padding: 12px 16px;
  border-bottom: 1px solid #e2e8f0;
  font-size: 13px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: background-color 0.3s ease;
}

.log-entry:hover {
  background: white;
}

.log-entry:last-child {
  border-bottom: none;
}

.log-time {
  color: #64748b;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
  font-size: 12px;
  min-width: 80px;
}

.log-message {
  color: #475569;
  font-weight: 500;
  flex: 1;
  margin-left: 16px;
}

/* 模态框优化 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-content {
  background: white;
  border-radius: 16px;
  width: 520px;
  max-width: 90vw;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
  animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes slideUp {
  from { 
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to { 
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 32px;
  border-bottom: 1px solid #f1f5f9;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
}

.modal-header h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
}

.modal-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #64748b;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.modal-close:hover {
  background: #fee2e2;
  color: #ef4444;
  transform: rotate(90deg);
}

.modal-body {
  padding: 32px;
}

.form-group {
  margin-bottom: 24px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #475569;
  font-size: 14px;
}

.form-control {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
  background: white;
}

.form-control:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  transform: translateY(-1px);
}

.form-control::placeholder {
  color: #94a3b8;
}

.modal-footer {
  padding: 24px 32px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  background: #f8fafc;
}

/* 响应式设计优化 */
@media (max-width: 1200px) {
  .main-content {
    grid-template-columns: 280px 1fr;
    gap: 20px;
  }
  
  .preview-panel {
    grid-column: 1 / -1;
    max-height: 400px;
  }
}

@media (max-width: 1024px) {
  .warehouse-config-container {
    padding: 20px;
  }
  
  .header {
    padding: 20px;
    margin-bottom: 24px;
  }
  
  .header h1 {
    font-size: 28px;
  }
  
  .main-content {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .components-panel, .config-canvas, .preview-panel {
    max-height: none;
    min-height: 400px;
  }
  
  .modal-content {
    width: 90vw;
    margin: 20px;
  }
}

@media (max-width: 768px) {
  .warehouse-config-container {
    padding: 16px;
  }
  
  .header {
    padding: 16px;
    margin-bottom: 20px;
  }
  
  .header h1 {
    font-size: 24px;
  }
  
  .header-actions {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  
  .btn {
    width: 100%;
    justify-content: center;
  }
  
  .config-status {
    justify-content: center;
    text-align: center;
  }
  
  .preview-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .test-input {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  
  .test-input label {
    width: auto;
    margin-bottom: 4px;
  }
  
  .config-row {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  
  .config-label {
    width: auto;
  }
  
  .threshold-input {
    flex-direction: column;
    gap: 8px;
  }
  
  .threshold-input input {
    width: 100%;
  }
  
  .modal-body {
    padding: 24px;
  }
  
  .modal-footer {
    flex-direction: column;
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .preview-stats {
    grid-template-columns: 1fr;
  }
  
  .canvas-stats {
    flex-direction: column;
    gap: 8px;
  }
  
  .rule-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .rule-actions {
    justify-content: center;
  }
  
  .rule-condition, .rule-action, .rule-schedule {
    flex-direction: column;
    gap: 8px;
  }
  
  .condition-label, .action-label, .schedule-label {
    min-width: auto;
  }
}
</style>