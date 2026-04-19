const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('../database/connection')

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key_here_change_in_production'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role: role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  )
}

const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10)
}

const verifyPassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword)
}

const authController = {
  async register(req, res) {
    try {
      const { username, password, role, name, phone } = req.body
      
      const existingUser = await db.query(
        'SELECT id FROM users WHERE username = ?',
        [username]
      )
      
      if (existingUser[0].length > 0) {
        return res.status(400).json({
          success: false,
          message: '用户名已存在'
        })
      }
      
      const hashedPassword = await hashPassword(password)
      
      const [result] = await db.query(
        'INSERT INTO users (username, password, role, name, phone) VALUES (?, ?, ?, ?, ?)',
        [username, hashedPassword, role, name, phone]
      )
      
      const token = generateToken(result.insertId, role)
      
      res.status(201).json({
        success: true,
        message: '注册成功',
        data: {
          id: result.insertId,
          username,
          role,
          name,
          phone,
          token
        }
      })
    } catch (error) {
      console.error('注册错误:', error)
      res.status(500).json({
        success: false,
        message: '注册失败，请稍后重试'
      })
    }
  },
  
  async login(req, res) {
    try {
      const { username, password } = req.body
      
      const [users] = await db.query(
        'SELECT id, username, password, role, name, phone, status FROM users WHERE username = ?',
        [username]
      )
      
      if (users.length === 0) {
        return res.status(401).json({
          success: false,
          message: '用户名或密码错误'
        })
      }
      
      const user = users[0]
      
      if (user.status !== 1) {
        return res.status(403).json({
          success: false,
          message: '账户已被禁用'
        })
      }
      
      const isPasswordValid = await verifyPassword(password, user.password)
      
      if (!isPasswordValid) {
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
          token
        }
      })
    } catch (error) {
      console.error('登录错误:', error)
      res.status(500).json({
        success: false,
        message: '登录失败，请稍后重试'
      })
    }
  },
  
  async getUserInfo(req, res) {
    try {
      const userId = req.user.id
      
      const [users] = await db.query(
        'SELECT id, username, role, name, phone, avatar, status, created_at FROM users WHERE id = ?',
        [userId]
      )
      
      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: '用户不存在'
        })
      }
      
      res.json({
        success: true,
        data: users[0]
      })
    } catch (error) {
      console.error('获取用户信息错误:', error)
      res.status(500).json({
        success: false,
        message: '获取用户信息失败'
      })
    }
  },
  
  async updateProfile(req, res) {
    try {
      const userId = req.user.id
      const { name, phone, avatar } = req.body
      
      await db.query(
        'UPDATE users SET name = ?, phone = ?, avatar = ? WHERE id = ?',
        [name, phone, avatar, userId]
      )
      
      res.json({
        success: true,
        message: '资料更新成功'
      })
    } catch (error) {
      console.error('更新资料错误:', error)
      res.status(500).json({
        success: false,
        message: '更新资料失败'
      })
    }
  }
}

module.exports = authController
