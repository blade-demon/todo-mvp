## Context

We are building a full-stack Todo List application as an MVP to validate the development workflow between React (frontend) and Spring Boot (backend). The application uses H2 in-memory database to eliminate database setup complexity.

**Current State**: Greenfield project - no existing code.

**Constraints**:
- H2 in-memory database (no persistent storage)
- No authentication system
- MVP scope only
- Must be runnable locally with minimal setup

**Stakeholders**: Individual users managing personal todos.

## Goals / Non-Goals

**Goals:**
- Provide a complete CRUD cycle for todos
- Demonstrate REST API best practices with Spring Boot
- Create a responsive, functional React UI
- Enable local development with `npm run dev` and `./mvnw spring-boot:run`

**Non-Goals:**
- User authentication/authorization
- Data persistence beyond application lifetime
- Pagination or filtering
- Categories, tags, priorities, or due dates
- Mobile-native or PWA features

## Decisions

### 1. Project Structure: Two Separate Modules
**Decision**: Create `todo-backend/` (Spring Boot) and `todo-frontend/` (React) as sibling directories.

**Rationale**: Clear separation of concerns between frontend and backend. Easier independent scaling, testing, and deployment in the future.

**Alternatives**:
- Monorepo with shared packages → Overkill for MVP
- Single repo with `backend/` and `frontend/` folders → Fine but less standard

### 2. H2 Database with JPA
**Decision**: Use Spring Data JPA with H2 in-memory database.

**Rationale**: Zero configuration, auto-creates schema from entities, familiar JPA patterns.

**Alternatives**:
- Plain JDBC with H2 → More boilerplate, less maintainable
- PostgreSQL/MySQL → Requires external database setup, complicates local dev
- SQLite with JDBC → Possible but H2 has better Spring Boot integration

### 3. REST API Design
**Decision**: Standard RESTful endpoints with JSON.

```
GET    /api/todos             - List all
POST   /api/todos             - Create new
GET    /api/todos/{id}        - Get one
PUT    /api/todos/{id}        - Full update
DELETE /api/todos/{id}        - Delete
PATCH  /api/todos/{id}/toggle - Toggle completion
```

**Rationale**: Predictable naming, HTTP verbs match CRUD semantics, industry standard.

**Alternatives**:
- GraphQL → Overkill for simple CRUD
- RPC-style /api/todos?action=create → Less RESTful

### 4. Vite over Create React App
**Decision**: Use Vite for React frontend scaffolding.

**Rationale**: Faster dev server startup, faster hot module replacement, simpler configuration.

**Alternatives**:
- Create React App → Deprecated, slower
- Next.js → Adds routing complexity not needed for single-page MVP

### 5. React State Management: Local State + Context
**Decision**: Use React useState/useReducer with Context for global todo state.

**Rationale**: Sufficient for MVP scope. Avoids Redux/TanStack Query complexity until actually needed.

**Alternatives**:
- Redux Toolkit → Overkill for single-resource CRUD
- TanStack Query → Adds server-state sync complexity unnecessary for local-first MVP
- Server state management becomes relevant if backend grows beyond MVP

### 6. CORS: Backend Configured to Allow Frontend
**Decision**: Configure Spring Boot CORS to allow `http://localhost:5173` (Vite default).

**Rationale**: Standard approach for development. Allows frontend and backend to run on different ports during development.

**Alternatives**:
- Vite proxy to backend → Also valid, but CORS is more explicit for debugging

### 7. Unified API Response Format
**Decision**: Wrap all responses in a consistent structure with `success` and `data` fields.

**Success Response**:
```json
{ "success": true, "data": { ... } }
{ "success": true, "data": [ ... ] }
{ "success": true, "data": null }  // for 204 responses
```

**Error Response**:
```json
{
  "success": false,
  "error": {
    "code": "TODO_NOT_FOUND",
    "message": "Human readable message"
  }
}
```

**Rationale**: Consistent structure makes frontend parsing easier. `success` flag allows quick success/failure判断. `code` enables precise error type handling.

**Alternatives**:
- Return raw objects directly → Inconsistent, harder for frontend to handle
- HTTP status codes alone → Don't convey enough error context

### 8. Modal-Based Create/Edit UI
**Decision**: Use a shared Modal component for both creating new todos and editing existing todos.

**Rationale**: Single interaction pattern for users to learn. Cleaner code than inline editing state management. Consistent UX.

**Alternatives**:
- Inline editing → Requires complex state management for edit mode transitions
- Separate edit page → More page transitions, slower for quick edits

### 9. Loading and Error Handling
**Decision**: Use simple spinner for loading states and toast notifications for errors.

**Rationale**: Minimal implementation that covers 95% of UX needs. No complex skeleton screens or error boundaries needed for MVP.

**Alternatives**:
- Skeleton screens → More code, not needed for simple CRUD app
- Error boundaries → Overkill for single-page app with simple error recovery

### 10. Relative Date Formatting
**Decision**: Display `createdAt` as relative time ("5 分钟前") with fall back to "YYYY-MM-DD" for dates older than 7 days.

**Rationale**: Modern app convention. Immediate context about when todo was created without requiring mental date parsing.

**Alternatives**:
- Full ISO timestamp → Verbose for UI display
- Human-readable date → Less scannable than relative format

### 11. Pure CSS Modules for Styling
**Decision**: Use CSS Modules (`.module.css` files) without any CSS framework.

**Rationale**: Zero learning curve. No build tool complexity. Easy to understand and modify. CSS variables for theming consistency.

**Alternatives**:
- Tailwind CSS → HTML becomes cluttered with utility classes
- Styled Components → Runtime overhead, over-engineered for MVP
- UI component library → Adds dependencies before we know what we need

## Risks / Trade-offs

| Risk | Impact | Mitigation |
|------|--------|------------|
| H2 data lost on restart | Users lose all todos | Acceptable for MVP; add persistence later if needed |
| No offline support | Can't use app without internet | Acceptable for MVP scope |
| No optimistic UI updates | Slight delay after actions | Acceptable; add if UX feels sluggish |
| No pagination | Large todo lists may be slow | Acceptable for personal use case |
