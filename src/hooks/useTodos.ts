import { useEffect, useState } from 'react';
import { createId, loadTodos, saveTodos } from '../lib/storage';
import type { Todo } from '../types';

/** タスクの状態と操作。変更のたびに保存する */
export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>(loadTodos);

  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  const addTodo = (text: string, dueDate: string) => {
    setTodos((current) => [...current, { id: createId(), text, dueDate, completed: false, memo: '', sectionId: '' }]);
  };

  const updateTodo = (id: string, changes: Partial<Pick<Todo, 'completed' | 'dueDate' | 'memo' | 'sectionId'>>) => {
    setTodos((current) => current.map((todo) => (todo.id === id ? { ...todo, ...changes } : todo)));
  };

  /** 削除するセクションのタスクを未分類に戻す */
  const clearSection = (sectionId: string) => {
    setTodos((current) => current.map((todo) => (todo.sectionId === sectionId ? { ...todo, sectionId: '' } : todo)));
  };

  /** 別のセクションに移し、移動先の末尾に並べる */
  const moveTodo = (id: string, sectionId: string) => {
    setTodos((current) => {
      const target = current.find((todo) => todo.id === id);
      if (!target || target.sectionId === sectionId) return current;
      return [...current.filter((todo) => todo.id !== id), { ...target, sectionId }];
    });
  };

  const deleteTodo = (id: string) => {
    setTodos((current) => current.filter((todo) => todo.id !== id));
  };

  return { todos, addTodo, updateTodo, clearSection, moveTodo, deleteTodo };
}
