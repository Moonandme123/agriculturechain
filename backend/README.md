# 农链平台后端 API

基于 Node.js + Express + MySQL 的农链平台后端服务

## 功能特性

- ✅ 用户认证与权限管理
- ✅ 农产品数据管理
- ✅ 订单与交易管理
- ✅ 区块链数据存储与验证
- ✅ 数据分析与报表

## 项目结构

```
backend/
├── src/
│   ├── controllers/      # 控制器
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── orderController.js
│   │   ├── blockchainController.js
│   │   └── analyticsController.js
│   ├── middleware/       # 中间件
│   │   └── auth.js
│   ├── routes/           # 路由
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── orders.js
│   │   ├── blockchain.js
│   │   └── analytics.js
│   ├── database/         # 数据库相关
│   │   ├── connection.js
│   │   ├── migrations.js
│   │   └── seed.js
│   └── server.js         # 服务器入口
├── uploads/              # 文件上传目录
├── package.json
└── .env
```

## 安装与运行

### 1. 安装依赖

```bash
cd backend
npm install
```

### 2. 配置数据库

修改 `.env` 文件中的数据库配置：

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=nonglian
```

### 3. 创建数据库表

```bash
npm run seed
```

### 4. 启动服务器

```bash
npm run dev
```

服务器将在 http://localhost:3000 运行

## API 端点

### 认证相关

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/userinfo` - 获取用户信息 (需要认证)
- `PUT /api/auth/profile` - 更新用户资料 (需要认证)

### 产品相关

- `GET /api/products` - 获取产品列表
- `GET /api/products/:id` - 获取产品详情
- `POST /api/products` - 创建产品 (需要认证，仅生产方)
- `PUT /api/products/:id` - 更新产品 (需要认证)
- `DELETE /api/products/:id` - 删除产品 (需要认证，仅生产方)
- `PATCH /api/products/:id/stock` - 更新库存 (需要认证)

### 订单相关

- `GET /api/orders` - 获取订单列表 (需要认证)
- `POST /api/orders` - 创建订单 (需要认证)
- `PATCH /api/orders/:id/status` - 更新订单状态 (需要认证)

### 区块链相关

- `GET /api/blockchain` - 获取区块链记录列表
- `POST /api/blockchain` - 添加区块链记录 (需要认证)
- `GET /api/blockchain/stats` - 获取区块链统计信息
- `GET /api/blockchain/verify/:id` - 验证区块链记录

### 统计相关

- `GET /api/analytics/stats` - 获取统计数据
- `GET /api/analytics/dashboard` - 获取仪表盘统计
- `POST /api/analytics/stats` - 保存统计数据 (需要认证，仅生产方)

## 数据库表结构

### users (用户表)
- id, username, password, role, name, phone, avatar, status, created_at, updated_at

### products (产品表)
- id, name, category, description, price, stock, unit, image, producer_id, status, created_at, updated_at

### orders (订单表)
- id, order_no, user_id, product_id, quantity, total_amount, status, shipping_address, tracking_number, created_at, updated_at

### inventory_records (库存记录表)
- id, product_id, user_id, type, quantity, remark, tx_hash, is_verified, created_at

### blockchain_records (区块链记录表)
- id, record_type, record_id, data_hash, previous_hash, tx_hash, timestamp

### analytics_data (统计数据表)
- id, date, user_type, metric_type, metric_value, created_at

## 技术栈

- Node.js + Express
- MySQL
- JWT 认证
- bcryptjs 密码加密
- CORS 支持

## 开发说明

- 修改 `.env` 文件进行环境配置
- 使用 `npm run dev` 进行开发模式运行
- 使用 `npm start` 进行生产模式运行
- 使用 `npm run seed` 初始化种子数据

## 许可证

MIT
