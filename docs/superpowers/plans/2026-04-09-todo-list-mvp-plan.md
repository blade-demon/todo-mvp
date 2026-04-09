# Todo List MVP Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个最小可行的 Todo List 全栈应用，验证 React + Spring Boot 开发工作流。实现 Todo 的创建、读取、更新、删除和完成状态切换功能。

**Architecture:** 采用前后端分离架构，后端使用 Spring Boot + JPA + H2 提供 RESTful API，前端使用 React + TypeScript + Vite，通过 Vite 代理访问后端 API。CORS 配置允许前端开发服务器访问。

**Tech Stack:**
- 后端: Spring Boot 3.x, Java 17+, JPA, H2 Database
- 前端: React 19, TypeScript, Vite 5.x, CSS Modules
- 构建工具: Maven (后端), npm (前端)

---

## Chunk 1: Backend Project Setup & Entity

**Files:**
- Create: `todo-backend/pom.xml`
- Create: `todo-backend/src/main/java/com/example/todo/TodoApplication.java`
- Create: `todo-backend/src/main/resources/application.properties`
- Create: `todo-backend/src/main/java/com/example/todo/entity/Todo.java`
- Create: `todo-backend/src/main/java/com/example/todo/repository/TodoRepository.java`

### Task 1: Initialize Spring Boot Project Structure

- [ ] **Step 1: Create project directory structure**

```bash
mkdir -p todo-backend/src/main/java/com/example/todo/{controller,service,repository,entity,dto,exception}
mkdir -p todo-backend/src/main/resources
mkdir -p todo-backend/src/test/java/com/example/todo
```

- [ ] **Step 2: Create pom.xml with dependencies**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.0</version>
        <relativePath/>
    </parent>

    <groupId>com.example</groupId>
    <artifactId>todo-backend</artifactId>
    <version>1.0.0</version>
    <name>todo-backend</name>
    <description>Todo List MVP Backend</description>

    <properties>
        <java.version>17</java.version>
    </properties>

    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>com.h2database</groupId>
            <artifactId>h2</artifactId>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>
```

- [ ] **Step 3: Create TodoApplication.java**

```java
package com.example.todo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class TodoApplication {
    public static void main(String[] args) {
        SpringApplication.run(TodoApplication.class, args);
    }
}
```

- [ ] **Step 4: Configure application.properties**

```properties
# H2 Database
spring.datasource.url=jdbc:h2:mem:todo
spring.datasource.driverClassName=org.h2.Driver
spring.datasource.username=sa
spring.datasource.password=

# JPA
spring.jpa.database-platform=org.hibernate.dialect.H2Dialect
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.show-sql=true

# H2 Console (disable in production)
spring.h2.console.enabled=true
spring.h2.console.path=/h2-console

# CORS - Allow frontend origin
cors.allowed-origins=http://localhost:5173

# Server
server.port=8080
```

- [ ] **Step 5: Add CORS configuration class**

Create `todo-backend/src/main/java/com/example/todo/config/CorsConfig.java`:

```java
package com.example.todo.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

@Configuration
public class CorsConfig {

    @Value("${cors.allowed-origins}")
    private String allowedOrigin;

    @Bean
    public CorsFilter corsFilter() {
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowCredentials(true);
        config.addAllowedOrigin(allowedOrigin);
        config.addAllowedHeader("*");
        config.addAllowedMethod("*");
        source.registerCorsConfiguration("/**", config);
        return new CorsFilter(source);
    }
}
```

- [ ] **Step 6: Verify Maven build**

Run: `cd todo-backend && ./mvnw clean compile`
Expected: BUILD SUCCESS

- [ ] **Step 7: Commit**

```bash
git add todo-backend/
git commit -m "feat: initialize Spring Boot project structure with H2 and CORS"
```

### Task 2: Implement Todo Entity and Repository

- [ ] **Step 1: Create Todo entity**

Create `todo-backend/src/main/java/com/example/todo/entity/Todo.java`:

```java
package com.example.todo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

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

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Boolean getCompleted() {
        return completed;
    }

    public void setCompleted(Boolean completed) {
        this.completed = completed;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
```

- [ ] **Step 2: Create TodoRepository**

Create `todo-backend/src/main/java/com/example/todo/repository/TodoRepository.java`:

```java
package com.example.todo.repository;

import com.example.todo.entity.Todo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TodoRepository extends JpaRepository<Todo, Long> {
}
```

- [ ] **Step 3: Create Todo entity test**

Create `todo-backend/src/test/java/com/example/todo/entity/TodoTest.java`:

```java
package com.example.todo.entity;

import org.junit.jupiter.api.Test;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class TodoTest {

    @Test
    void shouldCreateTodoWithDefaultCompletedFalse() {
        Todo todo = new Todo();
        todo.setTitle("Test Todo");
        
        assertFalse(todo.getCompleted());
    }

    @Test
    void shouldSetCreatedAtOnPrePersist() {
        Todo todo = new Todo();
        todo.setTitle("Test Todo");
        
        // Simulate PrePersist
        todo.onCreate();
        
        assertNotNull(todo.getCreatedAt());
        assertTrue(todo.getCreatedAt().isBefore(LocalDateTime.now().plusSeconds(1)));
    }

    @Test
    void shouldSetAndGetAllFields() {
        Todo todo = new Todo();
        todo.setId(1L);
        todo.setTitle("Test Title");
        todo.setDescription("Test Description");
        todo.setCompleted(true);
        
        assertEquals(1L, todo.getId());
        assertEquals("Test Title", todo.getTitle());
        assertEquals("Test Description", todo.getDescription());
        assertTrue(todo.getCompleted());
    }
}
```

- [ ] **Step 4: Run tests**

Run: `cd todo-backend && ./mvnw test -Dtest=TodoTest`
Expected: All tests PASS

- [ ] **Step 5: Commit**

```bash
git add todo-backend/
git commit -m "feat: add Todo entity and repository"
```

---

## Chunk 2: Backend API Implementation

**Files:**
- Create: `todo-backend/src/main/java/com/example/todo/dto/ApiResponse.java`
- Create: `todo-backend/src/main/java/com/example/todo/dto/ErrorResponse.java`
- Create: `todo-backend/src/main/java/com/example/todo/dto/ErrorDetail.java`
- Create: `todo-backend/src/main/java/com/example/todo/exception/TodoNotFoundException.java`
- Create: `todo-backend/src/main/java/com/example/todo/exception/GlobalExceptionHandler.java`
- Create: `todo-backend/src/main/java/com/example/todo/service/TodoService.java`
- Create: `todo-backend/src/main/java/com/example/todo/controller/TodoController.java`

### Task 3: Implement DTOs

- [ ] **Step 1: Create ApiResponse DTO**

Create `todo-backend/src/main/java/com/example/todo/dto/ApiResponse.java`:

```java
package com.example.todo.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {
    private boolean success;
    private T data;
    private ErrorResponse error;

    public ApiResponse() {}

    public static <T> ApiResponse<T> success(T data) {
        ApiResponse<T> response = new ApiResponse<>();
        response.setSuccess(true);
        response.setData(data);
        return response;
    }

    public static <T> ApiResponse<T> success() {
        ApiResponse<T> response = new ApiResponse<>();
        response.setSuccess(true);
        return response;
    }

    public static <T> ApiResponse<T> error(String code, String message) {
        ApiResponse<T> response = new ApiResponse<>();
        response.setSuccess(false);
        response.setError(new ErrorResponse(code, message));
        return response;
    }

    // Getters and Setters
    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public T getData() {
        return data;
    }

    public void setData(T data) {
        this.data = data;
    }

    public ErrorResponse getError() {
        return error;
    }

    public void setError(ErrorResponse error) {
        this.error = error;
    }
}
```

- [ ] **Step 2: Create ErrorResponse DTO**

Create `todo-backend/src/main/java/com/example/todo/dto/ErrorResponse.java`:

```java
package com.example.todo.dto;

public class ErrorResponse {
    private String code;
    private String message;

    public ErrorResponse() {}

    public ErrorResponse(String code, String message) {
        this.code = code;
        this.message = message;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
```

- [ ] **Step 3: Create TodoNotFoundException**

Create `todo-backend/src/main/java/com/example/todo/exception/TodoNotFoundException.java`:

```java
package com.example.todo.exception;

public class TodoNotFoundException extends RuntimeException {
    public TodoNotFoundException(Long id) {
        super("Todo not found with id: " + id);
    }
}
```

- [ ] **Step 4: Create GlobalExceptionHandler**

Create `todo-backend/src/main/java/com/example/todo/exception/GlobalExceptionHandler.java`:

```java
package com.example.todo.exception;

import com.example.todo.dto.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(TodoNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleTodoNotFound(TodoNotFoundException ex) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("TODO_NOT_FOUND", ex.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidationError(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .findFirst()
                .orElse("Validation failed");
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error("VALIDATION_ERROR", message));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGenericError(Exception ex) {
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("INTERNAL_ERROR", "An unexpected error occurred"));
    }
}
```

- [ ] **Step 5: Create ApiResponse test**

Create `todo-backend/src/test/java/com/example/todo/dto/ApiResponseTest.java`:

```java
package com.example.todo.dto;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ApiResponseTest {

    @Test
    void shouldCreateSuccessResponse() {
        String data = "test";
        ApiResponse<String> response = ApiResponse.success(data);
        
        assertTrue(response.isSuccess());
        assertEquals(data, response.getData());
        assertNull(response.getError());
    }

    @Test
    void shouldCreateErrorResponse() {
        ApiResponse<Void> response = ApiResponse.error("TEST_ERROR", "Test message");
        
        assertFalse(response.isSuccess());
        assertNull(response.getData());
        assertNotNull(response.getError());
        assertEquals("TEST_ERROR", response.getError().getCode());
        assertEquals("Test message", response.getError().getMessage());
    }
}
```

- [ ] **Step 6: Run DTO tests**

Run: `cd todo-backend && ./mvnw test -Dtest=ApiResponseTest`
Expected: All tests PASS

- [ ] **Step 7: Commit**

```bash
git add todo-backend/
git commit -m "feat: add API response DTOs and exception handling"
```

### Task 4: Implement TodoService

- [ ] **Step 1: Create TodoService**

Create `todo-backend/src/main/java/com/example/todo/service/TodoService.java`:

```java
package com.example.todo.service;

import com.example.todo.entity.Todo;
import com.example.todo.exception.TodoNotFoundException;
import com.example.todo.repository.TodoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class TodoService {

    private final TodoRepository todoRepository;

    public TodoService(TodoRepository todoRepository) {
        this.todoRepository = todoRepository;
    }

    public List<Todo> getAllTodos() {
        return todoRepository.findAll();
    }

    public Todo getTodoById(Long id) {
        return todoRepository.findById(id)
                .orElseThrow(() -> new TodoNotFoundException(id));
    }

    public Todo createTodo(String title, String description) {
        Todo todo = new Todo();
        todo.setTitle(title);
        todo.setDescription(description);
        todo.setCompleted(false);
        return todoRepository.save(todo);
    }

    public Todo updateTodo(Long id, String title, String description, Boolean completed) {
        Todo todo = getTodoById(id);
        if (title != null) {
            todo.setTitle(title);
        }
        if (description != null) {
            todo.setDescription(description);
        }
        if (completed != null) {
            todo.setCompleted(completed);
        }
        return todoRepository.save(todo);
    }

    public void deleteTodo(Long id) {
        Todo todo = getTodoById(id);
        todoRepository.delete(todo);
    }

    public Todo toggleTodo(Long id) {
        Todo todo = getTodoById(id);
        todo.setCompleted(!todo.getCompleted());
        return todoRepository.save(todo);
    }
}
```

- [ ] **Step 2: Create TodoService test**

Create `todo-backend/src/test/java/com/example/todo/service/TodoServiceTest.java`:

```java
package com.example.todo.service;

import com.example.todo.entity.Todo;
import com.example.todo.exception.TodoNotFoundException;
import com.example.todo.repository.TodoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TodoServiceTest {

    @Mock
    private TodoRepository todoRepository;

    @InjectMocks
    private TodoService todoService;

    private Todo testTodo;

    @BeforeEach
    void setUp() {
        testTodo = new Todo();
        testTodo.setId(1L);
        testTodo.setTitle("Test Todo");
        testTodo.setDescription("Test Description");
        testTodo.setCompleted(false);
    }

    @Test
    void shouldGetAllTodos() {
        List<Todo> todos = Arrays.asList(testTodo);
        when(todoRepository.findAll()).thenReturn(todos);

        List<Todo> result = todoService.getAllTodos();

        assertEquals(1, result.size());
        verify(todoRepository).findAll();
    }

    @Test
    void shouldGetTodoById() {
        when(todoRepository.findById(1L)).thenReturn(Optional.of(testTodo));

        Todo result = todoService.getTodoById(1L);

        assertNotNull(result);
        assertEquals("Test Todo", result.getTitle());
    }

    @Test
    void shouldThrowExceptionWhenTodoNotFound() {
        when(todoRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(TodoNotFoundException.class, () -> todoService.getTodoById(999L));
    }

    @Test
    void shouldCreateTodo() {
        when(todoRepository.save(any(Todo.class))).thenReturn(testTodo);

        Todo result = todoService.createTodo("Test Todo", "Test Description");

        assertNotNull(result);
        assertEquals("Test Todo", result.getTitle());
        verify(todoRepository).save(any(Todo.class));
    }

    @Test
    void shouldUpdateTodo() {
        when(todoRepository.findById(1L)).thenReturn(Optional.of(testTodo));
        when(todoRepository.save(any(Todo.class))).thenReturn(testTodo);

        Todo result = todoService.updateTodo(1L, "Updated Title", "Updated Desc", true);

        assertNotNull(result);
        verify(todoRepository).save(any(Todo.class));
    }

    @Test
    void shouldDeleteTodo() {
        when(todoRepository.findById(1L)).thenReturn(Optional.of(testTodo));
        doNothing().when(todoRepository).delete(testTodo);

        todoService.deleteTodo(1L);

        verify(todoRepository).delete(testTodo);
    }

    @Test
    void shouldToggleTodo() {
        when(todoRepository.findById(1L)).thenReturn(Optional.of(testTodo));
        when(todoRepository.save(any(Todo.class))).thenReturn(testTodo);

        todoService.toggleTodo(1L);

        assertTrue(testTodo.getCompleted());
        verify(todoRepository).save(testTodo);
    }
}
```

- [ ] **Step 3: Run TodoService tests**

Run: `cd todo-backend && ./mvnw test -Dtest=TodoServiceTest`
Expected: All tests PASS

- [ ] **Step 4: Commit**

```bash
git add todo-backend/
git commit -m "feat: implement TodoService with CRUD operations"
```

### Task 5: Implement TodoController

- [ ] **Step 1: Create TodoController**

Create `todo-backend/src/main/java/com/example/todo/controller/TodoController.java`:

```java
package com.example.todo.controller;

import com.example.todo.dto.ApiResponse;
import com.example.todo.entity.Todo;
import com.example.todo.service.TodoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/todos")
@CrossOrigin(origins = "http://localhost:5173")
public class TodoController {

    private final TodoService todoService;

    public TodoController(TodoService todoService) {
        this.todoService = todoService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Todo>>> getAllTodos() {
        List<Todo> todos = todoService.getAllTodos();
        return ResponseEntity.ok(ApiResponse.success(todos));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Todo>> getTodoById(@PathVariable Long id) {
        Todo todo = todoService.getTodoById(id);
        return ResponseEntity.ok(ApiResponse.success(todo));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Todo>> createTodo(@RequestBody CreateTodoRequest request) {
        Todo todo = todoService.createTodo(request.getTitle(), request.getDescription());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(todo));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Todo>> updateTodo(
            @PathVariable Long id,
            @RequestBody UpdateTodoRequest request) {
        Todo todo = todoService.updateTodo(id, request.getTitle(), request.getDescription(), request.getCompleted());
        return ResponseEntity.ok(ApiResponse.success(todo));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTodo(@PathVariable Long id) {
        todoService.deleteTodo(id);
        return ResponseEntity.ok(ApiResponse.success());
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<ApiResponse<Todo>> toggleTodo(@PathVariable Long id) {
        Todo todo = todoService.toggleTodo(id);
        return ResponseEntity.ok(ApiResponse.success(todo));
    }
}
```

- [ ] **Step 2: Create request DTOs**

Create `todo-backend/src/main/java/com/example/todo/controller/CreateTodoRequest.java`:

```java
package com.example.todo.controller;

import jakarta.validation.constraints.NotBlank;

public class CreateTodoRequest {
    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
```

Create `todo-backend/src/main/java/com/example/todo/controller/UpdateTodoRequest.java`:

```java
package com.example.todo.controller;

public class UpdateTodoRequest {
    private String title;
    private String description;
    private Boolean completed;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Boolean getCompleted() {
        return completed;
    }

    public void setCompleted(Boolean completed) {
        this.completed = completed;
    }
}
```

- [ ] **Step 3: Create TodoController test**

Create `todo-backend/src/test/java/com/example/todo/controller/TodoControllerTest.java`:

```java
package com.example.todo.controller;

import com.example.todo.entity.Todo;
import com.example.todo.service.TodoService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(TodoController.class)
class TodoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private TodoService todoService;

    private Todo testTodo;

    @BeforeEach
    void setUp() {
        testTodo = new Todo();
        testTodo.setId(1L);
        testTodo.setTitle("Test Todo");
        testTodo.setDescription("Test Description");
        testTodo.setCompleted(false);
    }

    @Test
    void shouldGetAllTodos() throws Exception {
        List<Todo> todos = Arrays.asList(testTodo);
        when(todoService.getAllTodos()).thenReturn(todos);

        mockMvc.perform(get("/api/todos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].title").value("Test Todo"));
    }

    @Test
    void shouldCreateTodo() throws Exception {
        when(todoService.createTodo(anyString(), anyString())).thenReturn(testTodo);

        CreateTodoRequest request = new CreateTodoRequest();
        request.setTitle("Test Todo");
        request.setDescription("Test Description");

        mockMvc.perform(post("/api/todos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.title").value("Test Todo"));
    }

    @Test
    void shouldReturn400WhenCreatingWithBlankTitle() throws Exception {
        CreateTodoRequest request = new CreateTodoRequest();
        request.setTitle("");

        mockMvc.perform(post("/api/todos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.error.code").value("VALIDATION_ERROR"));
    }

    @Test
    void shouldToggleTodo() throws Exception {
        testTodo.setCompleted(true);
        when(todoService.toggleTodo(1L)).thenReturn(testTodo);

        mockMvc.perform(patch("/api/todos/1/toggle"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.completed").value(true));
    }

    @Test
    void shouldDeleteTodo() throws Exception {
        mockMvc.perform(delete("/api/todos/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
```

- [ ] **Step 4: Run TodoController tests**

Run: `cd todo-backend && ./mvnw test -Dtest=TodoControllerTest`
Expected: All tests PASS

- [ ] **Step 5: Verify API with curl (start server first)**

Start server: `cd todo-backend && ./mvnw spring-boot:run &`
Wait for startup, then:

```bash
# Test GET /api/todos
curl -s http://localhost:8080/api/todos | jq .

# Test POST /api/todos
curl -s -X POST http://localhost:8080/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Todo","description":"Test Description"}' | jq .

# Test PATCH /api/todos/1/toggle
curl -s -X PATCH http://localhost:8080/api/todos/1/toggle | jq .
```

- [ ] **Step 6: Commit**

```bash
git add todo-backend/
git commit -m "feat: implement TodoController with REST endpoints"
```

---

## Chunk 3: Frontend Project Setup

**Files:**
- Create: `todo-frontend/` (Vite project)
- Modify: `todo-frontend/vite.config.ts`
- Create: `todo-frontend/src/types/todo.ts`
- Create: `todo-frontend/src/services/todoApi.ts`
- Create: `todo-frontend/src/utils/formatDate.ts`

### Task 6: Initialize React + TypeScript + Vite Project

- [ ] **Step 1: Create Vite project**

```bash
npm create vite@latest todo-frontend -- --template react-ts
cd todo-frontend
npm install
```

- [ ] **Step 2: Configure vite.config.ts with proxy**

Modify `todo-frontend/vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
```

- [ ] **Step 3: Define TypeScript types**

Create `todo-frontend/src/types/todo.ts`:

```typescript
export interface Todo {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface CreateTodoInput {
  title: string;
  description?: string;
}

export interface UpdateTodoInput {
  title?: string;
  description?: string;
  completed?: boolean;
}
```

- [ ] **Step 4: Create todoApi service**

Create `todo-frontend/src/services/todoApi.ts`:

```typescript
import { ApiResponse, CreateTodoInput, UpdateTodoInput, Todo } from '../types/todo';

const API_BASE = '/api/todos';

async function handleResponse<T>(response: Response): Promise<T> {
  const json: ApiResponse<T> = await response.json();
  if (!json.success) {
    throw new Error(json.error?.message || 'An error occurred');
  }
  return json.data;
}

export const todoApi = {
  getAll: async (): Promise<Todo[]> => {
    const response = await fetch(API_BASE);
    return handleResponse<Todo[]>(response);
  },

  create: async (data: CreateTodoInput): Promise<Todo> => {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Todo>(response);
  },

  update: async (id: number, data: UpdateTodoInput): Promise<Todo> => {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Todo>(response);
  },

  delete: async (id: number): Promise<void> => {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<void>(response);
  },

  toggle: async (id: number): Promise<Todo> => {
    const response = await fetch(`${API_BASE}/${id}/toggle`, {
      method: 'PATCH',
    });
    return handleResponse<Todo>(response);
  },
};
```

- [ ] **Step 5: Create formatDate utility**

Create `todo-frontend/src/utils/formatDate.ts`:

```typescript
export function formatRelativeTime(dateString: string): string {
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

- [ ] **Step 6: Create formatDate test**

Create `todo-frontend/src/utils/formatDate.test.ts`:

```typescript
import { formatRelativeTime } from './formatDate';

describe('formatRelativeTime', () => {
  it('should return "刚刚" for dates less than 1 minute ago', () => {
    const now = new Date();
    const result = formatRelativeTime(now.toISOString());
    expect(result).toBe('刚刚');
  });

  it('should return minutes for dates less than 1 hour ago', () => {
    const date = new Date(Date.now() - 5 * 60 * 1000); // 5 minutes ago
    const result = formatRelativeTime(date.toISOString());
    expect(result).toBe('5 分钟前');
  });

  it('should return hours for dates less than 24 hours ago', () => {
    const date = new Date(Date.now() - 3 * 60 * 60 * 1000); // 3 hours ago
    const result = formatRelativeTime(date.toISOString());
    expect(result).toBe('3 小时前');
  });

  it('should return days for dates less than 7 days ago', () => {
    const date = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000); // 2 days ago
    const result = formatRelativeTime(date.toISOString());
    expect(result).toBe('2 天前');
  });

  it('should return ISO date for dates more than 7 days ago', () => {
    const date = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000); // 10 days ago
    const result = formatRelativeTime(date.toISOString());
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
```

- [ ] **Step 7: Run formatDate tests**

Run: `cd todo-frontend && npm test -- --run formatDate`
Expected: All tests PASS

- [ ] **Step 8: Commit**

```bash
git add todo-frontend/
git commit -m "feat: initialize Vite + React + TypeScript project with types and API service"
```

---

## Chunk 4: Frontend Components

**Files:**
- Create: `todo-frontend/src/context/TodoContext.tsx`
- Create: `todo-frontend/src/components/Toast.tsx`
- Create: `todo-frontend/src/components/TodoModal.tsx`
- Create: `todo-frontend/src/components/TodoItem.tsx`
- Create: `todo-frontend/src/components/TodoList.tsx`
- Create: `todo-frontend/src/components/Header.tsx`

### Task 7: Implement TodoContext

- [ ] **Step 1: Create TodoContext**

Create `todo-frontend/src/context/TodoContext.tsx`:

```typescript
import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import { Todo, CreateTodoInput, UpdateTodoInput } from '../types/todo';
import { todoApi } from '../services/todoApi';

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

const initialState: TodoState = {
  todos: [],
  loading: false,
  error: null,
};

function todoReducer(state: TodoState, action: TodoAction): TodoState {
  switch (action.type) {
    case 'SET_TODOS':
      return { ...state, todos: action.payload };
    case 'ADD_TODO':
      return { ...state, todos: [action.payload, ...state.todos] };
    case 'UPDATE_TODO':
      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.payload.id ? action.payload : todo
        ),
      };
    case 'DELETE_TODO':
      return {
        ...state,
        todos: state.todos.filter((todo) => todo.id !== action.payload),
      };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

interface TodoContextValue {
  state: TodoState;
  fetchTodos: () => Promise<void>;
  createTodo: (input: CreateTodoInput) => Promise<void>;
  updateTodo: (id: number, input: UpdateTodoInput) => Promise<void>;
  deleteTodo: (id: number) => Promise<void>;
  toggleTodo: (id: number) => Promise<void>;
  clearError: () => void;
}

const TodoContext = createContext<TodoContextValue | null>(null);

export function TodoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(todoReducer, initialState);

  const fetchTodos = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      const todos = await todoApi.getAll();
      dispatch({ type: 'SET_TODOS', payload: todos });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: (err as Error).message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const createTodo = useCallback(async (input: CreateTodoInput) => {
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      const todo = await todoApi.create(input);
      dispatch({ type: 'ADD_TODO', payload: todo });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: (err as Error).message });
      throw err;
    }
  }, []);

  const updateTodo = useCallback(async (id: number, input: UpdateTodoInput) => {
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      const todo = await todoApi.update(id, input);
      dispatch({ type: 'UPDATE_TODO', payload: todo });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: (err as Error).message });
      throw err;
    }
  }, []);

  const deleteTodo = useCallback(async (id: number) => {
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      await todoApi.delete(id);
      dispatch({ type: 'DELETE_TODO', payload: id });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: (err as Error).message });
      throw err;
    }
  }, []);

  const toggleTodo = useCallback(async (id: number) => {
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      const todo = await todoApi.toggle(id);
      dispatch({ type: 'UPDATE_TODO', payload: todo });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: (err as Error).message });
      throw err;
    }
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'SET_ERROR', payload: null });
  }, []);

  return (
    <TodoContext.Provider
      value={{
        state,
        fetchTodos,
        createTodo,
        updateTodo,
        deleteTodo,
        toggleTodo,
        clearError,
      }}
    >
      {children}
    </TodoContext.Provider>
  );
}

export function useTodo() {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error('useTodo must be used within TodoProvider');
  }
  return context;
}
```

- [ ] **Step 2: Create TodoContext test**

Create `todo-frontend/src/context/TodoContext.test.tsx`:

```typescript
import { renderHook, act } from '@testing-library/react';
import { TodoProvider, useTodo } from './TodoContext';
import { Todo } from '../types/todo';

// Mock todoApi
jest.mock('../services/todoApi', () => ({
  todoApi: {
    getAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    toggle: jest.fn(),
  },
}));

import { todoApi } from '../services/todoApi';

const mockTodo: Todo = {
  id: 1,
  title: 'Test Todo',
  description: 'Test Description',
  completed: false,
  createdAt: new Date().toISOString(),
};

describe('TodoContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should provide initial state', () => {
    const { result } = renderHook(() => useTodo(), { wrapper: TodoProvider });
    expect(result.current.state.todos).toEqual([]);
    expect(result.current.state.loading).toBe(false);
    expect(result.current.state.error).toBeNull();
  });

  it('should fetch todos', async () => {
    (todoApi.getAll as jest.Mock).mockResolvedValue([mockTodo]);

    const { result } = renderHook(() => useTodo(), { wrapper: TodoProvider });

    await act(async () => {
      await result.current.fetchTodos();
    });

    expect(result.current.state.todos).toHaveLength(1);
    expect(result.current.state.loading).toBe(false);
  });

  it('should handle errors', async () => {
    (todoApi.getAll as jest.Mock).mockRejectedValue(new Error('API Error'));

    const { result } = renderHook(() => useTodo(), { wrapper: TodoProvider });

    await act(async () => {
      await result.current.fetchTodos();
    });

    expect(result.current.state.error).toBe('API Error');
  });

  it('should clear error', async () => {
    (todoApi.getAll as jest.Mock).mockRejectedValue(new Error('API Error'));

    const { result } = renderHook(() => useTodo(), { wrapper: TodoProvider });

    await act(async () => {
      await result.current.fetchTodos();
    });

    expect(result.current.state.error).toBe('API Error');

    act(() => {
      result.current.clearError();
    });

    expect(result.current.state.error).toBeNull();
  });
});
```

- [ ] **Step 3: Run context tests**

Run: `cd todo-frontend && npm test -- --run TodoContext`
Expected: All tests PASS

- [ ] **Step 4: Commit**

```bash
git add todo-frontend/
git commit -m "feat: implement TodoContext with useReducer"
```

### Task 8: Implement Toast Component

- [ ] **Step 1: Create Toast component**

Create `todo-frontend/src/components/Toast.tsx`:

```typescript
import { useEffect, useState } from 'react';
import styles from './Toast.module.css';

interface ToastProps {
  message: string;
  onClose: () => void;
  duration?: number;
}

export function Toast({ message, onClose, duration = 3000 }: ToastProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300); // Wait for fade out animation
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!isVisible) return null;

  return (
    <div className={styles.toast}>
      <span className={styles.message}>{message}</span>
      <button className={styles.closeButton} onClick={onClose}>
        ×
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Create Toast CSS module**

Create `todo-frontend/src/components/Toast.module.css`:

```css
.toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  background-color: #ef4444;
  color: white;
  padding: 12px 20px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.message {
  font-size: 14px;
}

.closeButton {
  background: none;
  border: none;
  color: white;
  font-size: 20px;
  cursor: pointer;
  padding: 0;
  line-height: 1;
  opacity: 0.8;
  transition: opacity 0.2s;
}

.closeButton:hover {
  opacity: 1;
}
```

- [ ] **Step 3: Commit**

```bash
git add todo-frontend/
git commit -m "feat: implement Toast component"
```

### Task 9: Implement TodoModal Component

- [ ] **Step 1: Create TodoModal component**

Create `todo-frontend/src/components/TodoModal.tsx`:

```typescript
import { useState, useEffect } from 'react';
import { Todo, CreateTodoInput } from '../types/todo';
import styles from './TodoModal.module.css';

interface TodoModalProps {
  isOpen: boolean;
  todo?: Todo | null;
  onClose: () => void;
  onSubmit: (input: CreateTodoInput) => Promise<void>;
}

export function TodoModal({ isOpen, todo, onClose, onSubmit }: TodoModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isEditMode = Boolean(todo);

  useEffect(() => {
    if (todo) {
      setTitle(todo.title);
      setDescription(todo.description || '');
    } else {
      setTitle('');
      setDescription('');
    }
    setError('');
  }, [todo, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('标题不能为空');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await onSubmit({ title: title.trim(), description: description.trim() || undefined });
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>{isEditMode ? '编辑 Todo' : '新建 Todo'}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>标题</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={styles.input}
              placeholder="输入 Todo 标题"
              autoFocus
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>描述（可选）</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={styles.textarea}
              placeholder="输入描述"
              rows={3}
            />
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.actions}>
            <button type="button" onClick={onClose} className={styles.cancelButton}>
              取消
            </button>
            <button type="submit" disabled={isSubmitting} className={styles.submitButton}>
              {isSubmitting ? '提交中...' : isEditMode ? '保存' : '创建'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create TodoModal CSS module**

Create `todo-frontend/src/components/TodoModal.module.css`:

```css
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 480px;
  margin: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

.closeButton {
  background: none;
  border: none;
  font-size: 24px;
  color: #6b7280;
  cursor: pointer;
  padding: 0;
  line-height: 1;
}

.closeButton:hover {
  color: #1f2937;
}

.form {
  padding: 24px;
}

.field {
  margin-bottom: 16px;
}

.label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
}

.input,
.textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box;
}

.input:focus,
.textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.textarea {
  resize: vertical;
  min-height: 80px;
}

.error {
  color: #ef4444;
  font-size: 14px;
  margin-bottom: 16px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.cancelButton,
.submitButton {
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.cancelButton {
  background: white;
  border: 1px solid #d1d5db;
  color: #374151;
}

.cancelButton:hover {
  background: #f9fafb;
}

.submitButton {
  background: #3b82f6;
  border: none;
  color: white;
}

.submitButton:hover:not(:disabled) {
  background: #2563eb;
}

.submitButton:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
```

- [ ] **Step 3: Commit**

```bash
git add todo-frontend/
git commit -m "feat: implement TodoModal component"
```

### Task 10: Implement TodoItem Component

- [ ] **Step 1: Create TodoItem component**

Create `todo-frontend/src/components/TodoItem.tsx`:

```typescript
import { Todo } from '../types/todo';
import { formatRelativeTime } from '../utils/formatDate';
import styles from './TodoItem.module.css';

interface TodoItemProps {
  todo: Todo;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function TodoItem({ todo, onToggle, onEdit, onDelete }: TodoItemProps) {
  return (
    <div className={`${styles.item} ${todo.completed ? styles.completed : ''}`}>
      <div className={styles.content}>
        <div className={styles.header}>
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={onToggle}
              className={styles.checkboxInput}
            />
            <span className={styles.checkboxCustom}>
              {todo.completed && <span className={styles.checkmark}>✓</span>}
            </span>
          </label>
          <span className={styles.title}>{todo.title}</span>
        </div>

        {todo.description && (
          <p className={styles.description}>{todo.description}</p>
        )}

        <span className={styles.time}>{formatRelativeTime(todo.createdAt)}</span>
      </div>

      <div className={styles.actions}>
        <button
          className={styles.actionButton}
          onClick={onEdit}
          title="编辑"
        >
          ✏️
        </button>
        <button
          className={`${styles.actionButton} ${styles.deleteButton}`}
          onClick={onDelete}
          title="删除"
        >
          🗑️
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create TodoItem CSS module**

Create `todo-frontend/src/components/TodoItem.module.css`:

```css
.item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.2s;
}

.item:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.item.completed {
  opacity: 0.6;
}

.item.completed .title {
  text-decoration: line-through;
  color: #6b7280;
}

.content {
  flex: 1;
}

.header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.checkbox {
  position: relative;
  display: flex;
  align-items: center;
  cursor: pointer;
}

.checkboxInput {
  position: absolute;
  opacity: 0;
  cursor: pointer;
}

.checkboxCustom {
  width: 20px;
  height: 20px;
  border: 2px solid #d1d5db;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s, border-color 0.2s;
}

.checkboxInput:checked + .checkboxCustom {
  background-color: #3b82f6;
  border-color: #3b82f6;
}

.checkmark {
  color: white;
  font-size: 12px;
  font-weight: bold;
}

.title {
  font-size: 16px;
  font-weight: 500;
  color: #1f2937;
}

.description {
  margin: 8px 0 0 32px;
  font-size: 14px;
  color: #6b7280;
}

.time {
  display: block;
  margin: 8px 0 0 32px;
  font-size: 12px;
  color: #9ca3af;
}

.actions {
  display: flex;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.2s;
}

.item:hover .actions {
  opacity: 1;
}

.actionButton {
  background: none;
  border: none;
  padding: 4px;
  cursor: pointer;
  font-size: 16px;
  opacity: 0.6;
  transition: opacity 0.2s;
}

.actionButton:hover {
  opacity: 1;
}

.deleteButton:hover {
  color: #ef4444;
}
```

- [ ] **Step 3: Commit**

```bash
git add todo-frontend/
git commit -m "feat: implement TodoItem component"
```

### Task 11: Implement TodoList and Header Components

- [ ] **Step 1: Create Header component**

Create `todo-frontend/src/components/Header.tsx`:

```typescript
import styles from './Header.module.css';

interface HeaderProps {
  onNewTodo: () => void;
}

export function Header({ onNewTodo }: HeaderProps) {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>📝 我的 Todo</h1>
      <button className={styles.newButton} onClick={onNewTodo}>
        新建 Todo
      </button>
    </header>
  );
}
```

Create `todo-frontend/src/components/Header.module.css`:

```css
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
}

.title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
}

.newButton {
  padding: 10px 20px;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.newButton:hover {
  background: #2563eb;
}
```

- [ ] **Step 2: Create TodoList component**

Create `todo-frontend/src/components/TodoList.tsx`:

```typescript
import { useTodo } from '../context/TodoContext';
import { TodoItem } from './TodoItem';
import styles from './TodoList.module.css';

interface TodoListProps {
  onEdit: (todo: any) => void;
}

export function TodoList({ onEdit }: TodoListProps) {
  const { state, toggleTodo, deleteTodo } = useTodo();
  const { todos, loading } = state;

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <span>加载中...</span>
      </div>
    );
  }

  if (todos.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyText}>还没有 Todo，创建一个吧！</p>
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={() => toggleTodo(todo.id)}
          onEdit={() => onEdit(todo)}
          onDelete={() => deleteTodo(todo.id)}
        />
      ))}
    </div>
  );
}
```

Create `todo-frontend/src/components/TodoList.module.css`:

```css
.list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px;
  color: #6b7280;
  gap: 12px;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.empty {
  display: flex;
  justify-content: center;
  padding: 48px;
}

.emptyText {
  font-size: 16px;
  color: #9ca3af;
}
```

- [ ] **Step 3: Commit**

```bash
git add todo-frontend/
git commit -m "feat: implement TodoList and Header components"
```

---

## Chunk 5: Frontend Styling & Integration

**Files:**
- Create: `todo-frontend/src/index.css`
- Modify: `todo-frontend/src/App.tsx`
- Modify: `todo-frontend/src/main.tsx`

### Task 12: Implement App Component and Global Styles

- [ ] **Step 1: Create global CSS with variables**

Create `todo-frontend/src/index.css`:

```css
:root {
  --color-primary: #3b82f6;
  --color-danger: #ef4444;
  --color-success: #22c55e;
  --color-bg: #f3f4f6;
  --color-text: #1f2937;
  --color-text-muted: #6b7280;
  --radius: 8px;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
    Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  background-color: var(--color-bg);
  color: var(--color-text);
  line-height: 1.5;
}

#root {
  min-height: 100vh;
  padding: 24px;
}
```

- [ ] **Step 2: Create App component**

Modify `todo-frontend/src/App.tsx`:

```typescript
import { useState, useEffect } from 'react';
import { TodoProvider, useTodo } from './context/TodoContext';
import { Header } from './components/Header';
import { TodoList } from './components/TodoList';
import { TodoModal } from './components/TodoModal';
import { Toast } from './components/Toast';
import { Todo, CreateTodoInput } from './types/todo';
import './index.css';

function AppContent() {
  const { state, fetchTodos, createTodo, updateTodo, clearError } = useTodo();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  useEffect(() => {
    if (state.error) {
      setToastMessage(state.error);
    }
  }, [state.error]);

  const handleNewTodo = () => {
    setEditingTodo(null);
    setIsModalOpen(true);
  };

  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTodo(null);
  };

  const handleSubmit = async (input: CreateTodoInput) => {
    if (editingTodo) {
      await updateTodo(editingTodo.id, input);
    } else {
      await createTodo(input);
    }
  };

  const handleCloseToast = () => {
    setToastMessage(null);
    clearError();
  };

  return (
    <div>
      <Header onNewTodo={handleNewTodo} />
      <TodoList onEdit={handleEdit} />
      <TodoModal
        isOpen={isModalOpen}
        todo={editingTodo}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
      />
      {toastMessage && (
        <Toast message={toastMessage} onClose={handleCloseToast} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <TodoProvider>
      <AppContent />
    </TodoProvider>
  );
}
```

- [ ] **Step 3: Clean up main.tsx**

Modify `todo-frontend/src/main.tsx`:

```typescript
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

- [ ] **Step 4: Clean up unused files**

Remove `todo-frontend/src/App.css` if it exists:
```bash
rm -f todo-frontend/src/App.css
```

- [ ] **Step 5: Run build to verify**

Run: `cd todo-frontend && npm run build`
Expected: BUILD SUCCESS

- [ ] **Step 6: Start dev server and test**

Run: `cd todo-frontend && npm run dev &`
Then test with curl or browser:
```bash
curl -s http://localhost:5173 | head -20
```

- [ ] **Step 7: Commit**

```bash
git add todo-frontend/
git commit -m "feat: implement App component with full CRUD integration"
```

### Task 13: End-to-End Verification

- [ ] **Step 1: Start backend server**

```bash
cd todo-backend && ./mvnw spring-boot:run &
```

- [ ] **Step 2: Start frontend dev server**

```bash
cd todo-frontend && npm run dev &
```

- [ ] **Step 3: Verify CRUD operations with curl**

```bash
# Create a todo
curl -X POST http://localhost:8080/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Todo","description":"Test Description"}'

# Get all todos
curl http://localhost:8080/api/todos

# Toggle todo
curl -X PATCH http://localhost:8080/api/todos/1/toggle

# Update todo
curl -X PUT http://localhost:8080/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated Todo"}'

# Delete todo
curl -X DELETE http://localhost:8080/api/todos/1
```

- [ ] **Step 4: Verify API error handling**

```bash
# Test 404
curl http://localhost:8080/api/todos/999

# Test validation
curl -X POST http://localhost:8080/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":""}'
```

- [ ] **Step 5: Commit final verification**

```bash
git add todo-backend/ todo-frontend/
git commit -m "feat: complete Todo List MVP with full CRUD operations"
```

---

## Plan Summary

| Chunk | Tasks | Files | Status |
|-------|-------|-------|--------|
| 1 | Project Setup & Entity | 8 files | Pending |
| 2 | API Implementation | 9 files | Pending |
| 3 | Frontend Setup | 6 files | Pending |
| 4 | Frontend Components | 10 files | Pending |
| 5 | Styling & Integration | 4 files | Pending |

**Total Estimated Time:** 20-25 steps, ~2-3 hours for complete implementation

---

## Verification Commands

```bash
# Backend
cd todo-backend && ./mvnw clean test          # Run all tests
cd todo-backend && ./mvnw spring-boot:run     # Start server on :8080

# Frontend
cd todo-frontend && npm test -- --run          # Run all tests
cd todo-frontend && npm run build             # Production build
cd todo-frontend && npm run dev               # Dev server on :5173
```

---

**Plan saved to:** `docs/superpowers/plans/2026-04-09-todo-list-mvp-plan.md`
