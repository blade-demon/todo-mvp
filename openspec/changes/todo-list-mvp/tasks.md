## 1. Backend Setup

- [ ] 1.1 Initialize Spring Boot project structure
- [ ] 1.2 Configure H2 in-memory database
- [ ] 1.3 Configure CORS for frontend origin
- [ ] 1.4 Add JPA entity for Todo
- [ ] 1.5 Create TodoRepository interface

## 2. Backend API Implementation

- [ ] 2.1 Create Todo entity with id, title, description, completed, createdAt
- [ ] 2.2 Implement TodoService with CRUD logic
- [ ] 2.3 Implement GET /api/todos endpoint
- [ ] 2.4 Implement POST /api/todos endpoint
- [ ] 2.5 Implement PUT /api/todos/{id} endpoint
- [ ] 2.6 Implement DELETE /api/todos/{id} endpoint
- [ ] 2.7 Implement PATCH /api/todos/{id}/toggle endpoint
- [ ] 2.8 Add global exception handling

## 3. Frontend Setup

- [ ] 3.1 Initialize React 19 + TypeScript + Vite project
- [ ] 3.2 Configure Vite proxy for API requests
- [ ] 3.3 Install dependencies

## 4. Frontend Components

- [ ] 4.1 Create Todo type interface
- [ ] 4.2 Create todoApi service for HTTP calls
- [ ] 4.3 Create TodoList component (main list view)
- [ ] 4.4 Create TodoItem component (single todo display)
- [ ] 4.5 Create TodoForm component (add new todo)
- [ ] 4.6 Create TodoEditModal component (edit existing todo)
- [ ] 4.7 Implement TodoContext for global state
- [ ] 4.8 Connect components to API
- [ ] 4.9 Add CSS styling

## 5. Verification

- [ ] 5.1 Run backend and verify API endpoints with curl
- [ ] 5.2 Run frontend and verify full CRUD cycle
- [ ] 5.3 Verify toggle completion works
- [ ] 5.4 Test error cases (delete non-existent, etc.)
