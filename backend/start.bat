@echo off
echo ========================================
echo   农链平台后端服务器启动脚本
echo ========================================
echo.

cd /d %~dp0

echo 检查依赖...
if not exist "node_modules" (
    echo 安装依赖...
    npm install
)

echo.
echo 启动后端服务器...
echo 服务器将在 http://localhost:3000 运行
echo.

npm run dev

pause
