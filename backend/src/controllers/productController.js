const db = require('../database/connection')

const productController = {
  async getAllProducts(req, res) {
    try {
      const { page = 1, pageSize = 10, category, keyword } = req.query
      const offset = (page - 1) * pageSize
      
      let whereClause = 'WHERE 1=1'
      let params = []
      
      if (category) {
        whereClause += ' AND category = ?'
        params.push(category)
      }
      
      if (keyword) {
        whereClause += ' AND (name LIKE ? OR description LIKE ?)'
        params.push(`%${keyword}%`, `%${keyword}%`)
      }
      
      const [products] = await db.query(
        `SELECT p.*, u.name as producer_name, u.phone as producer_phone 
         FROM products p 
         LEFT JOIN users u ON p.producer_id = u.id 
         ${whereClause} 
         LIMIT ? OFFSET ?`,
        [...params, parseInt(pageSize), offset]
      )
      
      const [total] = await db.query(
        `SELECT COUNT(*) as count FROM products p ${whereClause}`,
        params
      )
      
      res.json({
        success: true,
        data: {
          list: products,
          total: total[0].count,
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          totalPages: Math.ceil(total[0].count / parseInt(pageSize))
        }
      })
    } catch (error) {
      console.error('获取产品列表错误:', error)
      res.status(500).json({
        success: false,
        message: '获取产品列表失败'
      })
    }
  },
  
  async getProductById(req, res) {
    try {
      const { id } = req.params
      
      const [products] = await db.query(
        `SELECT p.*, u.name as producer_name, u.phone as producer_phone 
         FROM products p 
         LEFT JOIN users u ON p.producer_id = u.id 
         WHERE p.id = ?`,
        [id]
      )
      
      if (products.length === 0) {
        return res.status(404).json({
          success: false,
          message: '产品不存在'
        })
      }
      
      res.json({
        success: true,
        data: products[0]
      })
    } catch (error) {
      console.error('获取产品详情错误:', error)
      res.status(500).json({
        success: false,
        message: '获取产品详情失败'
      })
    }
  },
  
  async createProduct(req, res) {
    try {
      const { name, category, description, price, stock, unit, producer_id } = req.body
      
      const [result] = await db.query(
        'INSERT INTO products (name, category, description, price, stock, unit, producer_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [name, category, description, price, stock, unit, producer_id]
      )
      
      res.status(201).json({
        success: true,
        message: '产品创建成功',
        data: { id: result.insertId }
      })
    } catch (error) {
      console.error('创建产品错误:', error)
      res.status(500).json({
        success: false,
        message: '创建产品失败'
      })
    }
  },
  
  async updateProduct(req, res) {
    try {
      const { id } = req.params
      const { name, category, description, price, stock, unit } = req.body
      
      const [result] = await db.query(
        'UPDATE products SET name = ?, category = ?, description = ?, price = ?, stock = ?, unit = ? WHERE id = ?',
        [name, category, description, price, stock, unit, id]
      )
      
      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: '产品不存在'
        })
      }
      
      res.json({
        success: true,
        message: '产品更新成功'
      })
    } catch (error) {
      console.error('更新产品错误:', error)
      res.status(500).json({
        success: false,
        message: '更新产品失败'
      })
    }
  },
  
  async deleteProduct(req, res) {
    try {
      const { id } = req.params
      
      await db.query('DELETE FROM products WHERE id = ?', [id])
      
      res.json({
        success: true,
        message: '产品删除成功'
      })
    } catch (error) {
      console.error('删除产品错误:', error)
      res.status(500).json({
        success: false,
        message: '删除产品失败'
      })
    }
  },
  
  async updateStock(req, res) {
    try {
      const { id } = req.params
      const { quantity, type } = req.body
      
      const [product] = await db.query('SELECT stock FROM products WHERE id = ?', [id])
      
      if (product.length === 0) {
        return res.status(404).json({
          success: false,
          message: '产品不存在'
        })
      }
      
      let newStock = product[0].stock
      
      if (type === 'in') {
        newStock += quantity
      } else if (type === 'out') {
        if (newStock < quantity) {
          return res.status(400).json({
            success: false,
            message: '库存不足'
          })
        }
        newStock -= quantity
      }
      
      await db.query('UPDATE products SET stock = ? WHERE id = ?', [newStock, id])
      
      res.json({
        success: true,
        message: '库存更新成功',
        data: { newStock }
      })
    } catch (error) {
      console.error('更新库存错误:', error)
      res.status(500).json({
        success: false,
        message: '更新库存失败'
      })
    }
  }
}

module.exports = productController
