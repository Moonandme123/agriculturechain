const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const path = require('path')

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

app.get('/', (req, res) => {
  res.json({
    message: '农链平台 API 服务',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      auth: '/api/auth',
      products: '/api/products',
      orders: '/api/orders',
      blockchain: '/api/blockchain',
      analytics: '/api/analytics'
    }
  })
})

app.use('/api/auth', require('./routes/auth'))
app.use('/api/products', require('./routes/products'))
app.use('/api/orders', require('./routes/orders'))
app.use('/api/blockchain', require('./routes/blockchain'))
app.use('/api/analytics', require('./routes/analytics'))

app.use((err, req, res, next) => {
  console.error('错误:', err)
  res.status(500).json({
    success: false,
    message: '服务器内部错误',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  })
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`)
  console.log('API 端点:')
  console.log('  - 认证: http://localhost:' + PORT + '/api/auth')
  console.log('  - 产品: http://localhost:' + PORT + '/api/products')
  console.log('  - 订单: http://localhost:' + PORT + '/api/orders')
  console.log('  - 区块链: http://localhost:' + PORT + '/api/blockchain')
  console.log('  - 统计: http://localhost:' + PORT + '/api/analytics')
})
