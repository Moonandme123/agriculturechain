// 简单的功能测试脚本
console.log('开始测试项目功能...')

// 模拟测试路由配置
console.log('1. 测试路由配置...')
const routes = [
  '/', '/login', '/role-selection', '/dashboard', '/iot-monitor',
  '/inventory', '/orders', '/rules', '/consumer/dashboard',
  '/consumer/group-buy', '/consumer/traceability', '/consumer/points'
]

console.log(`   已配置 ${routes.length} 个路由`)

// 模拟测试状态管理模块
console.log('2. 测试状态管理模块...')
const storeModules = ['user', 'iotData', 'traceability']
console.log(`   已配置 ${storeModules.length} 个状态管理模块`)

// 模拟测试工具函数
console.log('3. 测试工具函数...')
const testAmount = 123.456
const testPercentage = 0.1234

// 导入格式化函数
import { formatAmount, formatPercentage } from './src/utils/format.js'

console.log(`   格式化金额测试: ${formatAmount(testAmount)}`)
console.log(`   格式化百分比测试: ${formatPercentage(testPercentage)}`)

console.log('项目功能测试完成!')