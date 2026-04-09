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
