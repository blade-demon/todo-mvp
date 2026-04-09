import { useState, useEffect } from 'react';
import { TodoProvider, useTodo } from './context/TodoContext';
import { Header } from './components/Header';
import { TodoList } from './components/TodoList';
import { TodoModal } from './components/TodoModal';
import { Toast } from './components/Toast';
import type { Todo, CreateTodoInput } from './types/todo';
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
