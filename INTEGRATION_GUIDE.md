# 农链平台前后端集成指南

## 后端 API 集成说明

### 1. 安装后端依赖

```bash
cd backend
npm install
```

### 2. 配置数据库

修改 `backend/.env` 文件中的数据库配置：

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=nonglian
```

### 3. 创建数据库

```sql
CREATE DATABASE nonglian CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. 运行数据库迁移

```bash
cd backend
node src/database/migrations.js
```

### 5. 初始化种子数据

```bash
cd backend
node src/database/seed.js
```

### 6. 启动后端服务器

```bash
cd backend
npm run dev
```

后端服务器将在 http://localhost:3000 运行

### 7. 配置前端 API 地址

前端默认使用 `http://localhost:3000/api` 作为 API 地址。

如果需要修改，在 `.env` 文件中添加：

```
VUE_APP_API_BASE_URL=http://localhost:3000/api
```

### 8. 启动前端开发服务器

```bash
npm run dev
```

## API 端点列表

### 认证相关

| 方法 | 端点 | 描述 |
|------|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| GET | /api/auth/userinfo | 获取用户信息 |
| PUT | /api/auth/profile | 更新用户资料 |

### 产品相关

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/products | 获取产品列表 |
| GET | /api/products/:id | 获取产品详情 |
| POST | /api/products | 创建产品 |
| PUT | /api/products/:id | 更新产品 |
| DELETE | /api/products/:id | 删除产品 |
| PATCH | /api/products/:id/stock | 更新库存 |

### 订单相关

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/orders | 获取订单列表 |
| POST | /api/orders | 创建订单 |
| PATCH | /api/orders/:id/status | 更新订单状态 |

### 区块链相关

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/blockchain | 获取区块链记录 |
| POST | /api/blockchain | 添加区块链记录 |
| GET | /api/blockchain/stats | 获取区块链统计 |
| GET | /api/blockchain/verify/:id | 验证区块链记录 |

### 统计相关

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/analytics/stats | 获取统计数据 |
| GET | /api/analytics/dashboard | 获取仪表盘统计 |
| POST | /api/analytics/stats | 保存统计数据 |

## 数据库表结构

### users (用户表)
```sql
CREATE TABLE users (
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
```

### products (产品表)
```sql
CREATE TABLE products (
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
```

### orders (订单表)
```sql
CREATE TABLE orders (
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
```

### inventory_records (库存记录表)
```sql
CREATE TABLE inventory_records (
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
```

### blockchain_records (区块链记录表)
```sql
CREATE TABLE blockchain_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  record_type VARCHAR(50) NOT NULL,
  record_id INT NOT NULL,
  data_hash VARCHAR(255) NOT NULL,
  previous_hash VARCHAR(255),
  tx_hash VARCHAR(255),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
```

### analytics_data (统计数据表)
```sql
CREATE TABLE analytics_data (
  id INT PRIMARY KEY AUTO_INCREMENT,
  date DATE NOT NULL,
  user_type VARCHAR(20),
  metric_type VARCHAR(50),
  metric_value INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_date_metric (date, user_type, metric_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
```

## 默认账户

系统预置了以下测试账户：

| 角色 | 用户名 | 密码 | 名称 |
|------|--------|------|------|
| 生产方 | producer123 | 123456 | 生产方张三 |
| 消费方 | consumer123 | 123456 | 消费方李四 |
| 物流方 | logistics123 | 123456 | 物流方王五 |
| 零售方 | retailer123 | 123456 | 零售方赵六 |

## 前端 API 调用示例

```javascript
import { authApi, productApi, orderApi } from '@/api'

// 登录
const response = await authApi.login({
  username: 'producer123',
  password: '123456'
})

// 获取产品列表
const products = await productApi.getAllProducts({
  page: 1,
  pageSize: 10,
  category: '粮食'
})

// 创建订单
const order = await orderApi.createOrder({
  product_id: 1,
  quantity: 5,
  shipping_address: '北京市朝阳区...'
})
```

## 错误处理

所有 API 返回格式：

```json
{
  "success": true/false,
  "message": "错误信息",
  "data": {}
}
```

### HTTP 状态码

- 200: 请求成功
- 201: 创建成功
- 400: 请求参数错误
- 401: 未授权
- 403: 禁止访问
- 404: 资源不存在
- 500: 服务器内部错误

## 注意事项

1. 确保后端服务器在前端服务器之前启动
2. 修改 API 地址后需要重启前端开发服务器
3. 生产环境请修改 JWT_SECRET 和数据库密码
4. 建议使用 HTTPS 传输敏感数据
