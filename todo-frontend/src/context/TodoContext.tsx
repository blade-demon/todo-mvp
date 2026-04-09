import { createContext, useContext, useReducer, useCallback, type ReactNode } from 'react';
import type { Todo, CreateTodoInput, UpdateTodoInput } from '../types/todo';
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
