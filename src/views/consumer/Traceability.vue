<template>
  <div class="traceability page-container">
    <div class="page-header">
      <h2 class="page-title">农产品溯源查询</h2>
      <div class="page-description">扫码查看产品来源，确保食品安全</div>
    </div>
      <!-- 溯源码查询区域 -->
      <div class="query-section">
        <div class="query-form">
          <div class="form-row">
            <a-input
              v-model:value="traceCode"
              placeholder="请输入或扫描溯源码"
              allow-clear
              style="width: 320px; margin-right: 16px;"
            />
            <a-button type="primary" @click="queryTraceability" :loading="queryLoading">
              <search-outlined /> 查询溯源
            </a-button>
            <a-button @click="scanQRCode" type="dashed">
              <scan-outlined /> 扫描二维码
            </a-button>
          </div>
          <div class="query-tips">
            <info-circle-outlined /> 请在商品包装上找到溯源码，输入或扫描后可查询完整溯源信息
          </div>
        </div>
        
        <!-- 热门溯源商品 -->
        <div class="hot-products">
          <h3 class="hot-title">热门溯源商品</h3>
          <div class="hot-list">
            <div 
              v-for="product in hotProducts" 
              :key="product.id" 
              class="hot-item"
              @click="quickTrace(product.traceCode)"
            >
              <img :src="product.image" :alt="product.name">
              <div class="hot-info">
                <div class="hot-name">{{ product.name }}</div>
                <div class="hot-farm">{{ product.farmName }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 溯源结果展示 -->
      <div v-if="showResult" class="trace-result">
        <!-- 区块链状态 -->
        <div class="blockchain-status">
          <div class="status-icon" :class="{ valid: blockchainData?.valid }">
            <check-circle-outlined v-if="blockchainData?.valid" />
            <close-circle-outlined v-else />
          </div>
          <div class="status-info">
            <h4>区块链验证结果</h4>
            <p v-if="blockchainData?.valid">
              <span class="status-text valid">数据已上链验证，真实可信</span>
            </p>
            <p v-else>
              <span class="status-text invalid">数据未通过区块链验证</span>
            </p>
            <div class="blockchain-details">
              <span>区块高度：{{ blockchainData?.blockHeight || '-' }}</span>
              <span>时间戳：{{ formatTimestamp(blockchainData?.timestamp) }}</span>
              <span>交易哈希：{{ truncateHash(blockchainData?.transactionHash) }}</span>
            </div>
          </div>
        </div>
        
        <!-- 产品信息卡片 -->
        <a-card class="product-card">
          <div class="product-info">
            <div class="product-image">
              <img :src="traceData?.productInfo?.imageUrl" :alt="traceData?.productInfo?.name" />
            </div>
            <div class="product-details">
              <h2 class="product-name">{{ traceData?.productInfo?.name }}</h2>
              <div class="product-basic-info">
                <div class="info-item">
                  <span class="label">溯源码：</span>
                  <span class="value">{{ traceData?.traceCode }}</span>
                </div>
                <div class="info-item">
                  <span class="label">批次号：</span>
                  <span class="value">{{ traceData?.batchNumber }}</span>
                </div>
                <div class="info-item">
                  <span class="label">生产日期：</span>
                  <span class="value">{{ traceData?.productionDate }}</span>
                </div>
                <div class="info-item">
                  <span class="label">保质期：</span>
                  <span class="value">{{ traceData?.shelfLife }}</span>
                </div>
                <div class="info-item">
                  <span class="label">生产标准：</span>
                  <span class="value">{{ traceData?.standards }}</span>
                </div>
              </div>
              
              <div class="product-farm">
                <h3>生产信息</h3>
                <div class="farm-details">
                  <div class="info-item">
                    <span class="label">农场名称：</span>
                    <span class="value">{{ traceData?.farmInfo?.name }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">农场地址：</span>
                    <span class="value">{{ traceData?.farmInfo?.address }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">联系人：</span>
                    <span class="value">{{ traceData?.farmInfo?.contactPerson }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">联系方式：</span>
                    <span class="value">{{ traceData?.farmInfo?.contactPhone }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </a-card>
        
        <!-- 溯源时间轴 -->
        <a-card class="timeline-card">
          <h3 class="timeline-title">全生命周期溯源</h3>
          <a-timeline :items="timelineItems" mode="left" />
        </a-card>
        
        <!-- 环境数据图表 -->
        <a-card class="environment-card">
          <h3 class="environment-title">仓储环境监测数据</h3>
          <div class="chart-container">
            <div 
              v-for="(chart, index) in environmentCharts" 
              :key="index" 
              class="chart-item"
            >
              <h4 class="chart-title">{{ chart.title }}</h4>
              <div 
                :ref="el => chartRefs[index] = el" 
                class="chart"
                :style="{ width: '100%', height: '300px' }"
              ></div>
            </div>
          </div>
        </a-card>
        
        <!-- 质检报告 -->
        <a-card class="inspection-card">
          <h3 class="inspection-title">质检报告</h3>
          <div class="inspection-content">
            <div class="inspection-info">
              <div class="info-item">
                <span class="label">检测机构：</span>
                <span class="value">{{ traceData?.inspectionReport?.institution }}</span>
              </div>
              <div class="info-item">
                <span class="label">检测日期：</span>
                <span class="value">{{ traceData?.inspectionReport?.date }}</span>
              </div>
              <div class="info-item">
                <span class="label">报告编号：</span>
                <span class="value">{{ traceData?.inspectionReport?.reportNumber }}</span>
              </div>
            </div>
            
            <div class="inspection-results">
              <a-table 
                :columns="inspectionColumns" 
                :data-source="traceData?.inspectionReport?.items" 
                pagination="false"
                row-key="itemName"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.dataIndex === 'result'">
                    <span :class="{ 'pass': record.result === '合格', 'fail': record.result === '不合格' }">
                      {{ record.result }}
                    </span>
                  </template>
                </template>
              </a-table>
            </div>
            
            <div class="inspection-actions">
              <a-button @click="viewFullReport" type="primary">查看完整报告</a-button>
              <a-button @click="downloadReport">下载PDF报告</a-button>
            </div>
          </div>
        </a-card>
        
        <!-- 物流信息 -->
        <a-card class="logistics-card">
          <h3 class="logistics-title">物流配送信息</h3>
          <div class="logistics-content">
            <div class="logistics-info">
              <div class="info-item">
                <span class="label">物流公司：</span>
                <span class="value">{{ traceData?.logisticsInfo?.company }}</span>
              </div>
              <div class="info-item">
                <span class="label">运单号：</span>
                <span class="value">{{ traceData?.logisticsInfo?.trackingNumber }}</span>
              </div>
              <div class="info-item">
                <span class="label">配送方式：</span>
                <span class="value">{{ traceData?.logisticsInfo?.deliveryMethod }}</span>
              </div>
            </div>
            
            <div class="logistics-timeline">
              <a-timeline :items="logisticsItems" />
            </div>
          </div>
        </a-card>
        
        <!-- 操作按钮 -->
        <div class="action-buttons">
          <a-button type="primary" @click="shareTraceability">
            <share-alt-outlined /> 分享溯源信息
          </a-button>
          <a-button @click="printTraceability">
            <printer-outlined /> 打印溯源报告
          </a-button>
          <a-button @click="verifyAuthenticity">
            <key-outlined /> 真伪验证
          </a-button>
        </div>
      </div>
      
      <!-- 无结果提示 -->
      <div v-if="showNoResult" class="no-result">
        <close-circle-outlined class="no-result-icon" />
        <h3>未找到溯源信息</h3>
        <p>请检查溯源码是否正确，或联系客服获取帮助</p>
      </div>
      
      <!-- 溯源码扫描对话框 -->
      <a-modal
        v-model:open="scanModalVisible"
        title="扫描溯源码"
        width="800px"
        footer=""
        destroyOnClose
      >
        <div class="scan-modal-content">
          <div class="scan-area">
            <div id="qr-scanner" ref="qrScannerRef" class="qr-scanner"></div>
            <div class="scan-tips">
              将溯源码对准扫描框进行扫描
            </div>
          </div>
          <div class="scan-buttons">
            <a-button type="primary" @click="startScanner">开始扫描</a-button>
            <a-button @click="stopScanner">停止扫描</a-button>
            <a-button @click="scanModalVisible = false">取消</a-button>
          </div>
        </div>
      </a-modal>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useStore } from 'vuex'
import * as echarts from 'echarts'
import { 
  SearchOutlined, 
  ScanOutlined, 
  InfoCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ShareAltOutlined,
  PrinterOutlined,
  KeyOutlined
} from '@ant-design/icons-vue'

export default {
  name: 'Traceability',
  components: {
    SearchOutlined,
    ScanOutlined,
    InfoCircleOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    ShareAltOutlined,
    PrinterOutlined,
    KeyOutlined
  },
  setup() {
    const store = useStore()
    const traceCode = ref('')
    const queryLoading = ref(false)
    const showResult = ref(false)
    const showNoResult = ref(false)
    const scanModalVisible = ref(false)
    const qrScannerRef = ref(null)
    const chartRefs = reactive([])
    let scanner = null
    let chartInstances = []
    
    // 区块链数据
    const blockchainData = ref({
      valid: true,
      blockHeight: 123456,
      timestamp: Date.now() - 86400000, // 1天前
      transactionHash: '0x1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0t'
    })
    
    // 溯源数据
    const traceData = ref(null)
    
    // 热门溯源商品
    const hotProducts = ref([
      {
        id: '1',
        name: '有机西红柿',
        farmName: '绿源农场',
        image: 'https://via.placeholder.com/120x120?text=西红柿',
        traceCode: 'TRC20231120001'
      },
      {
        id: '2',
        name: '红富士苹果',
        farmName: '苹果之乡农场',
        image: 'https://via.placeholder.com/120x120?text=苹果',
        traceCode: 'TRC20231120002'
      },
      {
        id: '3',
        name: '农家土鸡蛋',
        farmName: '土鸡养殖场',
        image: '/pictures/egg.png',
        traceCode: 'TRC20231120003'
      },
      {
        id: '4',
        name: '东北大米',
        farmName: '东北水稻种植基地',
        image: 'https://via.placeholder.com/120x120?text=大米',
        traceCode: 'TRC20231120004'
      }
    ])
    
    // 环境图表配置
    const environmentCharts = ref([
      { title: '温度变化趋势', key: 'temperature' },
      { title: '湿度变化趋势', key: 'humidity' },
      { title: '气体浓度变化', key: 'gasConcentration' }
    ])
    
    // 质检报告表格列配置
    const inspectionColumns = [
      {
        title: '检测项目',
        dataIndex: 'itemName',
        key: 'itemName'
      },
      {
        title: '标准值',
        dataIndex: 'standardValue',
        key: 'standardValue'
      },
      {
        title: '实测值',
        dataIndex: 'actualValue',
        key: 'actualValue'
      },
      {
        title: '结果',
        dataIndex: 'result',
        key: 'result'
      }
    ]
    
    // 计算属性 - 时间轴数据
    const timelineItems = computed(() => {
      if (!traceData.value) return []
      
      return [
        {
          color: '#52c41a',
          children: [
            { color: '#52c41a', label: '种植', children: [] }
          ],
          icon: 'check-circle-outlined',
          content: `
            <h4>种植阶段</h4>
            <p>种植时间：${traceData.value.plantingTime}</p>
            <p>种植区域：${traceData.value.plantingArea}</p>
            <p>种植方式：${traceData.value.plantingMethod}</p>
            <p>生长周期：${traceData.value.growthCycle}</p>
          `,
          timestamp: traceData.value.plantingTime
        },
        {
          color: '#1890ff',
          children: [
            { color: '#1890ff', label: '采摘', children: [] }
          ],
          icon: 'check-circle-outlined',
          content: `
            <h4>采摘阶段</h4>
            <p>采摘时间：${traceData.value.harvestTime}</p>
            <p>采摘方式：${traceData.value.harvestMethod}</p>
            <p>品质等级：${traceData.value.qualityGrade}</p>
          `,
          timestamp: traceData.value.harvestTime
        },
        {
          color: '#faad14',
          children: [
            { color: '#faad14', label: '仓储', children: [] }
          ],
          icon: 'check-circle-outlined',
          content: `
            <h4>仓储阶段</h4>
            <p>入库时间：${traceData.value.storageTime}</p>
            <p>仓储位置：${traceData.value.storageLocation}</p>
            <p>存储条件：${traceData.value.storageCondition}</p>
          `,
          timestamp: traceData.value.storageTime
        },
        {
          color: '#722ed1',
          children: [
            { color: '#722ed1', label: '物流', children: [] }
          ],
          icon: 'check-circle-outlined',
          content: `
            <h4>物流阶段</h4>
            <p>发货时间：${traceData.value.shippingTime}</p>
            <p>物流公司：${traceData.value.logisticsInfo?.company}</p>
            <p>运单号：${traceData.value.logisticsInfo?.trackingNumber}</p>
          `,
          timestamp: traceData.value.shippingTime
        },
        {
          color: '#f5222d',
          children: [
            { color: '#f5222d', label: '销售', children: [] }
          ],
          icon: 'check-circle-outlined',
          content: `
            <h4>销售阶段</h4>
            <p>上架时间：${traceData.value.salesTime}</p>
            <p>销售渠道：${traceData.value.salesChannel}</p>
            <p>销售状态：${traceData.value.salesStatus}</p>
          `,
          timestamp: traceData.value.salesTime
        }
      ]
    })
    
    // 计算属性 - 物流时间轴数据
    const logisticsItems = computed(() => {
      if (!traceData.value?.logisticsInfo?.timeline) return []
      
      return traceData.value.logisticsInfo.timeline.map(item => ({
        color: item.status === '完成' ? '#52c41a' : '#1890ff',
        content: `
          <div>
            <h4>${item.description}</h4>
            <p>${item.location}</p>
            <p>${item.time}</p>
          </div>
        `,
        timestamp: item.time
      }))
    })
    
    // 方法
    const queryTraceability = async () => {
      if (!traceCode.value.trim()) {
        store.dispatch('showNotification', {
          message: '请输入溯源码',
          type: 'warning'
        })
        return
      }
      
      queryLoading.value = true
      showResult.value = false
      showNoResult.value = false
      
      try {
        // 模拟API请求
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // 根据不同的溯源码返回不同的模拟数据
        if (traceCode.value.startsWith('TRC')) {
          // 模拟成功数据
          traceData.value = generateMockTraceData(traceCode.value)
          showResult.value = true
          
          // 初始化图表
          await nextTick()
          initEnvironmentCharts()
        } else {
          // 模拟无结果
          showNoResult.value = true
        }
      } catch (error) {
        store.dispatch('showNotification', {
          message: '查询失败，请重试',
          type: 'error'
        })
      } finally {
        queryLoading.value = false
      }
    }
    
    const quickTrace = (code) => {
      traceCode.value = code
      queryTraceability()
    }
    
    const scanQRCode = () => {
      scanModalVisible.value = true
    }
    
    const startScanner = () => {
      // 实际项目中应该使用真实的二维码扫描库
      store.dispatch('showNotification', {
        message: '扫描功能需要在实际环境中集成扫描库',
        type: 'info'
      })
      
      // 模拟扫描结果
      setTimeout(() => {
        traceCode.value = 'TRC20231120001'
        scanModalVisible.value = false
        queryTraceability()
      }, 2000)
    }
    
    const stopScanner = () => {
      store.dispatch('showNotification', {
        message: '已停止扫描',
        type: 'info'
      })
    }
    
    const initEnvironmentCharts = () => {
      // 销毁现有图表实例
      chartInstances.forEach(instance => {
        instance.dispose()
      })
      chartInstances = []
      
      // 创建新的图表实例
      chartRefs.forEach((el, index) => {
        if (el) {
          const chart = echarts.init(el)
          chartInstances.push(chart)
          
          // 准备图表数据
          const chartData = environmentCharts.value[index]
          let option = {}
          
          switch (chartData.key) {
            case 'temperature':
              option = {
                tooltip: {
                  trigger: 'axis',
                  axisPointer: {
                    type: 'cross',
                    label: {
                      backgroundColor: '#6a7985'
                    }
                  }
                },
                legend: {
                  data: ['温度']
                },
                grid: {
                  left: '3%',
                  right: '4%',
                  bottom: '3%',
                  containLabel: true
                },
                xAxis: {
                  type: 'category',
                  boundaryGap: false,
                  data: ['0时', '2时', '4时', '6时', '8时', '10时', '12时', '14时', '16时', '18时', '20时', '22时']
                },
                yAxis: {
                  type: 'value',
                  name: '温度(℃)',
                  min: 0,
                  max: 30
                },
                series: [
                  {
                    name: '温度',
                    type: 'line',
                    stack: 'Total',
                    areaStyle: {},
                    emphasis: {
                      focus: 'series'
                    },
                    data: [15, 14, 13, 12, 14, 18, 22, 24, 22, 19, 17, 16],
                    lineStyle: {
                      color: '#ff7875'
                    },
                    areaStyle: {
                      color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(255, 120, 117, 0.3)' },
                        { offset: 1, color: 'rgba(255, 120, 117, 0.1)' }
                      ])
                    }
                  }
                ]
              }
              break
            case 'humidity':
              option = {
                tooltip: {
                  trigger: 'axis',
                  axisPointer: {
                    type: 'cross',
                    label: {
                      backgroundColor: '#6a7985'
                    }
                  }
                },
                legend: {
                  data: ['湿度']
                },
                grid: {
                  left: '3%',
                  right: '4%',
                  bottom: '3%',
                  containLabel: true
                },
                xAxis: {
                  type: 'category',
                  boundaryGap: false,
                  data: ['0时', '2时', '4时', '6时', '8时', '10时', '12时', '14时', '16时', '18时', '20时', '22时']
                },
                yAxis: {
                  type: 'value',
                  name: '湿度(%)',
                  min: 0,
                  max: 100
                },
                series: [
                  {
                    name: '湿度',
                    type: 'line',
                    stack: 'Total',
                    areaStyle: {},
                    emphasis: {
                      focus: 'series'
                    },
                    data: [65, 68, 70, 72, 70, 65, 60, 58, 62, 65, 68, 67],
                    lineStyle: {
                      color: '#40a9ff'
                    },
                    areaStyle: {
                      color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(64, 169, 255, 0.3)' },
                        { offset: 1, color: 'rgba(64, 169, 255, 0.1)' }
                      ])
                    }
                  }
                ]
              }
              break
            case 'gasConcentration':
              option = {
                tooltip: {
                  trigger: 'axis',
                  axisPointer: {
                    type: 'cross',
                    label: {
                      backgroundColor: '#6a7985'
                    }
                  }
                },
                legend: {
                  data: ['CO2浓度']
                },
                grid: {
                  left: '3%',
                  right: '4%',
                  bottom: '3%',
                  containLabel: true
                },
                xAxis: {
                  type: 'category',
                  boundaryGap: false,
                  data: ['0时', '2时', '4时', '6时', '8时', '10时', '12时', '14时', '16时', '18时', '20时', '22时']
                },
                yAxis: {
                  type: 'value',
                  name: 'CO2(ppm)',
                  min: 300,
                  max: 1000
                },
                series: [
                  {
                    name: 'CO2浓度',
                    type: 'line',
                    stack: 'Total',
                    areaStyle: {},
                    emphasis: {
                      focus: 'series'
                    },
                    data: [450, 480, 500, 520, 550, 600, 650, 620, 580, 540, 500, 480],
                    lineStyle: {
                      color: '#73d13d'
                    },
                    areaStyle: {
                      color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(115, 209, 61, 0.3)' },
                        { offset: 1, color: 'rgba(115, 209, 61, 0.1)' }
                      ])
                    }
                  }
                ]
              }
              break
          }
          
          chart.setOption(option)
        }
      })
    }
    
    const viewFullReport = () => {
      store.dispatch('showNotification', {
        message: '正在加载完整报告',
        type: 'info'
      })
      // 实际项目中应该打开完整报告PDF或页面
    }
    
    const downloadReport = () => {
      store.dispatch('showNotification', {
        message: '报告下载中...',
        type: 'success'
      })
      // 实际项目中应该触发文件下载
    }
    
    const shareTraceability = () => {
      store.dispatch('showNotification', {
        message: '分享功能已触发',
        type: 'info'
      })
      // 实际项目中应该实现分享功能
    }
    
    const printTraceability = () => {
      window.print()
    }
    
    const verifyAuthenticity = () => {
      store.dispatch('showNotification', {
        message: '正在验证真伪...',
        type: 'info'
      })
      
      // 模拟真伪验证
      setTimeout(() => {
        if (blockchainData.value.valid) {
          store.dispatch('showNotification', {
            message: '验证成功！商品为正品',
            type: 'success'
          })
        } else {
          store.dispatch('showNotification', {
            message: '验证失败！商品信息异常',
            type: 'error'
          })
        }
      }, 1000)
    }
    
    const formatTimestamp = (timestamp) => {
      if (!timestamp) return '-'
      const date = new Date(timestamp)
      return date.toLocaleString('zh-CN')
    }
    
    const truncateHash = (hash) => {
      if (!hash || hash.length <= 12) return hash || '-'
      return hash.slice(0, 6) + '...' + hash.slice(-6)
    }
    
    const generateMockTraceData = (traceCode) => {
      const now = new Date()
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000)
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)
      
      return {
        traceCode: traceCode,
        batchNumber: 'BATCH' + traceCode.slice(-6),
        productionDate: oneWeekAgo.toLocaleDateString('zh-CN'),
        shelfLife: '7天',
        standards: 'GB 2762-2017',
        plantingTime: new Date(now.getTime() - 40 * 24 * 60 * 60 * 1000).toLocaleDateString('zh-CN'),
        plantingArea: 'A区01号田',
        plantingMethod: '有机种植',
        growthCycle: '40天',
        harvestTime: oneWeekAgo.toLocaleDateString('zh-CN'),
        harvestMethod: '人工采摘',
        qualityGrade: '一级',
        storageTime: new Date(oneWeekAgo.getTime() + 2 * 60 * 60 * 1000).toLocaleString('zh-CN'),
        storageLocation: '仓储中心A库05号仓位',
        storageCondition: '温度 10-15℃，湿度 65-75%',
        shippingTime: oneDayAgo.toLocaleString('zh-CN'),
        salesTime: new Date(oneDayAgo.getTime() + 12 * 60 * 60 * 1000).toLocaleString('zh-CN'),
        salesChannel: '社区团购',
        salesStatus: '在售',
        productInfo: {
          name: '有机西红柿',
          imageUrl: 'https://via.placeholder.com/400x300?text=西红柿',
          description: '农场直供，无农药，自然成熟，酸甜可口，富含维生素C'
        },
        farmInfo: {
          name: '绿源农场',
          address: '北京市顺义区牛栏山镇',
          contactPerson: '张经理',
          contactPhone: '138****1234'
        },
        inspectionReport: {
          institution: '国家农产品质量检测中心',
          date: threeDaysAgo.toLocaleDateString('zh-CN'),
          reportNumber: 'INS' + traceCode.slice(-6),
          items: [
            {
              itemName: '农药残留',
              standardValue: '≤0.01mg/kg',
              actualValue: '未检出',
              result: '合格'
            },
            {
              itemName: '重金属含量',
              standardValue: '≤0.1mg/kg',
              actualValue: '0.02mg/kg',
              result: '合格'
            },
            {
              itemName: '维生素C含量',
              standardValue: '≥10mg/100g',
              actualValue: '15.2mg/100g',
              result: '合格'
            },
            {
              itemName: '可溶性固形物',
              standardValue: '≥5%',
              actualValue: '6.8%',
              result: '合格'
            }
          ]
        },
        logisticsInfo: {
          company: '绿源物流',
          trackingNumber: 'LOG' + traceCode.slice(-6),
          deliveryMethod: '冷链运输',
          timeline: [
            {
              time: oneDayAgo.toLocaleString('zh-CN'),
              location: '北京市顺义区绿源农场',
              description: '商品已出库，准备发货',
              status: '完成'
            },
            {
              time: new Date(oneDayAgo.getTime() + 4 * 60 * 60 * 1000).toLocaleString('zh-CN'),
              location: '北京市顺义区物流中心',
              description: '商品已到达分拣中心',
              status: '完成'
            },
            {
              time: new Date(oneDayAgo.getTime() + 8 * 60 * 60 * 1000).toLocaleString('zh-CN'),
              location: '北京市朝阳区配送站',
              description: '商品已到达配送站，等待配送',
              status: '完成'
            },
            {
              time: new Date(oneDayAgo.getTime() + 12 * 60 * 60 * 1000).toLocaleString('zh-CN'),
              location: '北京市朝阳区某某小区',
              description: '商品已送达，请签收',
              status: '完成'
            }
          ]
        },
        environmentData: {
          temperature: [15, 14, 13, 12, 14, 18, 22, 24, 22, 19, 17, 16],
          humidity: [65, 68, 70, 72, 70, 65, 60, 58, 62, 65, 68, 67],
          gasConcentration: [450, 480, 500, 520, 550, 600, 650, 620, 580, 540, 500, 480]
        }
      }
    }
    
    // 处理窗口大小变化
    const handleResize = () => {
      chartInstances.forEach(instance => {
        instance.resize()
      })
    }
    
    onMounted(() => {
      window.addEventListener('resize', handleResize)
    })
    
    onUnmounted(() => {
      window.removeEventListener('resize', handleResize)
      // 销毁图表实例
      chartInstances.forEach(instance => {
        instance.dispose()
      })
    })
    
    return {
      traceCode,
      queryLoading,
      showResult,
      showNoResult,
      scanModalVisible,
      qrScannerRef,
      chartRefs,
      blockchainData,
      traceData,
      hotProducts,
      environmentCharts,
      inspectionColumns,
      timelineItems,
      logisticsItems,
      queryTraceability,
      quickTrace,
      scanQRCode,
      startScanner,
      stopScanner,
      viewFullReport,
      downloadReport,
      shareTraceability,
      printTraceability,
      verifyAuthenticity,
      formatTimestamp,
      truncateHash
    }
  }
}
</script>

<style scoped>
.traceability {
  padding: 20px;
}

/* 查询区域 */
.query-section {
  margin-bottom: 32px;
}

.query-form {
  background-color: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
}

.form-row {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 12px;
}

.query-tips {
  font-size: 14px;
  color: #52c41a;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 热门商品 */
.hot-products {
  margin-bottom: 24px;
}

.hot-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #333;
}

.hot-list {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.hot-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background-color: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 200px;
}

.hot-item:hover {
  border-color: #1890ff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.1);
}

.hot-item img {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
}

.hot-info {
  flex: 1;
  min-width: 0;
}

.hot-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hot-farm {
  font-size: 14px;
  color: #666;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 区块链状态 */
.blockchain-status {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  background-color: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 8px;
  padding: 16px 24px;
  margin-bottom: 24px;
}

.status-icon {
  font-size: 48px;
  color: #52c41a;
  flex-shrink: 0;
}

.status-icon.valid {
  color: #52c41a;
}

.status-icon.invalid {
  color: #ff4d4f;
}

.status-info h4 {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.status-text {
  font-size: 16px;
  font-weight: 500;
}

.status-text.valid {
  color: #52c41a;
}

.status-text.invalid {
  color: #ff4d4f;
}

.blockchain-details {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
  margin-top: 12px;
  font-size: 14px;
  color: #666;
}

/* 产品信息卡片 */
.product-card {
  margin-bottom: 24px;
}

.product-info {
  display: flex;
  gap: 24px;
}

.product-image {
  width: 300px;
  height: 250px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-details {
  flex: 1;
}

.product-name {
  margin: 0 0 20px 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.product-basic-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 12px 24px;
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid #f0f0f0;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.info-item .label {
  font-size: 14px;
  color: #666;
  min-width: 80px;
}

.info-item .value {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.product-farm h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.farm-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 12px 24px;
}

/* 时间轴卡片 */
.timeline-card,
.environment-card,
.inspection-card,
.logistics-card {
  margin-bottom: 24px;
}

.timeline-title,
.environment-title,
.inspection-title,
.logistics-title {
  margin: 0 0 24px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  text-align: center;
}

/* 环境图表 */
.chart-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 24px;
}

.chart-item {
  background-color: #fafafa;
  border-radius: 8px;
  padding: 16px;
}

.chart-title {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 500;
  color: #333;
  text-align: center;
}

.chart {
  width: 100%;
  height: 300px;
}

/* 质检报告 */
.inspection-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.inspection-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 12px 24px;
  background-color: #fafafa;
  padding: 16px;
  border-radius: 8px;
}

.inspection-results {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
}

.inspection-results .ant-table {
  margin-bottom: 0;
}

.inspection-results .pass {
  color: #52c41a;
}

.inspection-results .fail {
  color: #ff4d4f;
}

.inspection-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
}

/* 物流信息 */
.logistics-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.logistics-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 12px 24px;
  background-color: #fafafa;
  padding: 16px;
  border-radius: 8px;
}

.logistics-timeline {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 16px;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 32px;
}

/* 无结果提示 */
.no-result {
  text-align: center;
  padding: 60px 20px;
  background-color: #fafafa;
  border-radius: 8px;
}

.no-result-icon {
  font-size: 64px;
  color: #ff4d4f;
  margin-bottom: 16px;
}

.no-result h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  color: #333;
}

.no-result p {
  margin: 0;
  font-size: 14px;
  color: #666;
}

/* 扫描对话框 */
.scan-modal-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.scan-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.qr-scanner {
  width: 600px;
  height: 400px;
  background-color: #f0f0f0;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
}

.scan-tips {
  font-size: 14px;
  color: #666;
}

.scan-buttons {
  display: flex;
  gap: 12px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .form-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .form-row .a-input {
    width: 100% !important;
    margin-right: 0 !important;
  }
  
  .hot-list {
    justify-content: center;
  }
  
  .hot-item {
    min-width: 100%;
    max-width: 400px;
  }
  
  .blockchain-status {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .blockchain-details {
    justify-content: center;
  }
  
  .product-info {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .product-image {
    width: 100%;
    max-width: 300px;
  }
  
  .product-basic-info,
  .farm-details,
  .inspection-info,
  .logistics-info {
    grid-template-columns: 1fr;
  }
  
  .chart-container {
    grid-template-columns: 1fr;
  }
  
  .qr-scanner {
    width: 100%;
    height: 300px;
  }
  
  .action-buttons {
    flex-wrap: wrap;
  }
}
</style>