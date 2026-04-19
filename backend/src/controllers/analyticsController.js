const db = require('../database/connection')

const analyticsController = {
  async getDailyStats(req, res) {
    try {
      const { startDate, endDate } = req.query
      
      let whereClause = 'WHERE 1=1'
      let params = []
      
      if (startDate) {
        whereClause += ' AND date >= ?'
        params.push(startDate)
      }
      
      if (endDate) {
        whereClause += ' AND date <= ?'
        params.push(endDate)
      }
      
      const [stats] = await db.query(
        `SELECT date, user_type, metric_type, metric_value 
         FROM analytics_data ${whereClause} ORDER BY date DESC`,
        params
      )
      
      res.json({
        success: true,
        data: stats
      })
    } catch (error) {
      console.error('获取统计数据错误:', error)
      res.status(500).json({
        success: false,
        message: '获取统计数据失败'
      })
    }
  },
  
  async getDashboardStats(req, res) {
    try {
      const [users] = await db.query('SELECT role, COUNT(*) as count FROM users GROUP BY role')
      const [products] = await db.query('SELECT COUNT(*) as count FROM products WHERE status = 1')
      const [orders] = await db.query('SELECT status, COUNT(*) as count FROM orders GROUP BY status')
      const [inventory] = await db.query('SELECT SUM(stock) as total_stock FROM products WHERE status = 1')
      
      res.json({
        success: true,
        data: {
          users: users,
          products: products[0].count,
          orders: orders,
          inventory: inventory[0].total_stock || 0
        }
      })
    } catch (error) {
      console.error('获取仪表盘统计错误:', error)
      res.status(500).json({
        success: false,
        message: '获取仪表盘统计失败'
      })
    }
  },
  
  async saveDailyStats(req, res) {
    try {
      const { date, user_type, metric_type, metric_value } = req.body
      
      const [existing] = await db.query(
        'SELECT id FROM analytics_data WHERE date = ? AND user_type = ? AND metric_type = ?',
        [date, user_type, metric_type]
      )
      
      if (existing.length > 0) {
        await db.query(
          'UPDATE analytics_data SET metric_value = ? WHERE id = ?',
          [metric_value, existing[0].id]
        )
      } else {
        await db.query(
          'INSERT INTO analytics_data (date, user_type, metric_type, metric_value) VALUES (?, ?, ?, ?)',
          [date, user_type, metric_type, metric_value]
        )
      }
      
      res.json({
        success: true,
        message: '统计数据保存成功'
      })
    } catch (error) {
      console.error('保存统计数据错误:', error)
      res.status(500).json({
        success: false,
        message: '保存统计数据失败'
      })
    }
  }
}

module.exports = analyticsController
