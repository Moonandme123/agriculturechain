import { createStore } from 'vuex'
import user from './modules/user'
import inventory from './modules/inventory'
import iotData from './modules/iotData'
import orders from './modules/orders'
import traceability from './modules/traceability'
import agriculturalSupply from './modules/agriculturalSupply'

export default createStore({
  state: {
    notification: null
  },
  mutations: {
    SET_NOTIFICATION(state, notification) {
      state.notification = notification
    }
  },
  actions: {
    showNotification({ commit }, { message, type = 'success', duration = 3 }) {
      commit('SET_NOTIFICATION', { message, type, duration })
      setTimeout(() => {
        commit('SET_NOTIFICATION', null)
      }, duration * 1000)
    }
  },
  
  modules: {
    user,
    inventory,
    iotData,
    orders,
    traceability,
    agriculturalSupply
  }
})