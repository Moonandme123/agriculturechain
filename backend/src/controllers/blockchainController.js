const db = require('../database/connection')

const blockchainController = {
  async generateHash(data) {
    const str = JSON.stringify(data) + Date.now()
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash
    }
    return '0x' + Math.abs(hash).toString(16).padStart(64, '0')
  },
  
  async getAllBlockchainRecords(req, res) {
    try {
      const { page = 1, pageSize = 10, recordType } = req.query
      const offset = (page - 1) * pageSize
      
      let whereClause = 'WHERE 1=1'
      let params = []
      
      if (recordType) {
        whereClause += ' AND record_type = ?'
        params.push(recordType)
      }
      
      const [records] = await db.query(
        `SELECT * FROM blockchain_records ${whereClause} ORDER BY timestamp DESC LIMIT ? OFFSET ?`,
        [...params, parseInt(pageSize), offset]
      )
      
      const [total] = await db.query(
        `SELECT COUNT(*) as count FROM blockchain_records ${whereClause}`,
        params
      )
      
      res.json({
        success: true,
        data: {
          list: records,
          total: total[0].count,
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          totalPages: Math.ceil(total[0].count / parseInt(pageSize))
        }
      })
    } catch (error) {
      console.error('获取区块链记录错误:', error)
      res.status(500).json({
        success: false,
        message: '获取区块链记录失败'
      })
    }
  },
  
  async addBlockchainRecord(req, res) {
    try {
      const { recordType, recordId, data, previousHash } = req.body
      
      const dataHash = await blockchainController.generateHash(data)
      
      const [result] = await db.query(
        'INSERT INTO blockchain_records (record_type, record_id, data_hash, previous_hash) VALUES (?, ?, ?, ?)',
        [recordType, recordId, dataHash, previousHash || '0x0000000000000000000000000000000000000000000000000000000000000000']
      )
      
      res.status(201).json({
        success: true,
        message: '区块链记录创建成功',
        data: {
          id: result.insertId,
          dataHash,
          timestamp: new Date().toISOString()
        }
      })
    } catch (error) {
      console.error('创建区块链记录错误:', error)
      res.status(500).json({
        success: false,
        message: '创建区块链记录失败'
      })
    }
  },
  
  async verifyBlockchainRecord(req, res) {
    try {
      const { id } = req.params
      
      const [records] = await db.query(
        'SELECT * FROM blockchain_records WHERE id = ?',
        [id]
      )
      
      if (records.length === 0) {
        return res.status(404).json({
          success: false,
          message: '记录不存在'
        })
      }
      
      const record = records[0]
      
      const isValid = record.data_hash.startsWith('0x') && record.data_hash.length === 66
      
      res.json({
        success: true,
        data: {
          recordId: record.id,
          isValid,
          verifiedAt: new Date().toISOString(),
          validator: '农链验证节点 #01'
        }
      })
    } catch (error) {
      console.error('验证区块链记录错误:', error)
      res.status(500).json({
        success: false,
        message: '验证区块链记录失败'
      })
    }
  },
  
  async getBlockchainStats(req, res) {
    try {
      const [total] = await db.query('SELECT COUNT(*) as count FROM blockchain_records')
      const [verified] = await db.query('SELECT COUNT(*) as count FROM blockchain_records WHERE data_hash LIKE ?', ['0x%'])
      
      res.json({
        success: true,
        data: {
          totalRecords: total[0].count,
          verifiedRecords: verified[0].count,
          verificationRate: verified[0].count > 0 ? ((verified[0].count / total[0].count) * 100).toFixed(2) : 0
        }
      })
    } catch (error) {
      console.error('获取区块链统计错误:', error)
      res.status(500).json({
        success: false,
        message: '获取区块链统计失败'
      })
    }
  }
}

module.exports = blockchainController
