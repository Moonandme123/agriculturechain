export default {
  namespaced: true,
  state: {
    realTimeData: {}, 
    devices: [],   
    alerts: []   
  },
  mutations: {
    SET_REAL_TIME_DATA(state, data) {
      state.realTimeData = data
    },
    SET_DEVICES(state, devices) {
      state.devices = devices
    },
    SET_ALERTS(state, alerts) {
      state.alerts = alerts
    }
  },
  actions: {
    async fetchRealTimeData({ commit }) {
      try {
        const mockData = {
          temperature: Math.floor(Math.random() * 10 + 20),
          humidity: Math.floor(Math.random() * 20 + 60),
          co2: Math.floor(Math.random() * 401 + 800),
          dust: Math.floor(Math.random() * 11 + 10),
        }
        commit('SET_REAL_TIME_DATA', mockData)
      } catch (error) {
        console.error('获取实时数据失败', error)
      }
    },
    async fetchDevices({ commit }) {
      try {
        const mockDevices = [
          { id: 'dev001', name: '仓库A主传感器', type: '传感器', status: 'online', location: 'A区仓库', lastActive: new Date().toISOString() },
          { id: 'dev002', name: '仓库B主传感器', type: '传感器', status: 'online', location: 'B区仓库', lastActive: new Date().toISOString() },
          { id: 'dev003', name: '仓库C主传感器', type: '传感器', status: 'offline', location: 'C区仓库', lastActive: new Date(Date.now() - 3600000).toISOString() },
          { id: 'dev004', name: '仓库A温湿度传感器', type: '传感器', status: 'online', location: 'A区仓库', lastActive: new Date().toISOString() },
          { id: 'dev005', name: '仓库B气体传感器', type: '传感器', status: 'online', location: 'B区仓库', lastActive: new Date().toISOString() },
          { id: 'dev006', name: '仓库C光照传感器', type: '传感器', status: 'offline', location: 'C区仓库', lastActive: new Date(Date.now() - 1800000).toISOString() },
          { id: 'dev007', name: '冷藏区传感器', type: '传感器', status: 'online', location: '冷藏区', lastActive: new Date().toISOString() },
          { id: 'dev008', name: '保鲜区传感器', type: '传感器', status: 'online', location: '保鲜区', lastActive: new Date().toISOString() },
          { id: 'dev009', name: '冷冻区传感器', type: '传感器', status: 'online', location: '冷冻区', lastActive: new Date().toISOString() },
          { id: 'dev010', name: '监控室总控制器', type: '控制器', status: 'online', location: '监控室', lastActive: new Date().toISOString() },
          { id: 'dev011', name: '仓库入口门禁传感器', type: '传感器', status: 'online', location: '仓库入口', lastActive: new Date().toISOString() }
        ]
        commit('SET_DEVICES', mockDevices)
      } catch (error) {
        console.error('获取设备列表失败', error)
      }
    },
    async fetchAlerts({ commit }) {
      try {
        const mockAlerts = [
          { id: 1, type: 'A', level: 'Ⅰ', message: '温度超过30℃', device: '仓库A主传感器', time: '2025-01-01T08:30:00Z', warning_status: 'unhandled' },
          { id: 2, type: 'A', level: 'Ⅱ', message: '湿度低于40%', device: '仓库B主传感器', time: '2025-01-01T09:15:00Z', warning_status: 'handled' },
          { id: 3, type: 'D', level: 'Ⅲ', message: '设备离线', device: '仓库C主传感器', time: '2025-01-01T10:45:00Z', warning_status: 'unhandled' },
          { id: 4, type: 'A', level: 'Ⅱ', message: '二氧化碳浓度超标', device: '仓库A温湿度传感器', time: '2025-01-01T11:20:00Z', warning_status: 'unhandled' },
          { id: 5, type: 'A', level: 'Ⅰ', message: '粉尘浓度异常', device: '仓库B气体传感器', time: '2025-01-01T12:30:00Z', warning_status: 'handled' },
          { id: 6, type: 'F', level: 'Ⅲ', message: '可燃气体泄漏', device: '仓库C光照传感器', time: '2025-01-01T13:45:00Z', warning_status: 'unhandled' },
          { id: 7, type: 'A', level: 'Ⅱ', message: '温度过低警告', device: '冷藏区传感器', time: '2025-01-01T14:15:00Z', warning_status: 'handled' },
          { id: 8, type: 'A', level: 'Ⅰ', message: '湿度过高警告', device: '保鲜区传感器', time: '2025-01-01T15:30:00Z', warning_status: 'unhandled' },
          { id: 9, type: 'D', level: 'Ⅱ', message: '设备通信异常', device: '冷冻区传感器', time: '2025-01-01T16:45:00Z', warning_status: 'handled' },
          { id: 10, type: 'C', level: 'Ⅲ', message: '电源故障警告', device: '监控室总控制器', time: '2025-01-01T17:20:00Z', warning_status: 'unhandled' }
        ]
        commit('SET_ALERTS', mockAlerts)
      } catch (error) {
        console.error('获取警告列表失败', error)
      }
    }
  }
}