## ADDED Requirements

### Requirement: Loading State
The UI SHALL display loading indicators during API requests.

#### Scenario: Loading todos list
- **WHEN** user navigates to the todo list page and API request is in progress
- **THEN** a spinner SHALL be displayed in the main content area

#### Scenario: Loading during create/update/delete
- **WHEN** user performs an action (create/edit/delete) and API request is in progress
- **THEN** the action button SHALL be disabled and show a spinner

### Requirement: Error Handling with Toast
The UI SHALL display error messages using a toast notification system.

#### Scenario: API request fails
- **WHEN** an API request fails (network error, server error, validation error)
- **THEN** a red toast notification SHALL appear with the error message from the API response

#### Scenario: Toast auto-dismisses
- **WHEN** an error toast is displayed
- **THEN** it SHALL automatically disappear after 3 seconds

### Requirement: Date Display in Relative Format
The UI SHALL display createdAt timestamps in relative format.

#### Scenario: Recent timestamps
- **WHEN** todo's createdAt is within 1 minute
- **THEN** display "刚刚" (just now)

#### Scenario: Within 1 hour
- **WHEN** todo's createdAt is within 60 minutes
- **THEN** display "X 分钟前" (X minutes ago)

#### Scenario: Within 24 hours
- **WHEN** todo's createdAt is within 24 hours
- **THEN** display "X 小时前" (X hours ago)

#### Scenario: Within 7 days
- **WHEN** todo's createdAt is within 7 days
- **THEN** display "X 天前" (X days ago)

#### Scenario: Older than 7 days
- **WHEN** todo's createdAt is older than 7 days
- **THEN** display the date in format "YYYY-MM-DD"

### Requirement: Todo Modal for Create and Edit
The UI SHALL use a modal dialog for both creating new todos and editing existing todos.

#### Scenario: Open create modal
- **WHEN** user clicks the "新建 Todo" button
- **THEN** a modal SHALL appear with empty title and description fields, and "创建" button

#### Scenario: Open edit modal
- **WHEN** user clicks the edit button on a todo item
- **THEN** a modal SHALL appear pre-filled with the todo's current title and description, and "保存" button

#### Scenario: Modal fields
- **WHEN** create or edit modal is open
- **THEN** modal SHALL contain:
  - Title input field (required)
  - Description textarea field (optional)
  - "创建"/"保存" submit button
  - "取消" cancel button

#### Scenario: Submit create
- **WHEN** user fills in title and clicks "创建"
- **THEN** modal SHALL close, todo SHALL be created via API, and list SHALL refresh

#### Scenario: Cancel create/edit
- **WHEN** user clicks "取消" or clicks outside the modal
- **THEN** modal SHALL close with no changes saved

### Requirement: Todo list view displays all todos
The UI SHALL display all todos in a list format.

#### Scenario: Displays todo items
- **WHEN** user navigates to the todo list page
- **THEN** all todos SHALL be displayed showing title, description, completed checkbox, edit/delete buttons, and relative createdAt time

#### Scenario: Shows empty state when no todos
- **WHEN** user navigates to the todo list page and no todos exist
- **THEN** UI SHALL display a message "还没有 Todo，创建一个吧！" prompting user to create their first todo

### Requirement: Create new todo
The UI SHALL allow users to create new todos.

#### Scenario: Create todo with title only
- **WHEN** user enters a title and clicks "创建" in the modal
- **THEN** a new todo SHALL be created with description=null and appear in the list

#### Scenario: Create todo with title and description
- **WHEN** user enters both title and description in the modal and clicks "创建"
- **THEN** a new todo SHALL be created with both fields and appear in the list

### Requirement: Edit existing todo
The UI SHALL allow users to edit todo title and description via modal.

#### Scenario: Edit todo opens modal
- **WHEN** user clicks the edit button on a todo
- **THEN** the modal SHALL open pre-filled with the todo's title and description

#### Scenario: Save edited todo
- **WHEN** user modifies the title/description in the modal and clicks "保存"
- **THEN** the todo SHALL be updated via API, modal SHALL close, and list SHALL update

#### Scenario: Cancel edit
- **WHEN** user clicks "取消" or outside the modal during edit
- **THEN** the changes SHALL be discarded and modal SHALL close

### Requirement: Toggle todo completion
The UI SHALL allow users to toggle the completed status.

#### Scenario: Toggle via checkbox
- **WHEN** user clicks the checkbox on a todo
- **THEN** the todo's completed status SHALL be toggled via API and UI SHALL update

### Requirement: Delete todo
The UI SHALL allow users to delete todos.

#### Scenario: Delete todo
- **WHEN** user clicks the delete button on a todo
- **THEN** the todo SHALL be deleted via API and removed from the list

### Requirement: Visual distinction for completed todos
The UI SHALL visually distinguish completed todos from active todos.

#### Scenario: Completed todo styling
- **WHEN** a todo has completed=true
- **THEN** the title SHALL be displayed with strikethrough styling and reduced opacity (0.6)

### Requirement: CSS Styling with CSS Modules
The UI SHALL use plain CSS with CSS Modules for component styling.

#### Scenario: CSS Modules
- **WHEN** components are styled
- **THEN** each component's styles SHALL be in a corresponding `.module.css` file

#### Scenario: CSS Variables for theming
- **WHEN** colors need to be defined
- **THEN** CSS custom properties (variables) SHALL be used for consistency
