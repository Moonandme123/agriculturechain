export default {
  namespaced: true,
  state: {
    orderList: [],
    orderDetail: null,
    statistics: {}
  },
  mutations: {
    SET_ORDER_LIST(state, orders) {
      state.orderList = orders
    },
    SET_ORDER_DETAIL(state, detail) {
      state.orderDetail = detail
    },

    SET_STATISTICS(state, stats) {
      state.statistics = stats
    },
    UPDATE_ORDER_STATUS(state, { id, status }) {
      const order = state.orderList.find(o => o.id === id)
      if (order) {
        order.status = status
      }
      if (state.orderDetail && state.orderDetail.id === id) {
        state.orderDetail.status = status
      }
    },
    UPDATE_DELIVERY_NUMBER(state, { id, deliveryNumber }) {
      const order = state.orderList.find(o => o.id === id)
      if (order) {
        order.deliveryNumber = deliveryNumber
        order.status = 'processing' // 更新为处理中状态
      }
    }
  },
  actions: {
    async fetchOrders({ commit }) {
      try {
            const mockOrders = [
            { id: 1, orderNo: 'ORD-2025-001', items: '水蜜桃', totalAmount: 25.5, orderTime: '2025-11-1 5:14:12',  shippingAddress: '北京市朝阳区建国门外大街1号', recipient: '张先生', customerPhone: '13800138001', logisticsMethod: '快递/配送', status: 'pending', logisticsStatus: '待发货' },
            { id: 2, orderNo: 'ORD-2025-002', items: '青花菜', totalAmount: 12.3, orderTime: '2025-11-1 08:08:18',  shippingAddress: '上海市浦东新区陆家嘴环路1000号', recipient: '李女士', customerPhone: '13800138002', logisticsMethod: '快递/配送', status: 'processed', logisticsStatus: '已发货' },
            { id: 3, orderNo: 'ORD-2025-003', items: '御品鲜萃果盒', totalAmount: 66.7, orderTime: '2025-11-1 15:10:45',  shippingAddress: '广州市天河区珠江新城花城大道68号', recipient: '王先生', customerPhone: '13800138003', logisticsMethod: '快递/配送', status: 'ended' ,logisticsStatus: '已发货'},
            { id: 4, orderNo: 'ORD-2025-004', items: '土豆', totalAmount: 5.2, orderTime: '2025-11-2 09:09:01', shippingAddress: '深圳市南山区科技园南区8栋', recipient: '陈女士', customerPhone: '13800138004', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 5, orderNo: 'ORD-2025-005', items: '番茄', totalAmount: 18.9, orderTime: '2025-11-2 10:30:22',   shippingAddress: '杭州市西湖区文三路199号', recipient: '刘先生', customerPhone: '13800138005', logisticsMethod: '快递/配送', status: 'processed', logisticsStatus: '已发货' },
            { id: 6, orderNo: 'ORD-2025-006', items: '黄瓜', totalAmount: 8.4, orderTime: '2025-11-2 14:45:33', shippingAddress: '南京市鼓楼区中山北路32号', recipient: '赵女士', customerPhone: '13800138006', logisticsMethod: '快递/配送', status: 'pending', logisticsStatus: '待发货' },
            { id: 7, orderNo: 'ORD-2025-007', items: '萝卜', totalAmount: 15.6, orderTime: '2025-11-3 09:15:44', shippingAddress: '成都市武侯区人民南路四段88号', recipient: '孙先生', customerPhone: '13800138007', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 8, orderNo: 'ORD-2025-008', items: '生菜', totalAmount: 12.8, orderTime: '2025-11-3 11:20:55',   shippingAddress: '武汉市江汉区解放大道123号', recipient: '周女士', customerPhone: '13800138008', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 9, orderNo: 'ORD-2025-009', items: '茼蒿', totalAmount: 10.1, orderTime: '2025-11-3 16:35:06',   shippingAddress: '西安市雁塔区科技路58号', recipient: '吴先生', customerPhone: '13800138009', logisticsMethod: '快递/配送', status: 'processed', logisticsStatus: '已发货' },
            { id: 10, orderNo: 'ORD-2025-010', items: '西梅', totalAmount: 3.7, orderTime: '2025-11-4 08:50:17',  shippingAddress: '重庆市渝中区解放碑步行街66号', recipient: '郑女士', customerPhone: '13800138010', logisticsMethod: '快递/配送', status: 'pending', logisticsStatus: '待发货' },
            { id: 11, orderNo: 'ORD-2025-011', items: '草莓', totalAmount: 45.8, orderTime: '2025-11-4 10:20:30',  shippingAddress: '天津市和平区南京路129号', recipient: '冯先生', customerPhone: '13800138011', logisticsMethod: '快递/配送', status: 'processed', logisticsStatus: '已发货' },  
            { id: 12, orderNo: 'ORD-2025-012', items: '梨', totalAmount: 22.6, orderTime: '2025-11-4 14:15:45',   shippingAddress: '苏州市姑苏区干将东路1号', recipient: '韩女士', customerPhone: '13800138012', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 13, orderNo: 'ORD-2025-013', items: '紫甘蓝', totalAmount: 7.9, orderTime: '2025-11-5 08:30:12',  shippingAddress: '青岛市市南区香港中路12号', recipient: '杨先生', customerPhone: '13800138013', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 14, orderNo: 'ORD-2025-014', items: '胡萝卜', totalAmount: 9.5, orderTime: '2025-11-5 11:45:22',   shippingAddress: '大连市沙河口区中山路688号', recipient: '朱女士', customerPhone: '13800138014', logisticsMethod: '快递/配送', status: 'pending', logisticsStatus: '待发货' },
            { id: 15, orderNo: 'ORD-2025-015', items: '苹果', totalAmount: 32.4, orderTime: '2025-11-5 15:20:08',  shippingAddress: '厦门市思明区湖滨南路88号', recipient: '秦先生', customerPhone: '13800138015', logisticsMethod: '快递/配送', status: 'processed', logisticsStatus: '已发货' },
            { id: 16, orderNo: 'ORD-2025-016', items: '西蓝花', totalAmount: 14.2, orderTime: '2025-11-6 09:10:35',  shippingAddress: '长沙市芙蓉区五一大道88号', recipient: '尤女士', customerPhone: '13800138016', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 17, orderNo: 'ORD-2025-017', items: '甜椒', totalAmount: 18.7, orderTime: '2025-11-6 13:40:50',   shippingAddress: '郑州市金水区花园路88号', recipient: '许先生', customerPhone: '13800138017', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 18, orderNo: 'ORD-2025-018', items: '香蕉', totalAmount: 16.3, orderTime: '2025-11-6 16:55:18',   shippingAddress: '西安市新城区解放路77号', recipient: '何女士', customerPhone: '13800138018', logisticsMethod: '快递/配送', status: 'pending', logisticsStatus: '待发货' },
            { id: 19, orderNo: 'ORD-2025-019', items: '空心菜', totalAmount: 6.8, orderTime: '2025-11-7 07:50:22', shippingAddress: '福州市鼓楼区五四路88号', recipient: '吕先生', customerPhone: '13800138019', logisticsMethod: '快递/配送', status: 'processed', logisticsStatus: '已发货' },
            { id: 20, orderNo: 'ORD-2025-020', items: '葡萄', totalAmount: 42.9, orderTime: '2025-11-7 10:30:45',   shippingAddress: '南宁市青秀区民族大道88号', recipient: '施女士', customerPhone: '13800138020', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 21, orderNo: 'ORD-2025-021', items: '洋葱', totalAmount: 11.5, orderTime: '2025-11-7 14:20:10',   shippingAddress: '合肥市蜀山区黄山路55号', recipient: '张先生', customerPhone: '13800138021', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 22, orderNo: 'ORD-2025-022', items: '茄子', totalAmount: 8.9, orderTime: '2025-11-8 08:45:30',  shippingAddress: '贵阳市云岩区中华中路1号', recipient: '孔女士', customerPhone: '13800138022', logisticsMethod: '快递/配送', status: 'pending', logisticsStatus: '待发货' },
            { id: 23, orderNo: 'ORD-2025-023', items: '橙子', totalAmount: 28.6, orderTime: '2025-11-8 12:10:45',  shippingAddress: '昆明市五华区人民中路17号', recipient: '曹先生', customerPhone: '13800138023', logisticsMethod: '快递/配送', status: 'processed', logisticsStatus: '已发货' },
            { id: 24, orderNo: 'ORD-2025-024', items: '菠菜', totalAmount: 9.3, orderTime: '2025-11-8 15:30:20',   shippingAddress: '沈阳市和平区南京南街1号', recipient: '严女士', customerPhone: '13800138024', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 25, orderNo: 'ORD-2025-025', items: '猕猴桃', totalAmount: 35.2, orderTime: '2025-11-9 09:20:35',  shippingAddress: '长春市朝阳区重庆路88号', recipient: '华先生', customerPhone: '13800138025', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 26, orderNo: 'ORD-2025-026', items: '荷兰豆', totalAmount: 16.7, orderTime: '2025-11-9 13:45:50',   shippingAddress: '哈尔滨市南岗区东大直街1号', recipient: '金女士', customerPhone: '13800138026', logisticsMethod: '快递/配送', status: 'pending', logisticsStatus: '待发货' },
            { id: 27, orderNo: 'ORD-2025-027', items: '芒果', totalAmount: 45.8, orderTime: '2025-11-9 16:20:10',  shippingAddress: '南昌市东湖区八一大道333号', recipient: '魏先生', customerPhone: '13800138027', logisticsMethod: '快递/配送', status: 'processed', logisticsStatus: '已发货' },
            { id: 28, orderNo: 'ORD-2025-028', items: '白萝卜', totalAmount: 5.6, orderTime: '2025-11-10 08:15:25',  shippingAddress: '太原市迎泽区迎泽大街1号', recipient: '陶女士', customerPhone: '13800138028', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 29, orderNo: 'ORD-2025-029', items: '圣女果', totalAmount: 22.3, orderTime: '2025-11-10 11:40:38',   shippingAddress: '石家庄市长安区中山路1号', recipient: '姜先生', customerPhone: '13800138029', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 30, orderNo: 'ORD-2025-030', items: '芹菜', totalAmount: 7.8, orderTime: '2025-11-10 15:10:45',   shippingAddress: '济南市历下区泉城路180号', recipient: '戚女士', customerPhone: '13800138030', logisticsMethod: '快递/配送', status: 'pending', logisticsStatus: '待发货' },
            { id: 31, orderNo: 'ORD-2025-031', items: '柚子', totalAmount: 32.5, orderTime: '2025-11-11 09:30:12', shippingAddress: '乌鲁木齐市天山区解放北路378号', recipient: '谢先生', customerPhone: '13800138031', logisticsMethod: '快递/配送', status: 'processed', logisticsStatus: '已发货' },
            { id: 32, orderNo: 'ORD-2025-032', items: '四季豆', totalAmount: 14.6, orderTime: '2025-11-11 13:20:40',   shippingAddress: '拉萨市城关区北京中路32号', recipient: '邹女士', customerPhone: '13800138032', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 33, orderNo: 'ORD-2025-033', items: '牛油果', totalAmount: 26.8, orderTime: '2025-11-11 16:45:22',   shippingAddress: '西宁市城西区五四大街41号', recipient: '喻先生', customerPhone: '13800138033', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 34, orderNo: 'ORD-2025-034', items: '香菜', totalAmount: 4.5, orderTime: '2025-11-12 08:25:35',  shippingAddress: '银川市兴庆区解放西街1号', recipient: '柏女士', customerPhone: '13800138034', logisticsMethod: '快递/配送', status: 'pending', logisticsStatus: '待发货' },
            { id: 35, orderNo: 'ORD-2025-035', items: '哈密瓜', totalAmount: 52.3, orderTime: '2025-11-12 11:50:18',  shippingAddress: '兰州市城关区张掖路202号', recipient: '水先生', customerPhone: '13800138035', logisticsMethod: '快递/配送', status: 'processed', logisticsStatus: '已发货' },
            { id: 36, orderNo: 'ORD-2025-036', items: '大蒜', totalAmount: 18.9, orderTime: '2025-11-12 14:30:45',   shippingAddress: '呼和浩特市新城区新华大街1号', recipient: '窦女士', customerPhone: '13800138036', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 37, orderNo: 'ORD-2025-037', items: '韭菜', totalAmount: 6.7, orderTime: '2025-11-13 09:10:22',  shippingAddress: '南宁市青秀区民族大道88号', recipient: '章先生', customerPhone: '13800138037', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 38, orderNo: 'ORD-2025-038', items: '荔枝', totalAmount: 48.6, orderTime: '2025-11-13 13:40:35',   shippingAddress: '海口市龙华区龙昆南路99号', recipient: '云女士', customerPhone: '13800138038', logisticsMethod: '快递/配送', status: 'pending', logisticsStatus: '待发货' },
            { id: 39, orderNo: 'ORD-2025-039', items: '莴笋', totalAmount: 12.3, orderTime: '2025-11-13 16:25:10',  shippingAddress: '三亚市吉阳区三亚湾路196号', recipient: '苏先生', customerPhone: '13800138039', logisticsMethod: '快递/配送', status: 'processed', logisticsStatus: '已发货' },
            { id: 40, orderNo: 'ORD-2025-040', items: '桃子', totalAmount: 35.7, orderTime: '2025-11-14 08:40:45',  shippingAddress: '拉萨市城关区林廓北路1号', recipient: '潘女士', customerPhone: '13800138040', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 41, orderNo: 'ORD-2025-041', items: '豆角', totalAmount: 15.4, orderTime: '2025-11-14 11:20:30',   shippingAddress: '昆明市五华区东风西路1号', recipient: '葛先生', customerPhone: '13800138041', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 42, orderNo: 'ORD-2025-042', items: '柠檬', totalAmount: 28.9, orderTime: '2025-11-14 14:50:12',   shippingAddress: '成都市锦江区春熙路1号', recipient: '奚女士', customerPhone: '13800138042', logisticsMethod: '快递/配送', status: 'pending', logisticsStatus: '待发货' },
            { id: 43, orderNo: 'ORD-2025-043', items: '菜心', totalAmount: 8.6, orderTime: '2025-11-15 09:05:25', shippingAddress: '重庆市江北区观音桥步行街1号', recipient: '范先生', customerPhone: '13800138043', logisticsMethod: '快递/配送', status: 'processed', logisticsStatus: '已发货' },
            { id: 44, orderNo: 'ORD-2025-044', items: '山竹', totalAmount: 58.2, orderTime: '2025-11-15 13:30:40',   shippingAddress: '武汉市江汉区江汉路1号', recipient: '彭女士', customerPhone: '13800138044', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 45, orderNo: 'ORD-2025-045', items: '红薯', totalAmount: 10.8, orderTime: '2025-11-15 16:10:22',   shippingAddress: '长沙市开福区芙蓉中路一段1号', recipient: '郎先生', customerPhone: '13800138045', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 46, orderNo: 'ORD-2025-046', items: '青椒', totalAmount: 9.3, orderTime: '2025-11-16 08:30:35',  shippingAddress: '南昌市西湖区中山路458号', recipient: '鲁女士', customerPhone: '13800138046', logisticsMethod: '快递/配送', status: 'pending', logisticsStatus: '待发货' },
            { id: 47, orderNo: 'ORD-2025-047', items: '菠萝', totalAmount: 24.5, orderTime: '2025-11-16 11:45:18',  shippingAddress: '合肥市庐阳区长江中路98号', recipient: '韦先生', customerPhone: '13800138047', logisticsMethod: '快递/配送', status: 'processed', logisticsStatus: '已发货' },
            { id: 48, orderNo: 'ORD-2025-048', items: '芦笋', totalAmount: 32.6, orderTime: '2025-11-16 14:20:45',   shippingAddress: '贵阳市南明区遵义路1号', recipient: '昌女士', customerPhone: '13800138048', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 49, orderNo: 'ORD-2025-049', items: '土豆', totalAmount: 7.8, orderTime: '2025-11-17 09:15:10',  shippingAddress: '西安市碑林区南大街1号', recipient: '马先生', customerPhone: '13800138049', logisticsMethod: '快递/配送', status: 'ended', logisticsStatus: '已发货' },
            { id: 50, orderNo: 'ORD-2025-050', items: '石榴', totalAmount: 38.9, orderTime: '2025-11-17 13:40:22',   shippingAddress: '杭州市上城区湖滨路88号', recipient: '苗女士', customerPhone: '13800138050', logisticsMethod: '快递/配送', status: 'pending', logisticsStatus: '待发货' },
            ];
            commit('SET_ORDER_LIST', mockOrders);
      } catch (error) {
        console.error('获取订单列表失败', error)
      }
    },
    async fetchOrderDetail({ commit }, { orderId }) {
      try {
        const order = this.state.orders.orderList.find(o => o.id === orderId)
        if (!order) {
          throw new Error('订单不存在')
        }

        const Detail = {
          id: order.id,
          orderNumber: order.orderNo,
          customerName: order.customer,
          customerPhone: order.customerPhone,
          customerAddress: order.shippingAddress,
          createTime: order.orderTime,
          logisticsMethod: order.logisticsMethod,
          logisticsStatus: order.logisticsStatus,
          status: order.status,
          recipient: order.recipient,
          items: [
            { 
              id: 1, 
              name: order.items, 
              quantity: 1, 
              price: order.totalAmount
            }
          ],
          totalAmount: order.totalAmount,
        }
        commit('SET_ORDER_DETAIL', Detail)
        return Detail
      } catch (error) {
        throw error
      }
    },
    async updateOrderStatus({ commit }, { id, status }) {
      try {
        commit('UPDATE_ORDER_STATUS', { id, status })
        return { success: true }
      } catch (error) {
        console.error('更新订单状态失败', error)
        throw error
      }
    },
    
    async updateDeliveryNumber({ commit }, { id, deliveryNumber }) {
      try {
        commit('UPDATE_DELIVERY_NUMBER', { id, deliveryNumber })
        return { success: true }
      } catch (error) {
        console.error('更新配送单号失败', error)
        throw error
      }
    },

    async fetchOrderStatistics({ commit }) {
      try {
        // 模拟统计数据
        const mockStats = {
          totalOrders: 120,
          pendingOrders: 25,
          processedOrders: 35,
          endedOrders: 50,
          cancelledOrders: 10,
          todaySales: 15800,
          monthlyRevenue: 120000,
          averageOrderValue: 1500
        }
        commit('SET_STATISTICS', mockStats)
      } catch (error) {
        console.error('获取订单统计失败', error)
      }
    }
  }
}