## Why

We need a functional Todo List application to serve as a working prototype for personal productivity management. The goal is to validate the full-stack development workflow (React + Spring Boot) with the simplest possible feature set that delivers end-to-end value: create, view, update, delete, and toggle completion of todos.

This MVP prioritizes speed of implementation over feature richness.

## What Changes

**New Features**
- Spring Boot REST API with H2 in-memory database
- React 19 + TypeScript + Vite frontend
- Todo CRUD operations via REST API
- Toggle todo completion status
- List, create, edit, and delete todos in the UI

**Technical Scope (MVP)**
- No user authentication
- No pagination
- No categories/tags/labels
- No due dates or reminders
- H2 console disabled in production build

## Capabilities

### New Capabilities

- **todo-management**: Core todo CRUD operations including create, read, update, delete, and toggle completion status
- **todo-api**: Spring Boot REST API exposing todo endpoints with JSON serialization
- **todo-frontend**: React-based UI for managing todos with list view and inline editing

## Impact

- New Spring Boot application at `todo-backend/`
- New React application at `todo-frontend/`
- No existing systems affected (greenfield project)
