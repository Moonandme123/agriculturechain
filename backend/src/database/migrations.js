const db = require('./connection')

const createTables = async () => {
  const connection = await db.getConnection()
  
  try {
    await connection.beginTransaction()
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('producer', 'consumer', 'logistics', 'retailer') NOT NULL,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        avatar VARCHAR(255),
        status TINYINT DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `)
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(200) NOT NULL,
        category VARCHAR(100),
        description TEXT,
        price DECIMAL(10, 2),
        stock INT DEFAULT 0,
        unit VARCHAR(20),
        image VARCHAR(255),
        producer_id INT,
        status TINYINT DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (producer_id) REFERENCES users(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `)
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT PRIMARY KEY AUTO_INCREMENT,
        order_no VARCHAR(50) UNIQUE NOT NULL,
        user_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL,
        total_amount DECIMAL(10, 2) NOT NULL,
        status ENUM('pending', 'confirmed', 'shipping', 'completed', 'cancelled') DEFAULT 'pending',
        shipping_address VARCHAR(500),
        tracking_number VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `)
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS inventory_records (
        id INT PRIMARY KEY AUTO_INCREMENT,
        product_id INT NOT NULL,
        user_id INT NOT NULL,
        type ENUM('in', 'out') NOT NULL,
        quantity INT NOT NULL,
        remark TEXT,
        tx_hash VARCHAR(255),
        is_verified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id),
        FOREIGN KEY (user_id) REFERENCES users(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `)
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS blockchain_records (
        id INT PRIMARY KEY AUTO_INCREMENT,
        record_type VARCHAR(50) NOT NULL,
        record_id INT NOT NULL,
        data_hash VARCHAR(255) NOT NULL,
        previous_hash VARCHAR(255),
        tx_hash VARCHAR(255),
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `)
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS analytics_data (
        id INT PRIMARY KEY AUTO_INCREMENT,
        date DATE NOT NULL,
        user_type VARCHAR(20),
        metric_type VARCHAR(50),
        metric_value INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_date_metric (date, user_type, metric_type)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `)
    
    await connection.commit()
    console.log('数据库表创建成功')
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

module.exports = { createTables }
