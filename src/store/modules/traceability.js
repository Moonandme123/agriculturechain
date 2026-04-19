export default {
  namespaced: true,
  state: {
    traceRecords: {},
    products: [],
    blockchainStatus: 'connected'
  },
  mutations: {
    SET_TRACE_RECORDS(state, { traceCode, records }) {
      state.traceRecords[traceCode] = records
    },
    SET_PRODUCTS(state, products) {
      state.products = products
    },
    SET_BLOCKCHAIN_STATUS(state, status) {
      state.blockchainStatus = status
    },
    ADD_TRACE_RECORD(state, { traceCode, record }) {
      if (!state.traceRecords[traceCode]) {
        state.traceRecords[traceCode] = []
      }
      state.traceRecords[traceCode].push(record)
    }
  },
  actions: {
    async fetchTraceData({ commit }, traceCode) {
      try {
        // 模拟溯源数据
        const mockTraceRecords = [
          {
            stage: 'production',
            timestamp: new Date(Date.now() - 15 * 86400000).toISOString(),
            location: '山东省寿光市蔬菜基地',
            description: '种植完成，作物成熟',
            operator: '农户张三',
            data: {
              growthDays: 45,
              pesticidesUsed: '无农药',
              fertilizersUsed: '有机肥料'
            }
          },
          {
            stage: 'harvest',
            timestamp: new Date(Date.now() - 10 * 86400000).toISOString(),
            location: '山东省寿光市蔬菜基地',
            description: '采摘完成，进入初加工',
            operator: '采摘工人',
            data: {
              harvestTime: '08:00-10:00',
              initialWeight: '500kg',
              qualityCheck: '合格'
            }
          },
          {
            stage: 'storage',
            timestamp: new Date(Date.now() - 8 * 86400000).toISOString(),
            location: '北京市顺义区仓储中心',
            description: '入库存储',
            operator: '仓库管理员',
            data: {
              warehouse: 'A区-01',
              temperature: '22℃',
              humidity: '65%',
              storageTime: '预计5天'
            }
          },
          {
            stage: 'logistics',
            timestamp: new Date(Date.now() - 2 * 86400000).toISOString(),
            location: '北京市朝阳区配送中心',
            description: '出库配送中',
            operator: '物流配送员',
            data: {
              vehicleId: '京A12345',
              driverName: '张师傅',
              estimatedArrival: new Date(Date.now() + 86400000).toISOString()
            }
          },
          {
            stage: 'quality_inspection',
            timestamp: new Date(Date.now() - 1 * 86400000).toISOString(),
            location: '北京市朝阳区检测中心',
            description: '质量检测完成',
            operator: '质检员李四',
            data: {
              pesticideResidue: '未检出',
              freshness: '优',
              safetyLevel: 'A级'
            }
          }
        ]
        commit('SET_TRACE_RECORDS', { traceCode, records: mockTraceRecords })
        return mockTraceRecords
      } catch (error) {
        console.error('获取溯源数据失败', error)
        throw error
      }
    },
    async fetchProducts({ commit }) {
      try {
        // 模拟产品列表
        const mockProducts = [
          {
            id: 1,
            name: '有机西红柿',
            category: '蔬菜',
            traceCode: 'TRACEABC123',
            status: 'in_storage',
            productionDate: new Date(Date.now() - 15 * 86400000).toISOString(),
            shelfLife: '7天'
          },
          {
            id: 2,
            name: '绿色黄瓜',
            category: '蔬菜',
            traceCode: 'TRACEDEF456',
            status: 'in_transit',
            productionDate: new Date(Date.now() - 12 * 86400000).toISOString(),
            shelfLife: '5天'
          },
          {
            id: 3,
            name: '红富士苹果',
            category: '水果',
            traceCode: 'TRACEGHI789',
            status: 'delivered',
            productionDate: new Date(Date.now() - 20 * 86400000).toISOString(),
            shelfLife: '15天'
          }
        ]
        commit('SET_PRODUCTS', mockProducts)
      } catch (error) {
        console.error('获取产品列表失败', error)
      }
    },
    async uploadTraceData({ commit }, { productId, stage, data }) {
      try {
        // 模拟上传数据到区块链
        const traceCode = 'TRACE' + Math.random().toString(36).substr(2, 9).toUpperCase()
        const newRecord = {
          stage,
          timestamp: new Date().toISOString(),
          data,
          blockchainTxId: 'TX' + Date.now(),
          hash: '0x' + Math.random().toString(16).substr(2, 64)
        }
        commit('ADD_TRACE_RECORD', { traceCode, record: newRecord })
        return { success: true, traceCode, txId: newRecord.blockchainTxId }
      } catch (error) {
        console.error('上传溯源数据失败', error)
        throw error
      }
    },
    async checkBlockchainStatus({ commit }) {
      try {
        // 模拟检查区块链连接状态
        commit('SET_BLOCKCHAIN_STATUS', 'connected')
        return 'connected'
      } catch (error) {
        commit('SET_BLOCKCHAIN_STATUS', 'disconnected')
        throw error
      }
    }
  }
}