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
