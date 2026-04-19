export default {
  namespaced: true,
  state: {
    agriculturalSupplies: [],
    categories: [
      { id: 1, name: '种子', icon: '🌱' },
      { id: 2, name: '肥料', icon: '🌿' },
      { id: 3, name: '农药', icon: '🧪' },
      { id: 4, name: '农具', icon: '🔧' },
      { id: 5, name: '农膜', icon: '🏗️' },
      { id: 6, name: '其他', icon: '📦' }
    ],
    suppliers: [],
    stockRecords: [],
    useRecords: [],
    statistics: null,
    blockchainRecords: [],
    blockchainConnected: true,
    networkId: 'nonglian-chain-001',
    networkName: '农链联盟链'
  },

  mutations: {
    SET_AGRICULTURAL_SUPPLIES(state, list) {
      state.agriculturalSupplies = list
    },
    SET_CATEGORIES(state, categories) {
      state.categories = categories
    },
    SET_SUPPLIERS(state, suppliers) {
      state.suppliers = suppliers
    },
    SET_STOCK_RECORDS(state, records) {
      state.stockRecords = records
    },
    SET_USE_RECORDS(state, records) {
      state.useRecords = records
    },
    SET_STATISTICS(state, stats) {
      state.statistics = stats
    },
    ADD_AGRICULTURAL_SUPPLY(state, item) {
      state.agriculturalSupplies.push(item)
    },
    UPDATE_AGRICULTURAL_SUPPLY(state, { id, updates }) {
      const index = state.agriculturalSupplies.findIndex(item => item.id === id)
      if (index !== -1) {
        state.agriculturalSupplies[index] = { ...state.agriculturalSupplies[index], ...updates }
      }
    },
    DELETE_AGRICULTURAL_SUPPLY(state, id) {
      state.agriculturalSupplies = state.agriculturalSupplies.filter(item => item.id !== id)
    },
    ADD_SUPPLIER(state, supplier) {
      state.suppliers.push(supplier)
    },
    UPDATE_SUPPLIER(state, { id, updates }) {
      const index = state.suppliers.findIndex(item => item.id === id)
      if (index !== -1) {
        state.suppliers[index] = { ...state.suppliers[index], ...updates }
      }
    },
    DELETE_SUPPLIER(state, id) {
      state.suppliers = state.suppliers.filter(item => item.id !== id)
    },
    ADD_STOCK_RECORD(state, record) {
      state.stockRecords.unshift(record)
    },
    ADD_USE_RECORD(state, record) {
      state.useRecords.unshift(record)
    },
    ADD_BLOCKCHAIN_RECORD(state, record) {
      state.blockchainRecords.unshift(record)
    },
    SET_BLOCKCHAIN_CONNECTED(state, connected) {
      state.blockchainConnected = connected
    }
  },

  actions: {
    generateHash(data) {
      const str = JSON.stringify(data) + Date.now()
      let hash = 0
      for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i)
        hash = ((hash << 5) - hash) + char
        hash = hash & hash
      }
      return '0x' + Math.abs(hash).toString(16).padStart(64, '0')
    },

    async fetchAgriculturalSupplies({ commit }) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500))
        
        const mockSupplies = [
          {
            id: 'AS001',
            name: '水稻种子 - 湘早籼45号',
            categoryId: 1,
            category: '种子',
            specification: '1kg/袋',
            supplierId: 1,
            supplier: '湖南种业有限公司',
            purchasePrice: 45.00,
            stockQuantity: 150,
            unit: '袋',
            minStock: 20,
            location: 'A区仓库-1号货架',
            purchaseDate: '2026-02-15',
            expiryDate: '2027-02-15',
            description: '高产优质早籼稻品种',
            createTime: '2026-02-15 10:30:00',
            blockchainHash: null,
            isOnChain: false
          },
          {
            id: 'AS002',
            name: '复合肥 - NPK 15-15-15',
            categoryId: 2,
            category: '肥料',
            specification: '50kg/袋',
            supplierId: 2,
            supplier: '湖北化肥集团',
            purchasePrice: 180.00,
            stockQuantity: 80,
            unit: '袋',
            minStock: 10,
            location: 'B区仓库-3号货架',
            purchaseDate: '2026-02-20',
            expiryDate: '2028-02-20',
            description: '通用型氮磷钾复合肥',
            createTime: '2026-02-20 14:20:00',
            blockchainHash: null,
            isOnChain: false
          },
          {
            id: 'AS003',
            name: '杀虫剂 - 氯氰菊酯',
            categoryId: 3,
            category: '农药',
            specification: '500ml/瓶',
            supplierId: 3,
            supplier: '江苏农药厂',
            purchasePrice: 35.00,
            stockQuantity: 25,
            unit: '瓶',
            minStock: 10,
            location: 'C区仓库-危险品柜',
            purchaseDate: '2026-02-25',
            expiryDate: '2027-02-25',
            description: '高效广谱杀虫剂',
            createTime: '2026-02-25 09:15:00',
            blockchainHash: null,
            isOnChain: false
          },
          {
            id: 'AS004',
            name: '锄头 - 农用不锈钢',
            categoryId: 4,
            category: '农具',
            specification: '1把',
            supplierId: 4,
            supplier: '农具五金厂',
            purchasePrice: 25.00,
            stockQuantity: 50,
            unit: '把',
            minStock: 10,
            location: 'D区工具房',
            purchaseDate: '2026-02-10',
            expiryDate: null,
            description: '耐用不锈钢锄头',
            createTime: '2026-02-10 16:45:00',
            blockchainHash: null,
            isOnChain: false
          },
          {
            id: 'AS005',
            name: '农用地膜 - 黑色',
            categoryId: 5,
            category: '农膜',
            specification: '2m×100m/卷',
            supplierId: 5,
            supplier: '塑料薄膜厂',
            purchasePrice: 120.00,
            stockQuantity: 15,
            unit: '卷',
            minStock: 5,
            location: 'E区仓库',
            purchaseDate: '2026-02-28',
            expiryDate: '2027-02-28',
            description: '黑色除草保温地膜',
            createTime: '2026-02-28 11:00:00',
            blockchainHash: null,
            isOnChain: false
          }
        ]
        
        commit('SET_AGRICULTURAL_SUPPLIES', mockSupplies)
      } catch (error) {
        console.error('获取农资列表失败:', error)
      }
    },

    async fetchSuppliers({ commit }) {
      try {
        await new Promise(resolve => setTimeout(resolve, 300))
        
        const mockSuppliers = [
          {
            id: 1,
            name: '湖南种业有限公司',
            contact: '张三',
            phone: '13800138001',
            address: '湖南省长沙市岳麓区',
            email: 'contact@hnseed.com',
            remark: '长期合作供应商',
            createTime: '2026-01-01 10:00:00',
            blockchainAddress: '0x7a23...8f91'
          },
          {
            id: 2,
            name: '湖北化肥集团',
            contact: '李四',
            phone: '13800138002',
            address: '湖北省武汉市洪山区',
            email: 'sales@hbfertilizer.com',
            remark: '化肥主要供应商',
            createTime: '2026-01-05 14:30:00',
            blockchainAddress: '0x8b34...2c73'
          },
          {
            id: 3,
            name: '江苏农药厂',
            contact: '王五',
            phone: '13800138003',
            address: '江苏省南京市玄武区',
            email: 'info@jspesticide.com',
            remark: '农药定点供应商',
            createTime: '2026-01-10 09:00:00',
            blockchainAddress: '0x9c45...3d84'
          },
          {
            id: 4,
            name: '农具五金厂',
            contact: '赵六',
            phone: '13800138004',
            address: '浙江省金华市',
            email: 'sales@toolfactory.com',
            remark: '农具供应商',
            createTime: '2026-01-15 11:20:00',
            blockchainAddress: '0x1d56...4e95'
          },
          {
            id: 5,
            name: '塑料薄膜厂',
            contact: '孙七',
            phone: '13800138005',
            address: '广东省佛山市',
            email: 'info@plasticsheet.com',
            remark: '农膜供应商',
            createTime: '2026-01-20 16:00:00',
            blockchainAddress: '0x2e67...5f06'
          }
        ]
        
        commit('SET_SUPPLIERS', mockSuppliers)
      } catch (error) {
        console.error('获取供应商列表失败:', error)
      }
    },

    async fetchStockRecords({ commit }) {
      try {
        await new Promise(resolve => setTimeout(resolve, 300))
        
        const mockRecords = [
          {
            id: 'SR001',
            supplyId: 'AS001',
            supplyName: '水稻种子 - 湘早籼45号',
            type: 'in',
            quantity: 50,
            unit: '袋',
            operator: '管理员',
            remark: '春耕备货',
            createTime: '2026-03-01 09:30:00',
            blockNumber: 18564230,
            txHash: '0x3f78...9a12',
            isVerified: true
          },
          {
            id: 'SR002',
            supplyId: 'AS002',
            supplyName: '复合肥 - NPK 15-15-15',
            type: 'in',
            quantity: 30,
            unit: '袋',
            operator: '管理员',
            remark: '施肥季节备货',
            createTime: '2026-02-28 14:20:00',
            blockNumber: 18564100,
            txHash: '0x4g89...0b23',
            isVerified: true
          },
          {
            id: 'SR003',
            supplyId: 'AS001',
            supplyName: '水稻种子 - 湘早籼45号',
            type: 'out',
            quantity: 20,
            unit: '袋',
            operator: '管理员',
            remark: 'A地块播种使用',
            createTime: '2026-02-25 10:15:00',
            blockNumber: 18563980,
            txHash: '0x5h90...1c34',
            isVerified: true
          }
        ]
        
        commit('SET_STOCK_RECORDS', mockRecords)
      } catch (error) {
        console.error('获取出入库记录失败:', error)
      }
    },

    async fetchUseRecords({ commit }) {
      try {
        await new Promise(resolve => setTimeout(resolve, 300))
        
        const mockRecords = [
          {
            id: 'UR001',
            supplyId: 'AS001',
            supplyName: '水稻种子 - 湘早籼45号',
            category: '种子',
            quantity: 15,
            unit: '袋',
            usageArea: '50亩',
            usageLocation: 'A地块',
            operator: '李农户',
            remark: '早稻播种',
            createTime: '2026-03-01 08:00:00',
            blockNumber: 18564250,
            txHash: '0x6i01...2d45',
            isVerified: true
          },
          {
            id: 'UR002',
            supplyId: 'AS002',
            supplyName: '复合肥 - NPK 15-15-15',
            category: '肥料',
            quantity: 10,
            unit: '袋',
            usageArea: '30亩',
            usageLocation: 'B地块',
            operator: '王农户',
            remark: '基肥施用',
            createTime: '2026-02-28 15:30:00',
            blockNumber: 18564120,
            txHash: '0x7j12...3e56',
            isVerified: true
          },
          {
            id: 'UR003',
            supplyId: 'AS003',
            supplyName: '杀虫剂 - 氯氰菊酯',
            category: '农药',
            quantity: 5,
            unit: '瓶',
            usageArea: '20亩',
            usageLocation: 'C地块',
            operator: '张农户',
            remark: '病虫害防治',
            createTime: '2026-02-25 10:00:00',
            blockNumber: 18563990,
            txHash: '0x8k23...4f67',
            isVerified: true
          }
        ]
        
        commit('SET_USE_RECORDS', mockRecords)
      } catch (error) {
        console.error('获取使用记录失败:', error)
      }
    },

    async fetchStatistics({ commit, state }) {
      try {
        await new Promise(resolve => setTimeout(resolve, 300))
        
        const totalSupplies = state.agriculturalSupplies.length
        const lowStockItems = state.agriculturalSupplies.filter(item => item.stockQuantity <= item.minStock).length
        const totalValue = state.agriculturalSupplies.reduce((sum, item) => 
          sum + (item.purchasePrice * item.stockQuantity), 0)
        const categoryStats = {}
        
        state.agriculturalSupplies.forEach(item => {
          if (!categoryStats[item.categoryId]) {
            categoryStats[item.categoryId] = {
              name: item.category,
              count: 0,
              value: 0
            }
          }
          categoryStats[item.categoryId].count++
          categoryStats[item.categoryId].value += item.purchasePrice * item.stockQuantity
        })
        
        const stats = {
          totalSupplies,
          lowStockItems,
          totalValue,
          categoryStats: Object.values(categoryStats),
          recentStockIn: state.stockRecords.filter(r => r.type === 'in').slice(0, 5),
          recentStockOut: state.stockRecords.filter(r => r.type === 'out').slice(0, 5),
          onChainRecords: state.stockRecords.filter(r => r.txHash).length,
          totalRecords: state.stockRecords.length
        }
        
        commit('SET_STATISTICS', stats)
      } catch (error) {
        console.error('获取统计数据失败:', error)
      }
    },

    async addAgriculturalSupply({ commit, dispatch }, supplyData) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500))
        
        const newSupply = {
          id: 'AS' + String(Date.now()).slice(-6),
          ...supplyData,
          createTime: new Date().toLocaleString('zh-CN'),
          blockchainHash: null,
          isOnChain: false
        }
        
        commit('ADD_AGRICULTURAL_SUPPLY', newSupply)
        
        return newSupply
      } catch (error) {
        console.error('添加农资失败:', error)
        throw error
      }
    },

    async updateAgriculturalSupply({ commit }, { id, updates }) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500))
        commit('UPDATE_AGRICULTURAL_SUPPLY', { id, updates })
      } catch (error) {
        console.error('更新农资失败:', error)
        throw error
      }
    },

    async deleteAgriculturalSupply({ commit }, id) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500))
        commit('DELETE_AGRICULTURAL_SUPPLY', id)
      } catch (error) {
        console.error('删除农资失败:', error)
        throw error
      }
    },

    async addSupplier({ commit }, supplierData) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500))
        
        const newSupplier = {
          id: Date.now(),
          ...supplierData,
          createTime: new Date().toLocaleString('zh-CN'),
          blockchainAddress: '0x' + Math.random().toString(16).slice(2, 10) + '...' + Math.random().toString(16).slice(2, 6)
        }
        
        commit('ADD_SUPPLIER', newSupplier)
        
        return newSupplier
      } catch (error) {
        console.error('添加供应商失败:', error)
        throw error
      }
    },

    async updateSupplier({ commit }, { id, updates }) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500))
        commit('UPDATE_SUPPLIER', { id, updates })
      } catch (error) {
        console.error('更新供应商失败:', error)
        throw error
      }
    },

    async deleteSupplier({ commit }, id) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500))
        commit('DELETE_SUPPLIER', id)
      } catch (error) {
        console.error('删除供应商失败:', error)
        throw error
      }
    },

    async stockIn({ commit, state }, { supplyId, quantity, remark }) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500))
        
        const supply = state.agriculturalSupplies.find(item => item.id === supplyId)
        if (!supply) {
          throw new Error('农资不存在')
        }
        
        const newQuantity = supply.stockQuantity + quantity
        
        commit('UPDATE_AGRICULTURAL_SUPPLY', {
          id: supplyId,
          updates: { stockQuantity: newQuantity }
        })
        
        const blockNumber = 18560000 + Math.floor(Math.random() * 10000)
        const txHash = '0x' + Math.random().toString(16).slice(2, 8) + '...' + Math.random().toString(16).slice(2, 6)
        
        const record = {
          id: 'SR' + String(Date.now()).slice(-6),
          supplyId,
          supplyName: supply.name,
          type: 'in',
          quantity,
          unit: supply.unit,
          operator: '管理员',
          remark,
          createTime: new Date().toLocaleString('zh-CN'),
          blockNumber,
          txHash,
          isVerified: true
        }
        
        commit('ADD_STOCK_RECORD', record)
        
        const blockchainRecord = {
          id: 'BC' + String(Date.now()).slice(-6),
          recordId: record.id,
          recordType: 'stock_in',
          supplyId,
          supplyName: supply.name,
          action: '入库',
          quantity,
          operator: '管理员',
          blockNumber,
          txHash,
          timestamp: new Date().toLocaleString('zh-CN'),
          previousHash: '0x' + Math.random().toString(16).slice(2, 66),
          isVerified: true
        }
        commit('ADD_BLOCKCHAIN_RECORD', blockchainRecord)
        
        return record
      } catch (error) {
        console.error('入库失败:', error)
        throw error
      }
    },

    async stockOut({ commit, state }, { supplyId, quantity, remark }) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500))
        
        const supply = state.agriculturalSupplies.find(item => item.id === supplyId)
        if (!supply) {
          throw new Error('农资不存在')
        }
        
        if (supply.stockQuantity < quantity) {
          throw new Error('库存不足')
        }
        
        const newQuantity = supply.stockQuantity - quantity
        
        commit('UPDATE_AGRICULTURAL_SUPPLY', {
          id: supplyId,
          updates: { stockQuantity: newQuantity }
        })
        
        const blockNumber = 18560000 + Math.floor(Math.random() * 10000)
        const txHash = '0x' + Math.random().toString(16).slice(2, 8) + '...' + Math.random().toString(16).slice(2, 6)
        
        const record = {
          id: 'SR' + String(Date.now()).slice(-6),
          supplyId,
          supplyName: supply.name,
          type: 'out',
          quantity,
          unit: supply.unit,
          operator: '管理员',
          remark,
          createTime: new Date().toLocaleString('zh-CN'),
          blockNumber,
          txHash,
          isVerified: true
        }
        
        commit('ADD_STOCK_RECORD', record)
        
        const blockchainRecord = {
          id: 'BC' + String(Date.now()).slice(-6),
          recordId: record.id,
          recordType: 'stock_out',
          supplyId,
          supplyName: supply.name,
          action: '出库',
          quantity,
          operator: '管理员',
          blockNumber,
          txHash,
          timestamp: new Date().toLocaleString('zh-CN'),
          previousHash: '0x' + Math.random().toString(16).slice(2, 66),
          isVerified: true
        }
        commit('ADD_BLOCKCHAIN_RECORD', blockchainRecord)
        
        return record
      } catch (error) {
        console.error('出库失败:', error)
        throw error
      }
    },

    async recordUsage({ commit, state }, usageData) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500))
        
        const supply = state.agriculturalSupplies.find(item => item.id === usageData.supplyId)
        if (!supply) {
          throw new Error('农资不存在')
        }
        
        if (supply.stockQuantity < usageData.quantity) {
          throw new Error('库存不足')
        }
        
        const newQuantity = supply.stockQuantity - usageData.quantity
        
        commit('UPDATE_AGRICULTURAL_SUPPLY', {
          id: usageData.supplyId,
          updates: { stockQuantity: newQuantity }
        })
        
        const blockNumber = 18560000 + Math.floor(Math.random() * 10000)
        const txHash = '0x' + Math.random().toString(16).slice(2, 8) + '...' + Math.random().toString(16).slice(2, 6)
        
        const record = {
          id: 'UR' + String(Date.now()).slice(-6),
          ...usageData,
          supplyName: supply.name,
          category: supply.category,
          unit: supply.unit,
          createTime: new Date().toLocaleString('zh-CN'),
          blockNumber,
          txHash,
          isVerified: true
        }
        
        commit('ADD_USE_RECORD', record)
        
        const blockchainRecord = {
          id: 'BC' + String(Date.now()).slice(-6),
          recordId: record.id,
          recordType: 'usage',
          supplyId: usageData.supplyId,
          supplyName: supply.name,
          action: '使用',
          quantity: usageData.quantity,
          operator: usageData.operator,
          usageLocation: usageData.usageLocation,
          blockNumber,
          txHash,
          timestamp: new Date().toLocaleString('zh-CN'),
          previousHash: '0x' + Math.random().toString(16).slice(2, 66),
          isVerified: true
        }
        commit('ADD_BLOCKCHAIN_RECORD', blockchainRecord)
        
        return record
      } catch (error) {
        console.error('记录使用失败:', error)
        throw error
      }
    },

    async verifyBlockchainRecord({ commit }, recordId) {
      try {
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const isValid = Math.random() > 0.1
        
        return {
          recordId,
          isValid,
          verifiedAt: new Date().toLocaleString('zh-CN'),
          validator: '农链验证节点 #01'
        }
      } catch (error) {
        console.error('验证失败:', error)
        throw error
      }
    }
  },

  getters: {
    lowStockItems: (state) => {
      return state.agriculturalSupplies.filter(item => item.stockQuantity <= item.minStock)
    },
    suppliesByCategory: (state) => (categoryId) => {
      return state.agriculturalSupplies.filter(item => item.categoryId === categoryId)
    },
    totalStockValue: (state) => {
      return state.agriculturalSupplies.reduce((sum, item) => 
        sum + (item.purchasePrice * item.stockQuantity), 0)
    },
    onChainRate: (state) => {
      if (state.stockRecords.length === 0) return 0
      const onChainCount = state.stockRecords.filter(r => r.txHash).length
      return Math.round((onChainCount / state.stockRecords.length) * 100)
    },
    blockchainStats: (state) => {
      return {
        totalRecords: state.blockchainRecords.length,
        verifiedRecords: state.blockchainRecords.filter(r => r.isVerified).length,
        pendingRecords: state.blockchainRecords.filter(r => !r.isVerified).length
      }
    }
  }
}
