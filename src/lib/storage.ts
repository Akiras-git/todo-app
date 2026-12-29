import type { Todo } from '../types';

// 以前の版と同じキー・形式を使い、保存済みのタスクを引き継ぐ
const STORAGE_KEY = 'todo-app.todos';

let lastId = 0;

/** 画面内でタスクを区別するためのID（保存はしない） */
export function createId(): string {
  lastId += 1;
  return `todo-${lastId}`;
}

export function loadTodos(): Todo[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(data)) return [];
    return data
      .filter((item) => typeof item?.text === 'string')
      .map((item) => ({
        id: createId(),
        text: item.text,
        completed: item.completed === true,
        dueDate: /^\d{4}-\d{2}-\d{2}$/.test(item.dueDate) ? item.dueDate : '',
        memo: typeof item.memo === 'string' ? item.memo : '',
      }));
  } catch (error) {
    console.warn('タスクを読み込めませんでした', error);
    return [];
  }
}

export function saveTodos(todos: Todo[]): void {
  try {
    const data = todos.map(({ text, completed, dueDate, memo }) => ({ text, completed, dueDate, memo }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    // 容量超過などで保存できなくても、画面の操作は続けられるようにする
    console.warn('タスクを保存できませんでした', error);
  }
}
