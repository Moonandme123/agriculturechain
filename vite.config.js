import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  base: '/agriculturechain/',
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    compress: false,
    watch: {
      ignored: ['**/node_modules/**', '**/dist/**']
    }
  },
  build: {
    minify: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['vue', 'vue-router', 'ant-design-vue'],
          utils: ['axios']
        }
      }
    }
  }
})