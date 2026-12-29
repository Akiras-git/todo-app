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
    setTodos((current) => [...current, { id: createId(), text, dueDate, completed: false, memo: '' }]);
  };

  const updateTodo = (id: string, changes: Partial<Pick<Todo, 'completed' | 'dueDate' | 'memo'>>) => {
    setTodos((current) => current.map((todo) => (todo.id === id ? { ...todo, ...changes } : todo)));
  };

  const deleteTodo = (id: string) => {
    setTodos((current) => current.filter((todo) => todo.id !== id));
  };

  return { todos, addTodo, updateTodo, deleteTodo };
}
