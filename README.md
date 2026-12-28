# 🎄 3D 粒子交互圣诞树 · Interactive 3D Particle Christmas Tree

[![Three.js](https://img.shields.io/badge/Three.js-WebGL-black?logo=threedotjs)](https://threejs.org/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-Offline%20Hand%20Tracking-0097A7)](https://developers.google.com/mediapipe)
[![License: MIT](https://img.shields.io/badge/License-MIT-f5d27a.svg)](LICENSE)

一个**零依赖、下载即用**的 3D WebGL 粒子交互圣诞树网页应用。启动后自动弹出照片导入窗口，支持手动多选照片、导入整个相册文件夹或直接拖拽图片，将你的回忆瞬间化作悬浮在 3D 圣诞树与星云中的拍立得照片墙，并内置**离线版 MediaPipe 摄像头隔空手势识别**与水晶八音盒背景音乐。

> **隐私安全**：所有照片均在本地浏览器内存中渲染，不上传至任何服务器。

---

## ✨ 核心亮点

- **三态丝滑形态插值**：
  - **🎄 聚拢态（3D 圣诞树）**：5,600 颗自定义 GLSL 闪烁粒子 + 1,200 颗螺旋彩灯 + 880 个 3D 金属球/晶钻装饰 + 树顶发光五角星；
  - **🌌 散开态（3D 悬浮星云）**：粒子与拍立得照片卡平滑绽放为立体星云，树顶星光化为星云核心；
  - **🖼️ 聚焦态（拍立得特写）**：抓取并放大正前方的回忆照片，自动柔和压暗星核辉光，画面通透清晰。
- **开箱即用的照片导入与管理**：
  - 启动即弹出导入界面，支持 **📂 多选文件**、**📁 选择整个文件夹**、**🖱️ 全屏拖拽导入**；
  - 支持随时打开「🗂️ 照片管理」自定义拍立得底部文字、删除单张或一键清空。
- **离线本地化隔空手势控制（MediaPipe Hands）**：
  - 已将 MediaPipe Hands WASM 与 TFLite 模型内置在 `vendor/hands/`，无需海外 CDN 即可秒开识别；
  - 内置 EMA 低通平滑滤波与移动死区，跟随手掌方向顺滑旋转，告别抖动与回弹。
- **丰富扩展体验**：
  - **4 套梦幻主题**：暖金圣诞 / 冰晶粉青 / 极光幻紫 / 经典红绿（支持一键或 ✌️ 手势顺滑渐变）；
  - **🎵 内置水晶八音盒 BGM**：纯 Web Audio API 合成圣诞旋律，粒子随音符微光律动；
  - **🌠 许愿流星 & ❄️ 3D 飘雪 & 👁️ 纯净录屏模式 & 自定义顶部祝福语**。

---

## 🚀 快速开始（下载即用）

无需安装任何第三方依赖包，只需系统有 **Python 3** 或 **Node.js**（任选其一）：

### 方式一：一键双击启动（推荐）
- **Windows**：双击 [`start.bat`](start.bat)
- **macOS**：双击 [`start.command`](start.command)（或在终端运行 `chmod +x start.sh start.command && ./start.sh`）
- **Linux**：终端运行 `bash start.sh`

服务会自动寻找可用端口（默认 `8089`）并自动打开默认浏览器，进入页面后直接点击 **「📂 打开文件选择器」** 挑选照片即可！

### 方式二：命令行启动
```bash
# 使用 Python 3（零依赖）
python server.py

# 或使用 Node.js
npm start
```

> **提示**：由于浏览器的摄像头权限与 ES Module 安全限制，请通过本地服务（`http://127.0.0.1:8089`）打开，而不要直接双击 `index.html` 以 `file://` 方式打开。

---

## 🖐️ 手势与交互指南

| 操作方式 | 触发效果 |
| --- | --- |
| **✊ 握拳** | 粒子与照片聚拢成 3D 圣诞树 |
| **🖐️ 张开五指** | 圣诞树绽放为 3D 悬浮星云 |
| **👋 挥动手掌** | 星云跟随手掌移动方向平滑旋转 |
| **🤏 拇指 + 食指捏合** | 抓取并放大正前方的拍立得照片 |
| **✌️ 比耶（剪刀手）** | 切换 4 套梦幻配色主题 |
| **🖱️ 鼠标操作** | 拖拽旋转、滚轮缩放、点击任意照片放大 |
| **⌨️ 键盘快捷键** | `1` 圣诞树 / `2` 星云 / `3` 看照片 / `T` 换肤 / `M` 音乐 / `H` 纯净模式 / `Space` 暂停自转 / `← →` 切图 / `Esc` 退出特写 |

---

## 📁 项目结构

```text
christmas-tree-3d-particles/
├── index.html          # 主页面入口与照片导入弹窗
├── src/
│   ├── app.js          # Three.js 3D 粒子场景、拍立得照片、手势引擎与音乐盒
│   └── styles.css      # 玻璃拟态 UI 与拖拽交互样式
├── vendor/
│   └── hands/          # 本地化离线 MediaPipe Hands 模型与 WASM
├── server.py           # 零依赖 Python 本地静态服务（自动选端口 + 打开浏览器）
├── start.bat           # Windows 一键启动脚本（自动兼容 Python / Node.js）
├── start.sh            # Linux / macOS 启动脚本
├── start.command       # macOS 双击启动脚本
├── package.json        # Node.js `npm start` 配置
├── LICENSE             # MIT 开源协议
└── README.md           # 项目说明文档
```

---

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 开源，欢迎 Star、Fork 或二次创作送给重要的人 🎄✨
