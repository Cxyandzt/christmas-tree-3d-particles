@echo off
chcp 65001 >nul
title 3D 粒子交互圣诞树 · 3D Particle Christmas Tree
cd /d "%~dp0"

where python >nul 2>&1
if %errorlevel%==0 (
    python server.py
    goto :end
)

where py >nul 2>&1
if %errorlevel%==0 (
    py -3 server.py
    goto :end
)

where npx >nul 2>&1
if %errorlevel%==0 (
    echo 未检测到 Python，正在使用 Node.js 启动本地服务...
    start "" http://127.0.0.1:8089
    npx --yes serve -l 8089 .
    goto :end
)

echo.
echo [提示] 未检测到 Python 3 或 Node.js。
echo 请任选其一安装后双击重试：
echo   - Python 3: https://www.python.org/downloads/
echo   - Node.js : https://nodejs.org/
echo.
:end
pause
