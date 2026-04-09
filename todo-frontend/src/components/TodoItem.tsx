import type { Todo } from '../types/todo';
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
