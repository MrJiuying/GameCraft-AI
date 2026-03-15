# GameCraft AI 开发指南

本文档面向 GameCraft AI 平台的开发者和贡献者，详细说明系统的架构设计、开发规范和最佳实践。

## 🏗 系统架构

### 核心设计理念
GameCraft AI 采用前后端分离架构，通过 JSON-RPC 协议通信，实现可视化蓝图到 Godot 脚本的自动转换。

```
用户界面 (React) → 状态管理 (Zustand) → API 通信 → 后端服务 (FastAPI) → AI 模型 → Godot 脚本
```

### 前端架构
- **核心状态**: 蓝图文件（映射为 `shell.json`）
- **状态管理**: Zustand 统一管理所有 UI 状态
- **组件映射**: React 组件是全局 JSON 树的视图映射
- **通信层**: WebSocket + HTTP 双通道

### 后端架构
- **API 服务**: FastAPI 提供 RESTful 端点
- **AI 集成**: 可插拔的 AI 模型接口
- **文件生成**: 自动生成 Godot 兼容的 GDScript

## 🎯 核心开发原则

### 1. Zustand 蓝图真理
- 整个应用的核心状态是蓝图文件
- 所有 React UI 组件（属性面板、树状大盘、节点连线）仅仅是全局 JSON 树的视图映射
- 严禁在组件中直接操作 DOM 或维护独立状态

### 2. MCP 通信基建
- 与本地 MCP Server 通信（`ws://localhost:1420/mcp`）
- 必须封装健壮的 WebSocket 客户端，包含：
  - 自动重连机制
  - 心跳包 (Ping/Pong)
  - JSON-RPC 消息 ID 追踪
  - 指令执行完毕后的 Promise 回调监听

### 3. 前端不涉引擎逻辑
- 严禁在前端代码中手写任何 `GDScript` 逻辑
- 唯一使命是获取用户交互输入，转化为合法数据结构并更新到 Zustand Store
- 最终输出为纯粹的装配清单，由后端处理代码生成

### 4. 防御性 Schema 校验
- 通过 MCP 将蓝图下发到本地硬盘或请求 SkillCraft 接口前，必须使用 Zod 拦截并校验当前 Zustand 状态
- 如果必填字段缺失或格式错误，立即在 UI 层抛出 Toast 警告，阻断发送

### 5. 性能与防抖优化
- 实现本地图片拖拽绑定、实时参数滑块拖动时，必须使用 `useMemo`, `useCallback` 以及防抖 (Debounce) 函数
- 绝不允许高频的无效重渲染拖垮页面帧率

## 🔧 技术栈规范

### 前端技术栈
- **核心框架**: React 18+ (Hooks 优先)
- **状态管理**: Zustand
- **通信协议**: WebSocket (JSON-RPC), HTTP Fetch
- **数据校验**: Zod (用于前端对齐 Pydantic Schema)
- **UI 库**: Tailwind CSS + Lucide React
- **可视化**: React Flow

### 后端技术栈
- **Web 框架**: FastAPI
- **AI 集成**: DeepSeek API (可扩展)
- **数据模型**: Pydantic
- **服务器**: Uvicorn

## 📁 代码组织结构

### 前端目录结构
```
editor/src/
├── api/              # API 客户端和 WebSocket 封装
├── components/       # 可复用的 React 组件
├── stores/          # Zustand 状态管理
├── types/           # TypeScript 类型定义
├── utils/           # 工具函数和 Zod Schema
├── App.tsx          # 应用根组件
└── main.tsx         # 应用入口
```

### 后端目录结构
```
backend/
├── api/             # FastAPI 路由和端点
├── core/            # 核心业务逻辑
├── models/          # Pydantic 数据模型
├── services/        # AI 服务和文件生成
├── utils/           # 工具函数
├── main.py          # 应用入口
└── config.json      # 配置文件（自动生成）
```

## 🚀 开发工作流

### 1. 环境搭建
```bash
# 前端
cd editor
npm install

# 后端
cd backend
pip install -r requirements.txt  # 或手动安装依赖
```

### 2. 启动开发服务
```bash
# 前端开发服务器（端口 5173）
npm run dev

# 后端开发服务器（端口 8001）
python main.py
```

### 3. 代码生成流程
1. 用户在编辑器中创建和连接节点
2. 前端将蓝图状态序列化为 JSON
3. 通过 Zod 校验数据结构
4. 发送 POST 请求到 `/api/v1/compile`
5. 后端调用 AI API 生成 GDScript
6. 返回生成结果并保存到文件系统

## 🔍 调试与测试

### 前端调试
- 使用 React DevTools 检查组件状态
- 监控 WebSocket 消息流
- 查看 Zustand 状态变更历史

### 后端调试
- FastAPI 自动生成的 API 文档：`http://localhost:8001/docs`
- 查看 AI API 调用日志
- 检查生成的 Godot 脚本格式

### 集成测试
- 验证蓝图到脚本的完整转换流程
- 测试 AI API 异常处理
- 验证生成的 GDScript 在 Godot 中的可执行性

## 📝 代码提交规范

### Commit Message 格式
```
<type>(<scope>): <subject>

<body>

<footer>
```

### 类型 (type)
- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 重构代码
- `test`: 测试相关
- `chore`: 构建过程或辅助工具变动

### 示例
```
feat(editor): 新增技能节点拖拽功能

- 实现节点拖拽基础逻辑
- 添加拖拽视觉效果
- 更新状态管理以支持拖拽位置

Closes #123
```

## 🐛 常见问题与解决方案

### 1. WebSocket 连接失败
- 检查 MCP Server 是否在运行 (`ws://localhost:1420/mcp`)
- 验证 CORS 配置是否正确
- 检查防火墙和网络设置

### 2. AI API 调用超时
- 确认 `config.json` 中的 API Key 有效
- 检查网络连接是否能访问 DeepSeek API
- 调整后端代码中的超时设置

### 3. 生成的 GDScript 格式错误
- 验证蓝图数据结构是否符合预期
- 检查 AI 提示词工程是否合理
- 测试生成的代码在 Godot 中的实际运行效果

### 4. 前端性能问题
- 使用 React Profiler 分析重渲染原因
- 检查是否未正确使用 `useMemo` 和 `useCallback`
- 验证防抖函数是否生效

## 🔮 未来扩展方向

### 短期计划
- [ ] 支持更多 Godot 节点类型
- [ ] 添加蓝图模板系统
- [ ] 实现实时协作编辑

### 中期计划
- [ ] 支持多 AI 模型切换
- [ ] 添加代码质量检查工具
- [ ] 实现版本控制系统集成

### 长期愿景
- [ ] 支持多游戏引擎输出
- [ ] 构建社区蓝图市场
- [ ] 实现 AI 驱动的游戏测试

---

*最后更新: 2025-03-16*
*维护者: GameCraft AI 开发团队*