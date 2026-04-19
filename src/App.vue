<template>
  <a-config-provider :locale="zhCN">
    <div 
      class="app-wrapper" 
      :class="deviceType !== 'desktop' ? `device-preview device-${deviceType}` : ''"
    >
      <div class="app-container" :data-device-type="deviceType">
        <router-view />
      </div>
    </div>
  </a-config-provider>
</template>

<script>
import zhCN from 'ant-design-vue/es/locale/zh_CN'

export default {
  name: 'App',
  
  data() {
    return {
      deviceType: 'desktop',
      isDev: import.meta.env.DEV,
      userSelectedDeviceType: false
    }
  },
  
  mounted() {
    // 从 localStorage 读取设备类型设置
    const savedDeviceType = localStorage.getItem('deviceType')
    if (savedDeviceType) {
      this.deviceType = savedDeviceType
      this.userSelectedDeviceType = true
      this.applyDeviceTypeStyle(savedDeviceType)
    } else {
      this.handleResize()
      window.addEventListener('resize', this.handleResize)
    }
  },
  
  methods: {
    handleResize() {
      if (this.userSelectedDeviceType) {
        return
      }
      
      const width = window.innerWidth
      if (width < 480) {
        this.deviceType = 'mobile'
      } else if (width < 768) {
        this.deviceType = 'tablet'
      } else {
        this.deviceType = 'desktop'
      }
    },
    
    setDeviceType(type) {
      this.deviceType = type
      this.userSelectedDeviceType = true
      localStorage.setItem('deviceType', type)
      
      window.removeEventListener('resize', this.handleResize)
      
      // 应用设备类型样式
      this.applyDeviceTypeStyle(type)
    },
    
    applyDeviceTypeStyle(type) {
      const root = document.documentElement
      
      // 移除之前的设备类型类
      root.classList.remove('device-desktop', 'device-tablet', 'device-mobile')
      
      // 添加新的设备类型类
      root.classList.add(`device-${type}`)
      
      // 设置CSS变量用于组件使用
      switch(type) {
        case 'desktop':
          root.style.setProperty('--device-width', '1200px')
          root.style.setProperty('--container-padding', '40px')
          break
        case 'tablet':
          root.style.setProperty('--device-width', '768px')
          root.style.setProperty('--container-padding', '20px')
          break
        case 'mobile':
          root.style.setProperty('--device-width', '375px')
          root.style.setProperty('--container-padding', '10px')
          break
      }
    }
  },
  
  provide() {
    return {
      setDeviceType: this.setDeviceType
    }
  },
  
  setup() {
    return {
      zhCN
    }
  }
}
</script>

<style>
.app-wrapper {
  min-height: auto;
  background-color: #f5f7fa;
}

.app-container {
  min-height: auto;
}

/* ===== 设备类型预览样式 ===== */
.device-preview {
  display: flex;
  justify-content: center;
  padding: 20px;
  background: #f0f0f0;
  min-height: 100vh;
}

.device-preview .app-container {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  overflow: hidden;
  min-height: 80vh;
  max-height: 90vh;
  overflow-y: auto;
}

.device-mobile.device-preview .app-container {
  width: 375px;
  max-width: 375px;
}

.device-tablet.device-preview .app-container {
  width: 768px;
  max-width: 768px;
}
</style>
