# Todo List MVP

一个使用 **OpenSpec + Superpowers** 工作流在 OpenCode 中驱动开发的全栈 Todo List 应用。

本文档完整记录了从需求提出到代码实现的每一步，展示 AI 辅助开发的标准化流程。

---

## 技术栈

| 层级 | 技术选型 | 说明 |
|------|----------|------|
| 前端 | React 19 + TypeScript + Vite | 快速开发，现代化工具链 |
| 后端 | Spring Boot 3.x + Java 17 | 成熟稳定，生态完善 |
| 数据库 | H2 内存数据库 | 零配置，适合 MVP |
| 状态管理 | React Context + useReducer | 轻量级全局状态 |
| 样式方案 | CSS Modules | 模块化样式隔离 |
| API | RESTful JSON | 统一响应格式 |

---

## 开发工作流全览

```
用户需求
  │
  ▼
┌─────────────────────────────────────────────┐
│  Step 1: OpenSpec 创建变更提案               │
│  openspec new change "todo-list-mvp"        │
│  → proposal.md / design.md / specs/ / tasks │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│  Step 2: Brainstorming Skill 深度设计验证    │
│  逐项确认设计决策，消除歧义                   │
│  → 7 项设计决策确认，文档同步更新            │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│  Step 3: 转换为 Superpowers 设计文档         │
│  OpenSpec → docs/superpowers/specs/         │
│  → 结构化设计文档，可直接驱动实现            │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│  Step 4: Writing-Plans Skill 生成实施计划    │
│  → 13 个 Task，5 个 Chunk，每步含验证命令   │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│  Step 5: Executing-Plans / Subagent 执行计划 │
│  → 按计划逐步实现，自动化测试验证            │
└─────────────────────────────────────────────┘
```

---

## Step 1: OpenSpec 创建变更提案

> **触发方式：** 用户描述需求 → AI 使用 `openspec new change` 创建结构化变更

用户提出需求：

> "创建一个 Todo List 全栈应用，SpringBoot 后端 + React 前端"

AI 执行 `openspec new change "todo-list-mvp"`，自动生成以下文档：

```
openspec/changes/todo-list-mvp/
├── proposal.md                        # 提案：Why / What / Impact
├── design.md                          # 技术设计：架构、决策、风险
├── tasks.md                           # 实施清单：5 阶段 22 个任务
└── specs/
    ├── todo-management/spec.md        # 业务规格：Todo 实体模型、CRUD 操作
    ├── todo-api/spec.md               # API 规格：REST 接口定义与场景
    └── todo-frontend/spec.md          # 前端规格：UI 组件与交互需求
```

**关键产出：**
- 明确了 Todo 实体字段：id / title / description / completed / createdAt
- 定义了 5 个 REST 端点：GET / POST / PUT / DELETE / PATCH
- 规划了 6 个前端组件：TodoList / TodoItem / TodoModal / Toast / Header / App
- 拆分了 22 个可检核的实施任务

---

## Step 2: Brainstorming Skill 深度设计验证

> **触发方式：** 用户要求 "先不要写代码，做一次深度设计验证" → AI 加载 `brainstorming` skill

AI 基于 OpenSpec 文档识别出 7 个需要用户确认的设计决策，逐项提问：

| # | 设计问题 | 选项 | 最终决策 |
|---|----------|------|----------|
| 1 | API 成功响应格式 | 直接返回 / Wrapper | `{"success": true, "data": {...}}` |
| 2 | API 错误响应格式 | 自定义格式 / Spring 默认 | `{"success": false, "error": {"code": "...", "message": "..."}}` |
| 3 | 编辑交互模式 | Inline / Modal / 独立页面 | **Modal 弹窗** |
| 4 | 新建交互方式 | 行内表单 / Modal | **Modal 弹窗**（与编辑共用组件） |
| 5 | Loading/Error 处理 | Spinner+Toast / Skeleton+Banner | **Spinner + Toast** |
| 6 | 日期显示格式 | 人类可读 / 相对时间 / ISO | **相对时间**（"刚刚" / "5分钟前"） |
| 7 | 样式方案 | 纯 CSS / Tailwind / Styled Components | **CSS Modules** |

决策确认后，AI 自动回写 OpenSpec 文档：
- `specs/todo-api/spec.md` — 补充统一响应格式规范
- `specs/todo-frontend/spec.md` — 补充 Loading / Toast / Modal / 日期格式化规范
- `design.md` — 新增第 7-11 条设计决策

---

## Step 3: 转换为 Superpowers 设计文档

> **触发方式：** 用户要求 "将 OpenSpec 文档转换为 superpowers 设计文档格式"

AI 将分散在多个 OpenSpec 文件中的信息整合为一份结构化设计文档：

**输出：** `docs/superpowers/specs/2026-04-09-todo-list-mvp-design.md`

文档结构：
1. **概述** — 项目目标、技术栈、目录结构
2. **后端设计** — 实体定义、API 端点、统一响应格式、错误码、CORS
3. **前端设计** — 状态管理（Context + useReducer）、API 服务层、组件树、相对时间格式化、Toast
4. **UI/UX 设计** — 页面布局 ASCII 图、Modal 布局、样式变量
5. **实现任务清单** — 后端 8 个任务 + 前端 13 个任务（含依赖关系）
6. **风险与缓解** — H2 数据丢失、无离线支持等已知风险

---

## Step 4: Writing-Plans Skill 生成实施计划

> **触发方式：** 用户要求 "写一个实施计划" → AI 加载 `writing-plans` skill

AI 基于设计文档生成可执行的分步计划：

**输出：** `docs/superpowers/plans/2026-04-09-todo-list-mvp-plan.md`

| Chunk | 阶段 | 包含 Task | 文件数 |
|-------|------|-----------|--------|
| 1 | Backend 项目初始化 + Entity | Task 1-2 | 8 |
| 2 | Backend API 实现 | Task 3-5 | 9 |
| 3 | Frontend 项目初始化 | Task 6 | 6 |
| 4 | Frontend 组件实现 | Task 7-11 | 10 |
| 5 | 样式集成 + 端到端验证 | Task 12-13 | 4 |

计划特点：
- 每个 Task 拆分为具体的 Step，含完整代码和文件路径
- 每个 Chunk 结尾有 `git commit` 检查点
- 包含单元测试代码（TodoTest / ApiResponseTest / TodoServiceTest / TodoControllerTest）
- 包含验证命令（`mvnw test` / `npm run build` / `curl` 测试）

---

## Step 5: 执行实施计划

> **触发方式：** 使用 `executing-plans` 或 `subagent-driven-development` skill

**当前状态：** 待执行

计划执行时，AI 将：
1. 按 Chunk 顺序逐步实现
2. 每个 Step 完成后运行验证命令
3. 每个 Chunk 完成后提交 git commit
4. 全部完成后进行端到端测试

---

## 项目结构（目标）

```
ToDoList/
├── todo-backend/                  # Spring Boot 后端
│   ├── pom.xml
│   └── src/main/java/com/example/todo/
│       ├── TodoApplication.java
│       ├── config/CorsConfig.java
│       ├── entity/Todo.java
│       ├── repository/TodoRepository.java
│       ├── service/TodoService.java
│       ├── controller/TodoController.java
│       ├── dto/
│       │   ├── ApiResponse.java
│       │   └── ErrorResponse.java
│       └── exception/
│           ├── TodoNotFoundException.java
│           └── GlobalExceptionHandler.java
│
├── todo-frontend/                 # React 前端
│   ├── vite.config.ts
│   └── src/
│       ├── types/todo.ts
│       ├── services/todoApi.ts
│       ├── utils/formatDate.ts
│       ├── context/TodoContext.tsx
│       ├── components/
│       │   ├── Header.tsx
│       │   ├── TodoList.tsx
│       │   ├── TodoItem.tsx
│       │   ├── TodoModal.tsx
│       │   └── Toast.tsx
│       ├── App.tsx
│       └── main.tsx
│
├── openspec/                      # OpenSpec 变更文档
│   └── changes/todo-list-mvp/
│       ├── proposal.md
│       ├── design.md
│       ├── tasks.md
│       └── specs/
│
└── docs/superpowers/              # Superpowers 工作流文档
    ├── specs/                     # 设计文档
    └── plans/                     # 实施计划
```

---

## 快速启动

```bash
# 启动后端（端口 8080）
cd todo-backend && ./mvnw spring-boot:run

# 启动前端（端口 5173，代理 /api → 8080）
cd todo-frontend && npm install && npm run dev
```

---

## 相关文档

| 文档 | 路径 | 说明 |
|------|------|------|
| OpenSpec 提案 | `openspec/changes/todo-list-mvp/proposal.md` | 项目背景与目标 |
| 技术设计 | `openspec/changes/todo-list-mvp/design.md` | 架构决策（含 11 条设计决策） |
| API 规格 | `openspec/changes/todo-list-mvp/specs/todo-api/spec.md` | REST 端点详细定义 |
| 前端规格 | `openspec/changes/todo-list-mvp/specs/todo-frontend/spec.md` | 组件与交互规范 |
| 业务规格 | `openspec/changes/todo-list-mvp/specs/todo-management/spec.md` | Todo 实体模型 |
| 任务清单 | `openspec/changes/todo-list-mvp/tasks.md` | 22 个可检核任务 |
| 设计文档 | `docs/superpowers/specs/2026-04-09-todo-list-mvp-design.md` | Superpowers 格式设计文档 |
| 实施计划 | `docs/superpowers/plans/2026-04-09-todo-list-mvp-plan.md` | 13 Task / 5 Chunk 分步计划 |
