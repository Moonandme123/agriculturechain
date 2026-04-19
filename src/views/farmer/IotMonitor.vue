<template>
  <div class="iot-monitor page-container">
    <div class="page-header">
      <div>
        <h2 class="page-title">物联网监控中心</h2>
        <p class="page-description">实时监控农田环境数据</p>
      </div>
      <div class="page-actions">
        <div class="datetime">
          <span class="label">当前时间</span>
          <span class="value">{{ currentDateTime }}</span>
        </div>
      </div>
    </div>
    
    <a-tabs v-model:activeKey="activeTab" type="card" class="tabs-container">
        <a-tab-pane tab="实时监控" key="realtime">
          <div class="sensor-grid">
            <a-card class="sensor-card" v-for="(sensor, index) in sensors" :key="sensor.type">
              <div class="sensor-header">
                <span class="sensor-name">{{ sensor.name }}</span>
                <span class="sensor-unit">{{ sensor.unit }}</span>
              </div>
              <div class="sensor-value">{{ realTimeData?.[sensor.key] || '--' }}</div>
              <div class="sensor-status" :class="getSensorStatus(realTimeData?.[sensor.key], sensor.type)">
                {{ getSensorStatusText(realTimeData?.[sensor.key], sensor.type) }}
              </div>
            </a-card>
          </div>
          
          <div class="chart-wrap">
            <a-card title="环境数据趋势图" class="chart-card">
              <div ref="trendChart" style="height: 200px;"></div>
            </a-card>
          </div>
        </a-tab-pane>
        
        <!-- 设备管理标签页 -->
        <a-tab-pane tab="设备管理" key="devices">
          <!-- 设备筛选控制栏 -->
          <div class="filter-controls">
            <div class="filter-group">
              <label>设备状态:</label>
              <a-select
                v-model:value="deviceStatusFilter"
                placeholder="全部状态"
                allow-clear
                style="width: 120px;"
              >
                <a-select-option value="all">全部状态</a-select-option>
                <a-select-option value="online">在线</a-select-option>
                <a-select-option value="offline">离线</a-select-option>
              </a-select>
            </div>
            
            <div class="filter-group">
              <label>设备类型:</label>
              <a-select
                v-model:value="deviceTypeFilter"
                placeholder="全部类型"
                allow-clear
                style="width: 120px;"
              >
                <a-select-option value="all">全部类型</a-select-option>
                <a-select-option value="传感器">传感器</a-select-option>
                <a-select-option value="控制器">控制器</a-select-option>
                <a-select-option value="监控设备">监控设备</a-select-option>
              </a-select>
            </div>
            
            <div class="filter-group">
              <label>位置:</label>
              <a-input
                v-model:value="deviceLocationFilter"
                placeholder="输入位置..."
                style="width: 150px;"
              />
            </div>
            
            <div class="filter-group">
              <label>关键词:</label>
              <a-input
                v-model:value="deviceKeywordFilter"
                placeholder="搜索设备..."
                style="width: 200px;"
              />
            </div>
            
            <div class="filter-actions">
              <a-button @click="resetDeviceFilters">重置</a-button>
              <a-button type="primary" @click="applyDeviceFilters">筛选</a-button>
            </div>
          </div>
          
          <div class="table-wrap">
            <a-table
              :columns="deviceColumns"
              :data-source="filteredDevices"
              row-key="id"
            >
              <template #bodyCell="{ column, record }">

                <template v-if="column.key === 'status'">
                  <a-tag :color="record.status === 'online' ? 'green' : 'red'">
                    {{ record.status === 'online' ? '在线' : '离线' }}
                  </a-tag>
                </template>

                <template v-else-if="column.key === 'lastActive'">
                  {{ formatDateTime(record.lastActive) }}
                </template>

                <template v-else-if="column.key === 'action'">
                  <a-button size="small" type="link" class="view-detail-link" @click="showDeviceDetail(record)">查看详情</a-button>
                </template>

              </template>
              
            </a-table>
            <div v-if="!filteredDevices.length" class="no-data">暂无符合条件的设备</div>
          </div>
        </a-tab-pane>
        
        <!-- 警告中心标签页 -->
        <a-tab-pane tab="警告中心" key="alerts">
          <!-- 筛选控制栏 -->
          <div class="filter-controls">
            <div class="filter-group">
              <label>警告级别:</label>
              <a-select
                v-model:value="alertFilter"
                placeholder="全部级别"
                allow-clear
                style="width: 120px;"
              >
                <a-select-option value="all">全部级别</a-select-option>
                <a-select-option value="Ⅰ">严重</a-select-option>
                <a-select-option value="Ⅱ">警告</a-select-option>
                <a-select-option value="Ⅲ">信息</a-select-option>
              </a-select>
            </div>
            
            <div class="filter-group">
              <label>状态:</label>
              <a-select
                v-model:value="alertStatusFilter"
                placeholder="全部状态"
                allow-clear
                style="width: 120px;"
              >
                <a-select-option value="all">全部状态</a-select-option>
                <a-select-option value="handled">已处理</a-select-option>
                <a-select-option value="unhandled">未处理</a-select-option>
                <a-select-option value="processing">处理中</a-select-option>
              </a-select>
            </div>
            
            <div class="filter-group">
              <label>设备:</label>
              <a-select
                v-model:value="alertDeviceFilter"
                placeholder="全部设备"
                allow-clear
                style="width: 150px;"
              >
                <a-select-option value="all">全部设备</a-select-option>
                <a-select-option v-for="device in devices" :key="device.id" :value="device.name">
                  {{ device.name }}
                </a-select-option>
              </a-select>
            </div>
            
            <div class="filter-group">
              <label>日期范围:</label>
              <a-range-picker
                v-model:value="dateRangeFilter"
                style="width: 240px;"
                format="YYYY-MM-DD"
              />
            </div>
            
            <div class="filter-group">
              <label>关键词:</label>
              <a-input
                v-model:value="keywordFilter"
                placeholder="搜索警告信息..."
                style="width: 200px;"
              />
            </div>
            
            <div class="filter-actions">
              <a-button @click="resetFilters">重置</a-button>
              <a-button type="primary" @click="applyFilters">筛选</a-button>
            </div>
          </div>
          
          <div class="table-wrap">
            <a-table
              :columns="alertColumns"
              :data-source="advancedFilteredAlerts"
              row-key="id"
              :pagination="{ pageSize: 10, showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'] }"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'level'">
                  <a-tag :color="getAlertLevelColor(record.level)">
                    {{ getAlertLevelText(record.level) }}
                  </a-tag>
                </template>
                <template v-else-if="column.key === 'status'">
                  <a-tag :color="getStatusColor(record.warning_status)">
                    {{ getStatusText(record.warning_status) }}
                  </a-tag>
                </template>
                <template v-else-if="column.key === 'time'">
                  {{ formatDateTime(record.time) }}
                </template>
                <template v-else-if="column.key === 'action'">
                  <a-divider type="vertical" />
                  <a-button size="small" type="link" class="view-detail-link" @click="showAlertDetail(record)">查看详情</a-button>
                </template>
              </template>
            </a-table>
          </div>
        </a-tab-pane>
      </a-tabs>
    
    <!-- 警告处理弹窗 -->
    <a-modal
      v-model:open="alertModalVisible"
      :title="selectedAlert?.warning_status === 'handled' ? '查看警告详情' : '处理警告'"
      :ok-text="selectedAlert?.warning_status === 'handled' ? '关闭' : '确认'"
      cancel-text="取消"
      :ok-button-props="{ disabled: selectedAlert?.warning_status === 'handled' }"
      @ok="confirmAlertHandle"
    >
      <div v-if="selectedAlert" class="detail-panel">
        <p><strong>警告级别：</strong>
          <a-tag :color="getAlertLevelColor(selectedAlert.level)">
            {{ getAlertLevelText(selectedAlert.level) }}
          </a-tag>
        </p>
        <p><strong>警告信息：</strong>{{ selectedAlert.message }}</p>
        <p><strong>警告类型：</strong>{{ selectedAlert.type }}</p>
        <p><strong>相关设备：</strong>{{ selectedAlert.device }}</p>
        <p><strong>发生时间：</strong>{{ formatDateTime(selectedAlert.time) }}</p>
        <p><strong>警告状态：</strong>
          <a-tag :color="getStatusColor(selectedAlert.warning_status)">
            {{ getStatusText(selectedAlert.warning_status) }}
          </a-tag>
        </p>
        
        <div v-if="selectedAlert.warning_status === 'handled'">
          <p><strong>处理时间：</strong>{{ formatDateTime(selectedAlert.handled_at) }}</p>
          <p><strong>处理备注：</strong>{{ selectedAlert.handle_remark || '无' }}</p>
        </div>
        <div v-else>
          <p><strong>处理备注：</strong></p>
          <a-textarea v-model:value="alertHandleRemark" placeholder="请输入处理备注" rows="4" />
        </div>
      </div>
    </a-modal>
    
    <!-- 设备详情弹窗 -->
    <a-modal
      v-model:open="deviceModalVisible"
      title="设备详情"
      ok-text="关闭"
      :cancel-button-props="{ style: { display: 'none' } }"
      @ok="deviceModalVisible = false"
    >
      <div v-if="selectedDevice" class="detail-panel">
        <p><strong>设备编号：</strong>{{ selectedDevice.id }}</p>
        <p><strong>设备名称：</strong>{{ selectedDevice.name }}</p>
        <p><strong>设备类型：</strong>{{ selectedDevice.type }}</p>
        <p><strong>设备位置：</strong>{{ selectedDevice.location }}</p>
        <p><strong>设备状态：</strong>
          <a-tag :color="selectedDevice.status === 'online' ? 'green' : 'red'">
            {{ selectedDevice.status === 'online' ? '在线' : '离线' }}
          </a-tag>
        </p>
        <p><strong>最后活跃时间：</strong>{{ formatDateTime(selectedDevice.lastActive) }}</p>
        <p><strong>历史警告：</strong>{{ selectedDevice.alerts_count || 0 }}</p>
      </div>
    </a-modal>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import * as echarts from 'echarts'

export default {
  name: 'IotMonitor',
  setup() {
    const store = useStore()
    
    // 基础变量
    const activeTab = ref('realtime')
    const trendChart = ref(null)
    const alertFilter = ref('all')
    const alertStatusFilter = ref('all')
    const alertDeviceFilter = ref('all')
    const dateRangeFilter = ref(null)
    const keywordFilter = ref('')
    const alertModalVisible = ref(false)
    const selectedAlert = ref(null)
    const alertHandleRemark = ref('')
    const deviceModalVisible = ref(false)
    const selectedDevice = ref(null)
    const currentDateTime = ref('')
    
    // 设备筛选变量
    const deviceStatusFilter = ref('all')
    const deviceTypeFilter = ref('all')
    const deviceLocationFilter = ref('')
    const deviceKeywordFilter = ref('')
    
    // 图表实例和定时器
    let chartInstance = null
    let datetimeTimer = null
    
    // 传感器配置
    const sensors = [
      { type: 'temperature', key: 'temperature', name: '温度传感器', unit: '°C' },
      { type: 'humidity', key: 'humidity', name: '湿度传感器', unit: '%' },
      { type: 'co2', key: 'co2', name: 'CO₂浓度', unit: 'ppm' },
      { type: 'dust', key: 'dust', name: '灰尘含量', unit: 'μg/m³' }
    ]
    
    // 状态配置
    const sensorStatusConfig = {
      temperature: { high: 30, low: 0, highText: '温度偏高', lowText: '温度偏低', normalText: '正常' },
      humidity: { high: 80, low: 30, highText: '湿度过高', lowText: '湿度过低', normalText: '正常' },
      co2: { high: 1000, low: 200, highText: 'CO2浓度过高', lowText: 'CO2浓度过低', normalText: '正常' },
      dust: { high: 100, low: 0, highText: '灰尘含量过高', normalText: '正常' }
    }
    
    // 警告级别配置
    const alertLevelConfig = {
      'Ⅰ': { color: 'red', text: '严重' },
      'Ⅱ': { color: 'orange', text: '警告' },
      'Ⅲ': { color: 'blue', text: '信息' }
    }
    
    // 警告状态配置
    const alertStatusConfig = {
      handled: { color: 'green', text: '已处理' },
      unhandled: { color: 'orange', text: '未处理' },
      processing: { color: 'blue', text: '处理中' },
      failed: { color: 'red', text: '失败' },
      abnormal: { color: 'purple', text: '异常' }
    }
    
    // 计算属性
    const realTimeData = computed(() => store.state.iotData.realTimeData || {})
    const devices = computed(() => store.state.iotData.devices || [])
    const alerts = computed(() => store.state.iotData.alerts || [])
    
    // 通用筛选辅助函数
    const createFilterFunction = (filters) => (item) => {
      return Object.entries(filters).every(([key, filterConfig]) => {
        const { value, condition, field } = filterConfig
        if (value === 'all' || !value) return true
        
        const itemValue = field ? item[field] : item[key]
        
        if (condition) {
          return condition(itemValue, value)
        }
        
        // 默认的字符串包含匹配
        if (typeof itemValue === 'string') {
          return itemValue.toLowerCase().includes(value.toLowerCase())
        }
        
        return itemValue === value
      })
    }
    
    // 筛选警告
    const filteredAlerts = computed(() => {
      const alertFilters = {
        level: { value: alertFilter.value },
        warning_status: { value: alertStatusFilter.value }
      }
      return alerts.value.filter(createFilterFunction(alertFilters))
    })
    
    // 高级筛选警告
    const advancedFilteredAlerts = computed(() => {
      return alerts.value.filter(alert => {
        // 级别筛选
        const levelMatch = alertFilter.value === 'all' || alert.level === alertFilter.value
        
        // 状态筛选
        const statusMatch = alertStatusFilter.value === 'all' || alert.warning_status === alertStatusFilter.value
        
        // 设备筛选
        const deviceMatch = alertDeviceFilter.value === 'all' || alert.device === alertDeviceFilter.value
        
        // 日期范围筛选
        let dateMatch = true
        if (dateRangeFilter.value) {
          const alertDate = new Date(alert.time)
          const startDate = new Date(dateRangeFilter.value[0].$d)
          const endDate = new Date(dateRangeFilter.value[1].$d)
          startDate.setHours(0, 0, 0, 0)
          endDate.setHours(23, 59, 59, 999)
          dateMatch = alertDate >= startDate && alertDate <= endDate
        }
        
        // 关键词筛选
        let keywordMatch = true
        if (keywordFilter.value) {
          const searchTerms = keywordFilter.value.toLowerCase().split(' ')
          keywordMatch = searchTerms.some(term => 
            alert.message.toLowerCase().includes(term) || 
            alert.type.toLowerCase().includes(term) ||
            alert.device.toLowerCase().includes(term)
          )
        }
        
        return levelMatch && statusMatch && deviceMatch && dateMatch && keywordMatch
      })
    })
    
    // 设备筛选
    const filteredDevices = computed(() => {
      const deviceFilters = {
        status: { value: deviceStatusFilter.value },
        type: { value: deviceTypeFilter.value },
        location: { value: deviceLocationFilter.value },
        keyword: { 
          value: deviceKeywordFilter.value,
          condition: (itemValue, keyword) => {
            if (!keyword) return true
            const device = itemValue
            return device.name.toLowerCase().includes(keyword.toLowerCase()) || 
                   device.id.toLowerCase().includes(keyword.toLowerCase()) ||
                   device.type.toLowerCase().includes(keyword.toLowerCase())
          }
        }
      }
      return devices.value.filter(createFilterFunction(deviceFilters))
    })
    
    // 设备表格列配置
    const deviceColumns = [
      { title: '设备编号', dataIndex: 'id', key: 'id' },
      { title: '设备名称', dataIndex: 'name', key: 'name' },
      { title: '设备类型', dataIndex: 'type', key: 'type' },
      { title: '位置', dataIndex: 'location', key: 'location' },
      { title: '状态', key: 'status' },
      { title: '最后活跃时间', key: 'lastActive' },
      { title: '操作', key: 'action' }
    ]
    
    // 警告表格列配置
    const alertColumns = [
      { title: '警告级别', key: 'level' },
      { title: '警告信息', dataIndex: 'message', key: 'message' },
      { title: '警告类型', dataIndex: 'type', key: 'type' },
      { title: '相关设备', dataIndex: 'device', key: 'device' },
      { title: '发生时间', key: 'time' },
      { title: '状态', key: 'status' },
      { title: '操作', key: 'action' }
    ]
    
    // 格式化时间
    const formatDateTime = (timeStr) => {
      if (!timeStr || typeof timeStr !== 'string') return '--:--:--'
      
      try {
        const date = new Date(timeStr)
        if (isNaN(date.getTime())) return '--:--:--'
        
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`
      } catch (error) {
        console.error('日期格式化错误:', error)
        return '--:--:--'
      }
    }
    
    // 更新当前时间
    const updateCurrentDateTime = () => {
      currentDateTime.value = formatDateTime(new Date().toISOString())
    }
    
    // 获取传感器状态
    const getSensorStatus = (value, type) => {
      if (!value) return 'normal'
      const config = sensorStatusConfig[type]
      const numValue = parseFloat(value)
      
      if (numValue > config.high) return 'high'
      if (config.low && numValue < config.low) return 'low'
      return 'normal'
    }
    
    // 获取传感器状态文本
    const getSensorStatusText = (value, type) => {
      const status = getSensorStatus(value, type)
      const config = sensorStatusConfig[type]
      
      return status === 'high' ? config.highText :
             status === 'low' ? config.lowText :
             config.normalText
    }
    
    // 通用配置访问函数
    const getConfigValue = (config, key, property, defaultValue) => {
      return config[key]?.[property] || defaultValue
    }
    
    // 获取警告级别颜色
    const getAlertLevelColor = (level) => getConfigValue(alertLevelConfig, level, 'color', 'blue')
    
    // 获取警告级别文本
    const getAlertLevelText = (level) => getConfigValue(alertLevelConfig, level, 'text', '未知')
    
    // 获取状态颜色
    const getStatusColor = (status) => getConfigValue(alertStatusConfig, status, 'color', 'gray')
    
    // 获取状态文本
    const getStatusText = (status) => getConfigValue(alertStatusConfig, status, 'text', '未知')
    
    // 初始化图表
    const initChart = () => {
      if (trendChart.value) {
        chartInstance = echarts.init(trendChart.value)
        chartInstance.setOption({
          tooltip: { trigger: 'axis' },
          legend: { data: ['温度', '湿度', 'CO2浓度', '灰尘含量'] },
          grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
          xAxis: { type: 'category', boundaryGap: false, data: Array.from({ length: 24 }, (_, i) => `${i}:00`) },
          yAxis: [{ type: 'value' }],
          series: [
            { name: '温度', type: 'line', data: Array(24).fill().map(() => (Math.random() * 10 + 20).toFixed(1)) },
            { name: '湿度', type: 'line', data: Array(24).fill().map(() => (Math.random() * 30 + 50).toFixed(1)) },
            { name: 'CO2浓度', type: 'line', data: Array(24).fill().map(() => Math.floor(Math.random() * 500 + 300)) },
            { name: '灰尘含量', type: 'line', data: Array(24).fill().map(() => Math.floor(Math.random() * 50 + 20)) }
          ]
        })
      }
    }
    
    // 设备操作    
    const showDeviceDetail = (device) => {
      selectedDevice.value = device
      deviceModalVisible.value = true
    }
    
    // 应用筛选
    const applyFilters = () => {
      // 筛选功能已通过计算属性自动处理
    }
    
    // 重置筛选
    const resetFilters = () => {
      alertFilter.value = 'all'
      alertStatusFilter.value = 'all'
      alertDeviceFilter.value = 'all'
      dateRangeFilter.value = null
      keywordFilter.value = ''
    }
    
    // 应用设备筛选
    const applyDeviceFilters = () => {
      // 筛选功能已通过计算属性自动处理
    }
    
    // 重置设备筛选
    const resetDeviceFilters = () => {
      deviceStatusFilter.value = 'all'
      deviceTypeFilter.value = 'all'
      deviceLocationFilter.value = ''
      deviceKeywordFilter.value = ''
    }
    
    // 警告操作
    const showAlertDetail = (alert) => {
      selectedAlert.value = alert
      alertModalVisible.value = true
    }
    
    const confirmAlertHandle = () => {
      if (selectedAlert.value?.warning_status === 'handled') {
        alertModalVisible.value = false
        return
      }
      
      const alertIndex = alerts.value.findIndex(a => a.id === selectedAlert.value.id)
      if (alertIndex !== -1) {
        const updatedAlerts = [...alerts.value]
        updatedAlerts[alertIndex] = {
          ...updatedAlerts[alertIndex],
          warning_status: 'handled',
          handled_at: new Date().toISOString(),
          handle_remark: alertHandleRemark.value
        }
        
        store.commit('iotData/SET_ALERTS', updatedAlerts)
        selectedAlert.value = updatedAlerts[alertIndex]
        
        store.dispatch('showNotification', { message: '警告处理成功', type: 'success' })
      }
      
      alertModalVisible.value = false
      alertHandleRemark.value = ''
    }
    
    // 生命周期
    onMounted(async () => {
      // 初始化图表
      initChart()
      
      // 启动时间更新
      updateCurrentDateTime()
      datetimeTimer = setInterval(updateCurrentDateTime, 1000)
      
      // 加载数据
      await Promise.all([
        store.dispatch('iotData/fetchDevices'),
        store.dispatch('iotData/fetchAlerts')
      ])
      
      // 监听窗口大小变化
      window.addEventListener('resize', () => chartInstance?.resize())
    })
    

    
    return {
      activeTab,
      sensors,
      realTimeData,
      devices,
      alerts,
      filteredAlerts,
      advancedFilteredAlerts,
      filteredDevices,
      alertFilter,
      alertStatusFilter,
      alertDeviceFilter,
      dateRangeFilter,
      keywordFilter,
      deviceStatusFilter,
      deviceTypeFilter,
      deviceLocationFilter,
      deviceKeywordFilter,
      deviceColumns,
      alertColumns,
      trendChart,
      alertModalVisible,
      selectedAlert,
      alertHandleRemark,
      deviceModalVisible,
      selectedDevice,
      currentDateTime,
      formatDateTime,
      getSensorStatus,
      getSensorStatusText,
      getAlertLevelColor,
      getAlertLevelText,
      getStatusColor,
      getStatusText,
      showDeviceDetail,
      showAlertDetail,
      confirmAlertHandle,
      applyFilters,
      resetFilters,
      applyDeviceFilters,
      resetDeviceFilters
    }
  }
}
</script>

<style scoped>
.iot-monitor {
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

.datetime {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--bg-white);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
}

.datetime .label {
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  font-weight: 500;
}

.datetime .value {
  color: var(--primary-color);
  font-size: var(--font-size-md);
  font-weight: 600;
}

.sensor-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-xl);
}

.sensor-card {
  background-color: var(--bg-white);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: var(--spacing-lg);
  box-shadow: var(--shadow-sm);
  transition: all 0.2s;
}

.sensor-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.sensor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
  padding-bottom: var(--spacing-sm);
  border-bottom: 1px solid var(--border-color);
}

.sensor-name {
  font-size: var(--font-size-md);
  color: var(--text-primary);
  font-weight: 500;
}

.sensor-unit {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.sensor-value {
  font-size: 36px;
  font-weight: 600;
  text-align: center;
  color: var(--primary-color);
  margin-bottom: var(--spacing-sm);
}

.sensor-status {
  display: inline-block;
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--radius-sm);
  font-size: var(--font-size-sm);
  font-weight: 500;
  background-color: var(--bg-light);
}

.sensor-status.normal {
  background-color: rgba(46, 139, 87, 0.1);
  color: var(--success-color);
}

.sensor-status.high {
  background-color: rgba(199, 44, 65, 0.1);
  color: var(--error-color);
}

.sensor-status.low {
  background-color: rgba(212, 160, 23, 0.1);
  color: var(--warning-color);
}

.chart-wrap {
  margin-top: var(--spacing-md);
}

.chart-card {
  background-color: var(--bg-white);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-color);
}

.table-wrap {
  background-color: var(--bg-white);
  border-radius: var(--radius-md);
  padding: var(--spacing-lg);
  box-shadow: var(--shadow-sm);
  margin-top: var(--spacing-md);
  border: 1px solid var(--border-color);
}

.filter-controls {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  background-color: var(--bg-light);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  margin-bottom: var(--spacing-lg);
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.filter-group label {
  font-weight: 500;
  color: var(--text-primary);
  font-size: var(--font-size-sm);
  white-space: nowrap;
}

.filter-actions {
  margin-left: auto;
  display: flex;
  gap: var(--spacing-sm);
}

.detail-panel {
  font-size: var(--font-size-md);
}

.detail-panel p {
  margin-bottom: var(--spacing-sm);
  line-height: 1.6;
}

.detail-panel strong {
  color: var(--text-secondary);
  font-weight: 500;
  font-size: var(--font-size-sm);
}

:deep(.view-detail-link) {
  color: var(--primary-color) !important;
  cursor: pointer !important;
  font-size: var(--font-size-sm);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--radius-md);
  transition: all 0.2s;
}

:deep(.view-detail-link:hover) {
  color: var(--primary-dark) !important;
  text-decoration: underline;
  background-color: rgba(26, 95, 122, 0.1);
}

.no-data {
  text-align: center;
  padding: 80px 20px;
  color: var(--text-secondary);
  border: 2px dashed var(--border-color);
  border-radius: var(--radius-md);
  margin: 20px 0;
  background-color: var(--bg-light);
}

@media (max-width: 768px) {
  .iot-monitor {
    padding: var(--spacing-md);
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-sm);
  }
  
  .filter-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-group {
    justify-content: space-between;
  }
  
  .filter-actions {
    margin-left: 0;
    display: flex;
    justify-content: center;
  }
  
  .sensor-grid {
    grid-template-columns: 1fr;
    gap: var(--spacing-md);
  }
  
  .sensor-value {
    font-size: 28px;
  }
}

@media (max-width: 480px) {
  .sensor-value {
    font-size: 24px;
  }
  
  .no-data {
    padding: 60px 16px;
  }
}
</style>