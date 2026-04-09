import { useTodo } from '../context/TodoContext';
import { TodoItem } from './TodoItem';
import type { Todo } from '../types/todo';
import styles from './TodoList.module.css';

interface TodoListProps {
  onEdit: (todo: Todo) => void;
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
