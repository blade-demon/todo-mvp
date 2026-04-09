## ADDED Requirements

### Requirement: Todo entity data model
The system SHALL store todos with the following fields: id (auto-generated Long), title (required String), description (optional String), completed (Boolean, default false), and createdAt (auto-generated LocalDateTime).

#### Scenario: Todo creation generates timestamps
- **WHEN** a new todo is created
- **THEN** the system SHALL auto-generate the id and set createdAt to the current timestamp

### Requirement: Todo CRUD operations
The system SHALL allow creating, reading, updating, and deleting todo items.

#### Scenario: Create todo
- **WHEN** user submits a new todo with title
- **THEN** system SHALL persist the todo and return it with generated id and createdAt

#### Scenario: Read all todos
- **WHEN** user requests all todos
- **THEN** system SHALL return a list of all todos ordered by createdAt descending

#### Scenario: Read single todo
- **WHEN** user requests a specific todo by id
- **THEN** system SHALL return the todo if found, or return 404 if not found

#### Scenario: Update todo
- **WHEN** user updates a todo's title, description, or completed status
- **THEN** system SHALL persist the changes and return the updated todo

#### Scenario: Delete todo
- **WHEN** user deletes a todo by id
- **THEN** system SHALL remove the todo from storage and return 204 No Content

### Requirement: Toggle todo completion
The system SHALL allow toggling the completed status of a todo without modifying other fields.

#### Scenario: Toggle completed to true
- **WHEN** user toggles an incomplete todo
- **THEN** system SHALL set completed to true and return the updated todo

#### Scenario: Toggle completed to false
- **WHEN** user toggles a completed todo
- **THEN** system SHALL set completed to false and return the updated todo
