## ADDED Requirements

### Requirement: Unified Success Response Format
All successful API responses SHALL be wrapped in a consistent JSON structure.

#### Scenario: Successful single resource response
- **WHEN** server returns a single resource (GET one, POST create, PUT update, PATCH toggle)
- **THEN** response SHALL be `{ "success": true, "data": { ... resource object ... } }` with appropriate HTTP status

#### Scenario: Successful list response
- **WHEN** server returns a list of resources (GET all)
- **THEN** response SHALL be `{ "success": true, "data": [ ... array ... ] }` with HTTP 200

#### Scenario: Successful delete
- **WHEN** server successfully deletes a resource
- **THEN** response SHALL be `{ "success": true, "data": null }` with HTTP 204

### Requirement: GET /api/todos returns all todos
The API SHALL return a JSON array of all todos in the system.

#### Scenario: Returns all todos
- **WHEN** client sends GET /api/todos
- **THEN** server SHALL return 200 OK with `{ "success": true, "data": [ ... todos ordered by createdAt descending ... ] }`

#### Scenario: Returns empty array when no todos
- **WHEN** client sends GET /api/todos and no todos exist
- **THEN** server SHALL return 200 OK with `{ "success": true, "data": [] }`

### Requirement: POST /api/todos creates a todo
The API SHALL create a new todo from the request body.

#### Scenario: Successfully creates todo
- **WHEN** client sends POST /api/todos with valid JSON { "title": "Buy milk", "description": "2% fat" }
- **THEN** server SHALL return 201 Created with `{ "success": true, "data": { created todo with generated id and createdAt } }`

#### Scenario: Creates todo with only title
- **WHEN** client sends POST /api/todos with JSON { "title": "Buy milk" }
- **THEN** server SHALL return 201 Created with `{ "success": true, "data": { todo where description is null and completed is false } }`

### Requirement: PUT /api/todos/{id} updates a todo
The API SHALL update an existing todo.

#### Scenario: Successfully updates todo
- **WHEN** client sends PUT /api/todos/1 with JSON { "title": "Updated", "description": "New desc", "completed": true }
- **THEN** server SHALL return 200 OK with `{ "success": true, "data": { updated todo } }`

#### Scenario: Returns 404 for non-existent todo
- **WHEN** client sends PUT /api/todos/999 with JSON { "title": "Test" }
- **THEN** server SHALL return 404 Not Found with `{ "success": false, "error": { "code": "TODO_NOT_FOUND", "message": "Todo with id 999 not found" } }`

### Requirement: DELETE /api/todos/{id} deletes a todo
The API SHALL delete a todo by id.

#### Scenario: Successfully deletes todo
- **WHEN** client sends DELETE /api/todos/1
- **THEN** server SHALL return 204 No Content with `{ "success": true, "data": null }`

#### Scenario: Returns 404 for non-existent todo
- **WHEN** client sends DELETE /api/todos/999
- **THEN** server SHALL return 404 Not Found with `{ "success": false, "error": { "code": "TODO_NOT_FOUND", "message": "Todo with id 999 not found" } }`

### Requirement: PATCH /api/todos/{id}/toggle toggles completion
The API SHALL toggle the completed status of a todo.

#### Scenario: Toggles from incomplete to complete
- **WHEN** client sends PATCH /api/todos/1/toggle and todo is incomplete
- **THEN** server SHALL set completed to true and return 200 OK with `{ "success": true, "data": { updated todo } }`

#### Scenario: Toggles from complete to incomplete
- **WHEN** client sends PATCH /api/todos/1/toggle and todo is complete
- **THEN** server SHALL set completed to false and return 200 OK with `{ "success": true, "data": { updated todo } }`

### Requirement: Error Response Format
All error responses SHALL follow a consistent structure.

#### Scenario: Resource not found
- **WHEN** client requests a non-existent resource
- **THEN** server SHALL return `{ "success": false, "error": { "code": "TODO_NOT_FOUND", "message": "Human readable message" } }`

#### Scenario: Validation error
- **WHEN** client sends invalid data (e.g., missing required title)
- **THEN** server SHALL return 400 Bad Request with `{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Title is required" } }`

#### Scenario: Internal server error
- **WHEN** server encounters an unexpected error
- **THEN** server SHALL return 500 Internal Server Error with `{ "success": false, "error": { "code": "INTERNAL_ERROR", "message": "An unexpected error occurred" } }`
