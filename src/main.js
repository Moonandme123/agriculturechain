import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import Antd from 'ant-design-vue'
import './styles/government-style.css'
import './styles/mobile-optimizations.css'

const app = createApp(App)

app.use(router)
app.use(store)
app.use(Antd)

app.mount('#app')

const loadingElement = document.querySelector('.app-loading')
if (loadingElement) {
  loadingElement.remove()
}

// 开发环境调试工具
if (import.meta.env.DEV) {
  window.__DEVTOOLS__ = {
    setDeviceType: function(type) {
      document.body.dataset.deviceType = type
    },
    getDeviceType: function() {
      return document.body.dataset.deviceType || 'desktop'
    }
  }
}
