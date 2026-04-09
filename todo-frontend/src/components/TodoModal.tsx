import { useState, useEffect } from 'react';
import type { Todo, CreateTodoInput } from '../types/todo';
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
