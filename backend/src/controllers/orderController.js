const db = require('../database/connection')

const orderController = {
  async getAllOrders(req, res) {
    try {
      const { page = 1, pageSize = 10, status, user_id } = req.query
      const offset = (page - 1) * pageSize
      
      let whereClause = 'WHERE 1=1'
      let params = []
      
      if (status) {
        whereClause += ' AND status = ?'
        params.push(status)
      }
      
      if (user_id) {
        whereClause += ' AND user_id = ?'
        params.push(user_id)
      }
      
      const [orders] = await db.query(
        `SELECT o.*, p.name as product_name, p.image as product_image, p.price as product_price, u.name as user_name 
         FROM orders o 
         LEFT JOIN products p ON o.product_id = p.id 
         LEFT JOIN users u ON o.user_id = u.id 
         ${whereClause} 
         ORDER BY o.created_at DESC 
         LIMIT ? OFFSET ?`,
        [...params, parseInt(pageSize), offset]
      )
      
      const [total] = await db.query(
        `SELECT COUNT(*) as count FROM orders ${whereClause}`,
        params
      )
      
      res.json({
        success: true,
        data: {
          list: orders,
          total: total[0].count,
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          totalPages: Math.ceil(total[0].count / parseInt(pageSize))
        }
      })
    } catch (error) {
      console.error('获取订单列表错误:', error)
      res.status(500).json({
        success: false,
        message: '获取订单列表失败'
      })
    }
  },
  
  async createOrder(req, res) {
    try {
      const { product_id, quantity, shipping_address } = req.body
      const user_id = req.user.id
      
      const [products] = await db.query('SELECT price, stock FROM products WHERE id = ?', [product_id])
      
      if (products.length === 0) {
        return res.status(404).json({
          success: false,
          message: '产品不存在'
        })
      }
      
      const product = products[0]
      
      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: '库存不足'
        })
      }
      
      const total_amount = product.price * quantity
      const order_no = `ORD${Date.now()}${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`
      
      const [result] = await db.query(
        'INSERT INTO orders (order_no, user_id, product_id, quantity, total_amount, shipping_address, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [order_no, user_id, product_id, quantity, total_amount, shipping_address, 'pending']
      )
      
      await db.query(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [quantity, product_id]
      )
      
      res.status(201).json({
        success: true,
        message: '订单创建成功',
        data: { id: result.insertId, order_no }
      })
    } catch (error) {
      console.error('创建订单错误:', error)
      res.status(500).json({
        success: false,
        message: '创建订单失败'
      })
    }
  },
  
  async updateOrderStatus(req, res) {
    try {
      const { id } = req.params
      const { status } = req.body
      
      const validStatuses = ['pending', 'confirmed', 'shipping', 'completed', 'cancelled']
      
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: '无效的订单状态'
        })
      }
      
      await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id])
      
      res.json({
        success: true,
        message: '订单状态更新成功'
      })
    } catch (error) {
      console.error('更新订单状态错误:', error)
      res.status(500).json({
        success: false,
        message: '更新订单状态失败'
      })
    }
  }
}

module.exports = orderController
