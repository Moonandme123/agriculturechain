# 后端启动指南

## 1. 安装 MySQL

如果您还没有安装 MySQL，请先安装 MySQL 数据库。

## 2. 配置数据库

### 方法一：使用 SQL 脚本（推荐）

1. 打开 MySQL 命令行或使用 MySQL 客户端工具（如 Navicat、MySQL Workbench）
2. 运行 `backend/database/init.sql` 文件

### 方法二：手动创建

1. 创建数据库：
```sql
CREATE DATABASE nonglian CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. 使用数据库并运行 `backend/database/init.sql` 中的建表语句

## 3. 配置 .env 文件

修改 `backend/.env` 文件中的数据库密码：

```env
DB_PASSWORD=你的MySQL密码
```

## 4. 安装依赖（已完成）

```bash
cd backend
npm install
```

## 5. 初始化数据库

```bash
cd backend
node src/database/seed.js
```

## 6. 启动后端服务器

```bash
cd backend
npm run dev
```

服务器将在 http://localhost:3000 运行

## 7. 验证后端是否启动成功

打开浏览器访问：http://localhost:3000

应该看到：
```json
{
  "message": "农链平台 API 服务",
  "version": "1.0.0",
  "status": "running",
  "endpoints": {
    "auth": "/api/auth",
    "products": "/api/products",
    "orders": "/api/orders",
    "blockchain": "/api/blockchain",
    "analytics": "/api/analytics"
  }
}
```

## 注意事项

1. 确保 MySQL 服务正在运行
2. 确保数据库用户有正确的权限
3. 如果遇到连接问题，请检查防火墙设置
4. 生产环境请修改 JWT_SECRET 为复杂的随机字符串
