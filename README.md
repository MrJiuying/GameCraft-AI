# GameCraft AI

GameCraft AI 是一个基于 AI 的无代码游戏开发平台，通过可视化蓝图装配系统自动生成 Godot 游戏脚本。

## ✨ 功能特性

- 🎨 **可视化蓝图编辑器**：基于 React Flow 的拖拽式节点连线界面
- 🤖 **AI 驱动代码生成**：调用 DeepSeek API 将蓝图转换为 Godot GDScript
- 🔗 **实时通信**：前后端通过 WebSocket 和 HTTP API 实时交互
- 📦 **组件化设计**：技能节点系统，支持参数化配置和分组管理
- 🚀 **一键部署**：自动生成 `GameManager.gd` 脚本，可直接导入 Godot 项目

## 🛠 技术栈

### 前端 (Editor)
- **框架**: React 18 + TypeScript + Vite
- **状态管理**: Zustand
- **可视化**: React Flow
- **UI 组件**: Lucide React + Tailwind CSS
- **通信**: Axios + WebSocket

### 后端 (Compiler)
- **框架**: FastAPI (Python)
- **AI 集成**: DeepSeek API
- **数据校验**: Pydantic
- **服务器**: Uvicorn

## 🚀 快速开始

### 1. 克隆项目
```bash
git clone <repository-url>
cd GameCraft-AI
```

### 2. 启动前端开发服务器
```bash
cd editor
npm install
npm run dev
```
前端将在 `http://localhost:5173` 运行。

### 3. 启动后端服务
```bash
cd backend
# 安装 Python 依赖（如果没有 requirements.txt，手动安装）
pip install fastapi uvicorn requests pydantic
python main.py
```
后端将在 `http://localhost:8001` 运行。

### 4. 配置 AI API
首次启动后端时，会在 `backend` 目录下自动生成 `config.json` 文件：
```json
{
  "ai": {
    "api_key": "sk-请在这里填入你的DeepSeek_API_Key",
    "base_url": "https://api.deepseek.com/chat/completions",
    "model": "deepseek-chat"
  }
}
```
请将 `api_key` 替换为你的实际 DeepSeek API 密钥。

## 📖 使用指南

### 1. 打开编辑器
访问 `http://localhost:5173` 打开蓝图编辑器。

### 2. 添加技能节点
- 从左侧面板拖拽技能节点到画布
- 每个技能节点代表一个 Godot 组件（如 Player、Enemy、UI 等）
- 在右侧属性面板配置节点参数

### 3. 连接节点
- 拖动节点的输出端口连接到其他节点的输入端口
- 连线表示组件间的数据流或信号传递

### 4. 生成 Godot 脚本
- 点击工具栏的 "编译" 按钮
- 后端将调用 AI API 分析蓝图结构
- 生成的 `GameManager.gd` 脚本将保存到 `backend/output_godot/` 目录

### 5. 导入 Godot 项目
1. 将生成的 `GameManager.gd` 复制到你的 Godot 项目
2. 在场景中创建 GameManager 节点并附加该脚本
3. 根据生成的代码提示连接子节点

## 🏗 项目结构

```
GameCraft-AI/
├── backend/                    # Python 后端服务
│   ├── main.py               # FastAPI 主应用
│   ├── config.json           # AI API 配置（自动生成）
│   └── output_godot/         # 生成的 Godot 脚本目录
├── editor/                    # React 前端编辑器
│   ├── src/
│   │   ├── api/              # API 客户端
│   │   ├── components/       # React 组件
│   │   └── App.tsx           # 主应用组件
│   ├── package.json
│   └── vite.config.ts
└── docs/                     # 项目文档
    └── GameCraft.md          # 开发指南
```

## 🔧 配置说明

### 前端配置
- **API 地址**: 在 `editor/src/api/client.ts` 中配置后端地址
- **WebSocket**: 默认连接到 `ws://localhost:1420/mcp`

### 后端配置
- **端口**: 默认 8001，可在 `main.py` 中修改
- **AI 模型**: 支持切换不同的 AI 模型（需在 config.json 中配置）
- **超时设置**: API 调用超时默认为 60 秒

## 🤝 贡献指南

1. **开发规范**：请阅读 [docs/GameCraft.md](docs/GameCraft.md) 了解架构设计和编码规范
2. **代码风格**：
   - 前端：使用 TypeScript，遵循 React Hooks 最佳实践
   - 后端：使用 Python 类型注解，遵循 FastAPI 约定
3. **提交信息**：使用 Conventional Commits 格式
4. **测试**：确保修改不影响现有功能

## 📄 许可证

[待补充]

## 🙏 致谢

- [React Flow](https://reactflow.dev/) - 可视化连线库
- [FastAPI](https://fastapi.tiangolo.com/) - 高性能 Python Web 框架
- [DeepSeek](https://www.deepseek.com/) - AI 大模型服务
- [Godot Engine](https://godotengine.org/) - 开源游戏引擎