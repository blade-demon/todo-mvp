# Todo List MVP 设计文档

**项目**: Todo List 全栈应用  
**日期**: 2026-04-09  
**状态**: 设计完成，待实现

---

## 1. 概述

### 1.1 项目目标

构建一个最小可行的 Todo List 全栈应用，验证 React + Spring Boot 开发工作流。

### 1.2 技术栈

| 层级 | 技术选型 | 说明 |
|------|----------|------|
| 前端 | React 19 + TypeScript + Vite | 快速开发，现代化工具链 |
| 后端 | Spring Boot + Java | 成熟稳定，生态完善 |
| 数据库 | H2 内存数据库 | 零配置，适合 MVP |
| API | RESTful JSON | 行业标准 |

### 1.3 项目结构

```
/Users/xuziwei/Desktop/ToDoList/
├── todo-backend/          # Spring Boot 项目
│   └── src/main/java/
│       └── com.example.todo/
│           ├── TodoApplication.java
│           ├── controller/TodoController.java
│           ├── service/TodoService.java
│           ├── repository/TodoRepository.java
│           ├── entity/Todo.java
│           ├── dto/ApiResponse.java
│           └── exception/GlobalExceptionHandler.java
│
├── todo-frontend/         # React 项目
│   └── src/
│       ├── components/
│       │   ├── TodoList.tsx
│       │   ├── TodoItem.tsx
│       │   ├── TodoModal.tsx
│       │   └── Toast.tsx
│       ├── context/TodoContext.tsx
│       ├── services/todoApi.ts
│       ├── hooks/useTodo.ts
│       ├── utils/formatDate.ts
│       └── App.tsx
│
└── docs/superpowers/specs/
    └── 2026-04-09-todo-list-mvp-design.md
```

---

## 2. 后端设计

### 2.1 Todo 实体

```java
@Entity
public class Todo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String title;
    
    private String description;
    
    @Column(nullable = false)
    private Boolean completed = false;
    
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
```

### 2.2 API 端点

| 方法 | 路径 | 说明 | 响应 |
|------|------|------|------|
| GET | /api/todos | 获取所有 Todo | 200 + `{success:true, data:[...]}` |
| POST | /api/todos | 创建 Todo | 201 + `{success:true, data:{...}}` |
| PUT | /api/todos/{id} | 更新 Todo | 200 + `{success:true, data:{...}}` |
| DELETE | /api/todos/{id} | 删除 Todo | 204 + `{success:true, data:null}` |
| PATCH | /api/todos/{id}/toggle | 切换完成状态 | 200 + `{success:true, data:{...}}` |

### 2.3 统一响应格式

**成功响应**:
```json
{
  "success": true,
  "data": { ... }
}
```

**错误响应**:
```json
{
  "success": false,
  "error": {
    "code": "TODO_NOT_FOUND",
    "message": "Human readable message"
  }
}
```

### 2.4 错误码定义

| 错误码 | HTTP 状态 | 说明 |
|---------|-----------|------|
| TODO_NOT_FOUND | 404 | Todo 不存在 |
| VALIDATION_ERROR | 400 | 请求参数验证失败 |
| INTERNAL_ERROR | 500 | 服务器内部错误 |

### 2.5 CORS 配置

允许前端 origin: `http://localhost:5173`

---

## 3. 前端设计

### 3.1 状态管理

使用 React Context + useReducer 管理全局 Todo 状态。

```typescript
interface Todo {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  createdAt: string;
}

interface TodoState {
  todos: Todo[];
  loading: boolean;
  error: string | null;
}

type TodoAction =
  | { type: 'SET_TODOS'; payload: Todo[] }
  | { type: 'ADD_TODO'; payload: Todo }
  | { type: 'UPDATE_TODO'; payload: Todo }
  | { type: 'DELETE_TODO'; payload: number }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };
```

### 3.2 API 服务层

```typescript
// todoApi.ts
const API_BASE = '/api/todos';

export const todoApi = {
  getAll: () => fetch(API_BASE).then(r => r.json()),
  create: (data: { title: string; description?: string }) =>
    fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(r => r.json()),
  update: (id: number, data: Partial<Todo>) =>
    fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(r => r.json()),
  delete: (id: number) =>
    fetch(`${API_BASE}/${id}`, { method: 'DELETE' }).then(r => r.json()),
  toggle: (id: number) =>
    fetch(`${API_BASE}/${id}/toggle`, { method: 'PATCH' }).then(r => r.json()),
};
```

### 3.3 组件结构

```
App
└── TodoProvider (Context)
    └── TodoContainer
        ├── Header (新建按钮)
        ├── TodoList
        │   └── TodoItem × N
        │       ├── Checkbox
        │       ├── Title (strikethrough if completed)
        │       ├── Description
        │       ├── CreatedAt (relative time)
        │       ├── Edit Button
        │       └── Delete Button
        ├── EmptyState (when no todos)
        ├── LoadingSpinner (when loading)
        └── Toast (for errors)
        
Modal (overlay)
├── TodoModal (create/edit)
│   ├── Title Input
│   ├── Description Textarea
│   ├── Submit Button (创建/保存)
│   └── Cancel Button
```

### 3.4 相对时间格式化

```typescript
function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return '刚刚';
  if (diffMins < 60) return `${diffMins} 分钟前`;
  if (diffHours < 24) return `${diffHours} 小时前`;
  if (diffDays < 7) return `${diffDays} 天前`;
  return date.toISOString().slice(0, 10);
}
```

### 3.5 Toast 通知

- 红色背景，白色文字
- 3 秒自动消失
- 显示 API 返回的 error.message

---

## 4. UI/UX 设计

### 4.1 页面布局

```
┌─────────────────────────────────────────┐
│  📝 我的 Todo    [新建 Todo 按钮]        │  Header
├─────────────────────────────────────────┤
│  ┌─────────────────────────────────┐    │
│  │ ☐买菜                      [✏️][🗑️]│    │  TodoItem
│  │   西红柿、鸡蛋                      │    │
│  │   5 分钟前                          │    │
│  └─────────────────────────────────┘    │
│                                         │
│  ┌─────────────────────────────────┐    │
│  │ ☑健身计划                    [✏️][🗑️]│    │  TodoItem (completed)
│  │   每天跑步 30 分钟                │    │
│  │   3 天前                          │    │
│  └─────────────────────────────────┘    │
│                                         │
│  (空状态：当没有 todos 时)              │
│  "还没有 Todo，创建一个吧！"           │
└─────────────────────────────────────────┘
```

### 4.2 Modal 布局

```
┌─────────────────────────────────────────┐
│                                         │
│    ┌───────────────────────────────┐    │
│    │   新建 Todo              [×] │    │
│    │   ───────────────────────────│    │
│    │   标题                        │    │
│    │   [_____________________]    │    │
│    │                               │    │
│    │   描述（可选）                 │    │
│    │   [_____________________]    │    │
│    │   [_____________________]    │    │
│    │                               │    │
│    │        [取消]    [创建]       │    │
│    └───────────────────────────────┘    │
│                                         │
└─────────────────────────────────────────┘
```

### 4.3 样式方案

- CSS Modules (`.module.css`)
- CSS 变量定义主题色
- 完成态：strikethrough + opacity 0.6

```css
/* variables.css */
:root {
  --color-primary: #3b82f6;
  --color-danger: #ef4444;
  --color-success: #22c55e;
  --color-bg: #ffffff;
  --color-text: #1f2937;
  --color-text-muted: #6b7280;
  --radius: 8px;
}
```

---

## 5. 实现任务清单

### 5.1 后端任务

| # | 任务 | 依赖 |
|---|------|------|
| 1.1 | 创建 Spring Boot 项目结构 | - |
| 1.2 | 配置 H2 数据库和 CORS | 1.1 |
| 1.3 | 实现 Todo 实体和 Repository | 1.1 |
| 1.4 | 实现 ApiResponse DTO | 1.3 |
| 1.5 | 实现 TodoService | 1.4 |
| 1.6 | 实现 TodoController | 1.5 |
| 1.7 | 实现全局异常处理 | 1.6 |
| 1.8 | 验证 API 端点 | 1.7 |

### 5.2 前端任务

| # | 任务 | 依赖 |
|---|------|------|
| 2.1 | 创建 Vite + React + TS 项目 | - |
| 2.2 | 配置 Vite 代理 | 2.1 |
| 2.3 | 定义 TypeScript 类型 | 2.1 |
| 2.4 | 实现 todoApi 服务 | 2.3 |
| 2.5 | 实现 formatDate 工具 | 2.3 |
| 2.6 | 实现 TodoContext | 2.4, 2.5 |
| 2.7 | 实现 Toast 组件 | 2.1 |
| 2.8 | 实现 TodoModal 组件 | 2.7 |
| 2.9 | 实现 TodoItem 组件 | 2.6 |
| 2.10 | 实现 TodoList 组件 | 2.9 |
| 2.11 | 实现 App 主组件 | 2.10 |
| 2.12 | 添加 CSS 样式 | 2.11 |
| 2.13 | 端到端测试 | 1.8, 2.12 |

---

## 6. 风险与缓解

| 风险 | 影响 | 缓解 |
|------|------|------|
| H2 数据重启丢失 | 用户丢失所有 todos | MVP 可接受，后续可加持久化 |
| 无离线支持 | 无网络时无法使用 | MVP 可接受 |
| 无乐观更新 | 操作后有短暂延迟 | 可接受，后续可优化 |
