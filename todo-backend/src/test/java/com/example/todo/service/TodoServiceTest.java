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
