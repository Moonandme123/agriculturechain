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
    mode: 'mock',
    endpoints: {
      auth: '/api/auth',
      products: '/api/products',
      orders: '/api/orders',
      blockchain: '/api/blockchain',
      analytics: '/api/analytics'
    }
  })
})

// 模拟用户数据
const users = [
  {
    id: 1,
    username: 'producer123',
    password: '123456',
    role: 'producer',
    name: '生产方张三',
    phone: '13800138000',
    avatar: '🌾'
  },
  {
    id: 2,
    username: 'consumer123',
    password: '123456',
    role: 'consumer',
    name: '消费方李四',
    phone: '13800138001',
    avatar: '🛒'
  },
  {
    id: 3,
    username: 'logistics123',
    password: '123456',
    role: 'logistics',
    name: '物流方王五',
    phone: '13800138002',
    avatar: '🚚'
  },
  {
    id: 4,
    username: 'retailer123',
    password: '123456',
    role: 'retailer',
    name: '零售方赵六',
    phone: '13800138003',
    avatar: '🏪'
  }
]

// JWT 模拟
const JWT_SECRET = process.env.JWT_SECRET || 'nonglian_mock_secret_key'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

const generateToken = (userId, role) => {
  return Buffer.from(JSON.stringify({ id: userId, role: role, time: Date.now() })).toString('base64')
}

// 认证中间件
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // 如果是登录注册接口，跳过认证
    if (req.path === '/login' || req.path === '/register') {
      return next()
    }
    return res.status(401).json({
      success: false,
      message: '未提供认证令牌'
    })
  }
  
  const token = authHeader.substring(7)
  try {
    const decoded = JSON.parse(Buffer.from(token, 'base64').toString())
    req.user = decoded
    next()
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: '令牌无效或已过期'
    })
  }
}

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '未授权访问'
      })
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: '没有访问权限'
      })
    }
    
    next()
  }
}

// 认证路由
app.post('/api/auth/register', (req, res) => {
  const { username, password, role, name, phone } = req.body
  
  const existingUser = users.find(u => u.username === username)
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: '用户名已存在'
    })
  }
  
  const newUser = {
    id: users.length + 1,
    username,
    password,
    role,
    name,
    phone,
    avatar: '👤'
  }
  
  users.push(newUser)
  
  const token = generateToken(newUser.id, role)
  
  res.status(201).json({
    success: true,
    message: '注册成功',
    data: {
      id: newUser.id,
      username,
      role,
      name,
      phone,
      token
    }
  })
})

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body
  
  const user = users.find(u => u.username === username && u.password === password)
  
  if (!user) {
    return res.status(401).json({
      success: false,
      message: '用户名或密码错误'
    })
  }
  
  const token = generateToken(user.id, user.role)
  
  res.json({
    success: true,
    message: '登录成功',
    data: {
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
      phone: user.phone,
      avatar: user.avatar,
      token
    }
  })
})

app.get('/api/auth/userinfo', authenticate, (req, res) => {
  const user = users.find(u => u.id === req.user.id)
  
  if (!user) {
    return res.status(404).json({
      success: false,
      message: '用户不存在'
    })
  }
  
  res.json({
    success: true,
    data: {
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
      phone: user.phone,
      avatar: user.avatar
    }
  })
})

app.put('/api/auth/profile', authenticate, (req, res) => {
  const { name, phone, avatar } = req.body
  const user = users.find(u => u.id === req.user.id)
  
  if (user) {
    user.name = name || user.name
    user.phone = phone || user.phone
    user.avatar = avatar || user.avatar
  }
  
  res.json({
    success: true,
    message: '资料更新成功'
  })
})

// 产品路由
const products = [
  { id: 1, name: '有机大米', category: '粮食', description: '优质有机大米，产地直供', price: 15.99, stock: 1000, unit: '公斤', producer_id: 1, image: '' },
  { id: 2, name: '新鲜西红柿', category: '蔬菜', description: '绿色种植，无农药残留', price: 6.50, stock: 500, unit: '公斤', producer_id: 1, image: '' },
  { id: 3, name: '有机苹果', category: '水果', description: '自家果园种植，口感脆甜', price: 12.00, stock: 300, unit: '公斤', producer_id: 1, image: '' }
]

app.get('/api/products', (req, res) => {
  const { page = 1, pageSize = 10, category, keyword } = req.query
  let filteredProducts = products
  
  if (category) {
    filteredProducts = filteredProducts.filter(p => p.category === category)
  }
  
  if (keyword) {
    filteredProducts = filteredProducts.filter(p => 
      p.name.includes(keyword) || p.description.includes(keyword)
    )
  }
  
  const total = filteredProducts.length
  const startIndex = (page - 1) * pageSize
  const endIndex = startIndex + parseInt(pageSize)
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex)
  
  res.json({
    success: true,
    data: {
      list: paginatedProducts,
      total,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(total / parseInt(pageSize))
    }
  })
})

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id))
  
  if (!product) {
    return res.status(404).json({
      success: false,
      message: '产品不存在'
    })
  }
  
  res.json({
    success: true,
    data: product
  })
})

app.post('/api/products', authenticate, authorize('producer'), (req, res) => {
  const { name, category, description, price, stock, unit } = req.body
  
  const newProduct = {
    id: products.length + 1,
    name,
    category,
    description,
    price,
    stock,
    unit,
    producer_id: req.user.id,
    image: ''
  }
  
  products.push(newProduct)
  
  res.status(201).json({
    success: true,
    message: '产品创建成功',
    data: { id: newProduct.id }
  })
})

app.put('/api/products/:id', authenticate, (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id))
  
  if (!product) {
    return res.status(404).json({
      success: false,
      message: '产品不存在'
    })
  }
  
  const { name, category, description, price, stock, unit } = req.body
  product.name = name || product.name
  product.category = category || product.category
  product.description = description || product.description
  product.price = price || product.price
  product.stock = stock || product.stock
  product.unit = unit || product.unit
  
  res.json({
    success: true,
    message: '产品更新成功'
  })
})

app.delete('/api/products/:id', authenticate, authorize('producer'), (req, res) => {
  const index = products.findIndex(p => p.id === parseInt(req.params.id))
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: '产品不存在'
    })
  }
  
  products.splice(index, 1)
  
  res.json({
    success: true,
    message: '产品删除成功'
  })
})

app.patch('/api/products/:id/stock', authenticate, (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id))
  
  if (!product) {
    return res.status(404).json({
      success: false,
      message: '产品不存在'
    })
  }
  
  const { quantity, type } = req.body
  
  if (type === 'in') {
    product.stock += quantity
  } else if (type === 'out') {
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: '库存不足'
      })
    }
    product.stock -= quantity
  }
  
  res.json({
    success: true,
    message: '库存更新成功',
    data: { newStock: product.stock }
  })
})

// 订单路由
const orders = []

app.get('/api/orders', authenticate, (req, res) => {
  const { page = 1, pageSize = 10, status } = req.query
  
  let filteredOrders = orders
  
  if (status) {
    filteredOrders = filteredOrders.filter(o => o.status === status)
  }
  
  const total = filteredOrders.length
  const startIndex = (page - 1) * pageSize
  const endIndex = startIndex + parseInt(pageSize)
  const paginatedOrders = filteredOrders.slice(startIndex, endIndex)
  
  res.json({
    success: true,
    data: {
      list: paginatedOrders,
      total,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(total / parseInt(pageSize))
    }
  })
})

app.post('/api/orders', authenticate, (req, res) => {
  const { product_id, quantity, shipping_address } = req.body
  
  const product = products.find(p => p.id === product_id)
  
  if (!product) {
    return res.status(404).json({
      success: false,
      message: '产品不存在'
    })
  }
  
  if (product.stock < quantity) {
    return res.status(400).json({
      success: false,
      message: '库存不足'
    })
  }
  
  const total_amount = product.price * quantity
  const order_no = `ORD${Date.now()}${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`
  
  const newOrder = {
    id: orders.length + 1,
    order_no,
    user_id: req.user.id,
    product_id,
    quantity,
    total_amount,
    shipping_address,
    status: 'pending',
    created_at: new Date().toISOString()
  }
  
  orders.push(newOrder)
  
  product.stock -= quantity
  
  res.status(201).json({
    success: true,
    message: '订单创建成功',
    data: { id: newOrder.id, order_no }
  })
})

app.patch('/api/orders/:id/status', authenticate, (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id))
  
  if (!order) {
    return res.status(404).json({
      success: false,
      message: '订单不存在'
    })
  }
  
  const { status } = req.body
  const validStatuses = ['pending', 'confirmed', 'shipping', 'completed', 'cancelled']
  
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: '无效的订单状态'
    })
  }
  
  order.status = status
  order.updated_at = new Date().toISOString()
  
  res.json({
    success: true,
    message: '订单状态更新成功'
  })
})

// 区块链路由
const blockchainRecords = []

app.get('/api/blockchain', (req, res) => {
  const { page = 1, pageSize = 10, recordType } = req.query
  
  let filteredRecords = blockchainRecords
  
  if (recordType) {
    filteredRecords = filteredRecords.filter(r => r.record_type === recordType)
  }
  
  const total = filteredRecords.length
  const startIndex = (page - 1) * pageSize
  const endIndex = startIndex + parseInt(pageSize)
  const paginatedRecords = filteredRecords.slice(startIndex, endIndex)
  
  res.json({
    success: true,
    data: {
      list: paginatedRecords,
      total,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(total / parseInt(pageSize))
    }
  })
})

app.post('/api/blockchain', authenticate, (req, res) => {
  const { recordType, recordId, data, previousHash } = req.body
  
  const dataHash = '0x' + Buffer.from(JSON.stringify(data) + Date.now()).toString('hex').padStart(64, '0')
  
  const newRecord = {
    id: blockchainRecords.length + 1,
    record_type: recordType,
    record_id: recordId,
    data_hash: dataHash,
    previous_hash: previousHash || '0x0000000000000000000000000000000000000000000000000000000000000000',
    tx_hash: dataHash,
    timestamp: new Date().toISOString()
  }
  
  blockchainRecords.push(newRecord)
  
  res.status(201).json({
    success: true,
    message: '区块链记录创建成功',
    data: {
      id: newRecord.id,
      dataHash,
      timestamp: newRecord.timestamp
    }
  })
})

app.get('/api/blockchain/stats', (req, res) => {
  const total = blockchainRecords.length
  const verified = blockchainRecords.filter(r => r.data_hash.startsWith('0x')).length
  
  res.json({
    success: true,
    data: {
      totalRecords: total,
      verifiedRecords: verified,
      verificationRate: total > 0 ? ((verified / total) * 100).toFixed(2) : 0
    }
  })
})

app.get('/api/blockchain/verify/:id', (req, res) => {
  const record = blockchainRecords.find(r => r.id === parseInt(req.params.id))
  
  if (!record) {
    return res.status(404).json({
      success: false,
      message: '记录不存在'
    })
  }
  
  const isValid = record.data_hash.startsWith('0x') && record.data_hash.length >= 66
  
  res.json({
    success: true,
    data: {
      recordId: record.id,
      isValid,
      verifiedAt: new Date().toISOString(),
      validator: '农链验证节点 #01'
    }
  })
})

// 统计路由
const analyticsData = []

app.get('/api/analytics/stats', (req, res) => {
  const { startDate, endDate } = req.query
  
  let filteredData = analyticsData
  
  if (startDate) {
    filteredData = filteredData.filter(d => d.date >= startDate)
  }
  
  if (endDate) {
    filteredData = filteredData.filter(d => d.date <= endDate)
  }
  
  res.json({
    success: true,
    data: filteredData
  })
})

app.get('/api/analytics/dashboard', (req, res) => {
  const usersByRole = users.reduce((acc, user) => {
    acc[user.role] = (acc[user.role] || 0) + 1
    return acc
  }, {})
  
  const productsCount = products.length
  const ordersByStatus = orders.reduce((acc, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1
    return acc
  }, {})
  
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0)
  
  res.json({
    success: true,
    data: {
      users: Object.entries(usersByRole).map(([role, count]) => ({ role, count })),
      products: productsCount,
      orders: Object.entries(ordersByStatus).map(([status, count]) => ({ status, count })),
      inventory: totalStock
    }
  })
})

app.post('/api/analytics/stats', authenticate, authorize('producer'), (req, res) => {
  const { date, user_type, metric_type, metric_value } = req.body
  
  const existingIndex = analyticsData.findIndex(
    d => d.date === date && d.user_type === user_type && d.metric_type === metric_type
  )
  
  if (existingIndex > -1) {
    analyticsData[existingIndex].metric_value = metric_value
  } else {
    analyticsData.push({
      id: analyticsData.length + 1,
      date,
      user_type,
      metric_type,
      metric_value,
      created_at: new Date().toISOString()
    })
  }
  
  res.json({
    success: true,
    message: '统计数据保存成功'
  })
})

// 错误处理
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
  console.log(``)
  console.log(`========================================`)
  console.log(`  农链平台 API 服务 (Mock 模式)`)
  console.log(`========================================`)
  console.log(`  服务器运行在 http://localhost:${PORT}`)
  console.log(`  模式: Mock (无数据库)`)
  console.log(``)
  console.log(`  API 端点:`)
  console.log(`    - 认证: http://localhost:${PORT}/api/auth`)
  console.log(`    - 产品: http://localhost:${PORT}/api/products`)
  console.log(`    - 订单: http://localhost:${PORT}/api/orders`)
  console.log(`    - 区块链: http://localhost:${PORT}/api/blockchain`)
  console.log(`    - 统计: http://localhost:${PORT}/api/analytics`)
  console.log(``)
  console.log(`  测试账户:`)
  console.log(`    - 生产方: producer123 / 123456`)
  console.log(`    - 消费方: consumer123 / 123456`)
  console.log(`    - 物流方: logistics123 / 123456`)
  console.log(`    - 零售方: retailer123 / 123456`)
  console.log(``)
})
