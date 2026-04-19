const db = require('./connection')
const { createTables } = require('./migrations')

const seedData = async () => {
  const connection = await db.getConnection()
  
  try {
    await connection.beginTransaction()
    
    const users = [
      {
        username: 'producer123',
        password: await require('bcryptjs').hash('123456', 10),
        role: 'producer',
        name: '生产方张三',
        phone: '13800138000'
      },
      {
        username: 'consumer123',
        password: await require('bcryptjs').hash('123456', 10),
        role: 'consumer',
        name: '消费方李四',
        phone: '13800138001'
      },
      {
        username: 'logistics123',
        password: await require('bcryptjs').hash('123456', 10),
        role: 'logistics',
        name: '物流方王五',
        phone: '13800138002'
      },
      {
        username: 'retailer123',
        password: await require('bcryptjs').hash('123456', 10),
        role: 'retailer',
        name: '零售方赵六',
        phone: '13800138003'
      }
    ]
    
    for (const user of users) {
      await connection.execute(
        'INSERT INTO users (username, password, role, name, phone) VALUES (?, ?, ?, ?, ?)',
        [user.username, user.password, user.role, user.name, user.phone]
      )
    }
    
    const products = [
      {
        name: '有机大米',
        category: '粮食',
        description: '优质有机大米，产地直供',
        price: 15.99,
        stock: 1000,
        unit: '公斤',
        producer_id: 1
      },
      {
        name: '新鲜西红柿',
        category: '蔬菜',
        description: '绿色种植，无农药残留',
        price: 6.50,
        stock: 500,
        unit: '公斤',
        producer_id: 1
      },
      {
        name: '有机苹果',
        category: '水果',
        description: '自家果园种植，口感脆甜',
        price: 12.00,
        stock: 300,
        unit: '公斤',
        producer_id: 1
      }
    ]
    
    for (const product of products) {
      await connection.execute(
        'INSERT INTO products (name, category, description, price, stock, unit, producer_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [product.name, product.category, product.description, product.price, product.stock, product.unit, product.producer_id]
      )
    }
    
    await connection.commit()
    console.log('种子数据插入成功')
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

module.exports = { seedData }
