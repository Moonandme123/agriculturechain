export default {
  namespaced: true,
  state: {
    inventoryList: [],
    inventoryHistory: [],
    predictionData: []
  },
  mutations: {
    SET_INVENTORY_LIST(state, list) {
      state.inventoryList = list
    },
    SET_INVENTORY_HISTORY(state, history) {
      state.inventoryHistory = history
    },
    SET_PREDICTION_DATA(state, data) {
      state.predictionData = data
    },
    UPDATE_INVENTORY_ITEM(state, { id, updates }) {
      const index = state.inventoryList.findIndex(item => item.id === id)
      if (index !== -1) {
        state.inventoryList[index] = { ...state.inventoryList[index], ...updates }
      }
    },
    ADD_INVENTORY_ITEM(state, newItem) {
      state.inventoryList.push(newItem)
    }
  },
  actions: {
    async fetchInventoryList({ commit }) {
      try {
        console.log('fetchInventoryList被调用')
        await new Promise(resolve => setTimeout(resolve, 300))
        
        const fruitsAndVegetables = [
          '苹果', '香蕉', '橙子', '葡萄', '草莓', '桃子', '梨', '西瓜', '哈密瓜', '菠萝',
          '芒果', '樱桃', '蓝莓', '猕猴桃', '柠檬', '柚子', '石榴', '火龙果', '荔枝', '龙眼',
          '枇杷', '杨梅', '柿子', '山楂', '椰子', '木瓜', '番石榴', '百香果', '无花果', '桑葚',
          '苹果2号', '香蕉2号', '橙子2号', '葡萄2号', '草莓2号', '桃子2号', '梨2号', '西瓜2号', '哈密瓜2号', '菠萝2号',
          '芒果2号', '樱桃2号', '蓝莓2号', '猕猴桃2号', '柠檬2号', '柚子2号', '石榴2号', '火龙果2号', '荔枝2号', '龙眼2号',
          '番茄', '黄瓜', '青椒', '茄子', '土豆', '白菜', '菠菜', '芹菜', '韭菜', '香菜',
          '生菜', '油麦菜', '茼蒿', '空心菜', '卷心菜', '花椰菜', '西兰花', '胡萝卜', '白萝卜', '红萝卜',
          '洋葱', '大蒜', '生姜', '辣椒', '豆角', '四季豆', '荷兰豆', '毛豆', '豌豆', '蚕豆',
          '冬瓜', '南瓜', '丝瓜', '苦瓜', '西葫芦', '芦笋', '竹笋', '莴笋', '茭白', '荸荠',
          '番茄2号', '黄瓜2号', '青椒2号', '茄子2号', '土豆2号', '白菜2号', '菠菜2号', '芹菜2号', '韭菜2号', '香菜2号',
          '生菜2号', '油麦菜2号', '茼蒿2号', '空心菜2号', '卷心菜2号', '花椰菜2号', '西兰花2号', '胡萝卜2号', '白萝卜2号', '红萝卜2号',
          '有机番茄', '有机黄瓜', '有机青椒', '有机茄子', '有机土豆', '有机白菜', '有机菠菜', '有机芹菜', '有机韭菜', '有机香菜'
        ];
        
        const warehouses = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10', 'A11', 'A12', 'B1', 'B2', 'B3', 'B4', 'B5', 'C1', 'C2', 'C3', 'C4', 'C5', 'D1', 'D2', 'D3', 'D4', 'D5', 'E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8'];
        const productionBases = ['基地A', '基地B', '基地C', '基地D', '基地E', '有机农场1号', '有机农场2号', '温室大棚1号', '温室大棚2号', '生态农场'];
        
        const mockData = fruitsAndVegetables.map((name, index) => {
          // 生成更合理的库存分布：60%正常，30%偏低，10%缺货
          let quantity, threshold;
          const rand = Math.random();
          
          if (rand < 0.1) { // 10% 缺货
            quantity = 0;
            threshold = Math.floor(Math.random() * 50 + 20);
          } else if (rand < 0.4) { // 30% 库存偏低
            const baseQuantity = Math.random() * 100 + 20; // 20-120
            quantity = Math.round(baseQuantity * 10) / 10;
            threshold = Math.floor(quantity * (0.8 + Math.random() * 0.4)); // 阈值接近或略高于当前库存
          } else { // 60% 正常库存
            const baseQuantity = Math.random() * 400 + 100; // 100-500
            quantity = Math.round(baseQuantity * 10) / 10;
            threshold = Math.floor(quantity * (0.15 + Math.random() * 0.15)); // 阈值约为库存的15-30%
          }
          
          const warehouse = warehouses[Math.floor(Math.random() * warehouses.length)];
          const productionBase = productionBases[Math.floor(Math.random() * productionBases.length)];
          
          // 生成产品编码
          const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
          const id = letters[Math.floor(Math.random() * letters.length)] + 
                    letters[Math.floor(Math.random() * letters.length)] + 
                    letters[Math.floor(Math.random() * letters.length)] + 
                    Math.floor(Math.random() * 9000 + 1000);
          
          // 生成随机的添加时间（过去30天内）
          const now = new Date();
          const randomDaysAgo = Math.floor(Math.random() * 30);
          const addTime = new Date(now.getTime() - randomDaysAgo * 24 * 60 * 60 * 1000);
          const formattedAddTime = addTime.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          });
          
          return {
            id: id,
            name: name,
            quantity: quantity,
            unit: 'kg',
            threshold: threshold,
            warehouse: warehouse,
            productionBase: productionBase,
            addTime: formattedAddTime,
            adminRemark: index % 10 === 0 ? '重点关注商品' : (Math.random() > 0.7 ? '库存充足' : '')
          };
        });
        
        console.log('生成的模拟数据长度:', mockData.length)
        commit('SET_INVENTORY_LIST', mockData)
      } catch (error) {
        console.error('获取库存列表失败:', error)
        // 发生错误时返回空数组，让组件使用默认mock数据
        commit('SET_INVENTORY_LIST', [])
      }
    },
    async fetchInventoryHistory({ commit }, params) {
      try {
        const mockHistory = Array(30).fill().map((_, index) => ({
          date: new Date(Date.now() - index * 86400000).toISOString().split('T')[0],
          in: Math.floor(Math.random() * 100),
          out: Math.floor(Math.random() * 50),
          balance: Math.floor(Math.random() * 200)
        })).reverse()
        commit('SET_INVENTORY_HISTORY', mockHistory)
      } catch (error) {
        console.error('获取库存历史失败', error)
      }
    },

    async updateInventory({ commit, state }, inventoryData) {
      try {
        if (!inventoryData.name || inventoryData.quantity === undefined || inventoryData.threshold === undefined) {
          throw new Error('缺少必要的库存数据')
        }
        
        if (inventoryData.quantity < 0 || inventoryData.threshold < 0) {
          throw new Error('库存数量和警告阈值不能为负数')
        }
        
        if (inventoryData.threshold > inventoryData.quantity) {
          throw new Error('警告阈值不能大于库存数量')
        }
        
        if (!inventoryData.id) {
          const existingItem = state.inventoryList.find(item => 
            item.name === inventoryData.name && item.warehouse === inventoryData.warehouse
          )
          if (existingItem) {
            throw new Error(`仓库 ${inventoryData.warehouse} 中已存在产品 ${inventoryData.name}`)
          }
        }
        
        if (inventoryData.id) {
          const updates = {
            name: inventoryData.name,
            quantity: inventoryData.quantity,
            threshold: inventoryData.threshold,
            warehouse: inventoryData.warehouse,
            productionBase: inventoryData.productionBase,
            adminRemark: inventoryData.adminRemark,
            unit: inventoryData.unit || 'kg',
            expiryDate: inventoryData.expiryDate
          }
          commit('UPDATE_INVENTORY_ITEM', { id: inventoryData.id, updates })
        } else {
          const newItem = {
            id: inventoryData.id,
            name: inventoryData.name,
            quantity: inventoryData.quantity,
            threshold: inventoryData.threshold,
            warehouse: inventoryData.warehouse,
            productionBase: inventoryData.productionBase,
            adminRemark: inventoryData.adminRemark || '',
            unit: inventoryData.unit || 'kg',
            expiryDate: inventoryData.expiryDate
          }
          
          // 添加到库存列表
          commit('ADD_INVENTORY_ITEM', newItem)
        }
        
        // 记录操作日志
        console.log(`库存${inventoryData.id ? '更新' : '添加'}成功:`, inventoryData.name)
        
      } catch (error) {
        console.error('库存操作失败:', error)
        throw error
      }
    }
  }
}