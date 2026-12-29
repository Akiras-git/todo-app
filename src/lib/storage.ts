import type { Section, Todo, View } from '../types';

// 以前の版と同じキーを使い、保存済みのタスクを引き継ぐ
const TODOS_KEY = 'todo-app.todos';
const SECTIONS_KEY = 'todo-app.sections';
const VIEW_KEY = 'todo-app.view';

let lastId = 0;

/** 画面内でタスクを区別するためのID（保存はしない） */
export function createId(): string {
  lastId += 1;
  return `todo-${lastId}`;
}

/** セクションのID。タスクから参照するので、再読み込みしても重ならない値にする */
export function createSectionId(): string {
  return `section-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadArray(key: string): any[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.warn('保存データを読み込めませんでした', error);
    return [];
  }
}

function save(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    // 容量超過などで保存できなくても、画面の操作は続けられるようにする
    console.warn('保存できませんでした', error);
  }
}

export function loadTodos(): Todo[] {
  return loadArray(TODOS_KEY)
    .filter((item) => typeof item?.text === 'string')
    .map((item) => ({
      id: createId(),
      text: item.text,
      completed: item.completed === true,
      dueDate: /^\d{4}-\d{2}-\d{2}$/.test(item.dueDate) ? item.dueDate : '',
      memo: typeof item.memo === 'string' ? item.memo : '',
      sectionId: typeof item.sectionId === 'string' ? item.sectionId : '',
    }));
}

export function saveTodos(todos: Todo[]): void {
  const data = todos.map(({ id: _id, ...rest }) => rest);
  save(TODOS_KEY, JSON.stringify(data));
}

export function loadSections(): Section[] {
  return loadArray(SECTIONS_KEY)
    .filter((item) => typeof item?.id === 'string' && item.id !== '' && typeof item.name === 'string')
    .map((item) => ({ id: item.id, name: item.name }));
}

export function saveSections(sections: Section[]): void {
  save(SECTIONS_KEY, JSON.stringify(sections));
}

export function loadView(): View {
  return localStorage.getItem(VIEW_KEY) === 'board' ? 'board' : 'list';
}

export function saveView(view: View): void {
  save(VIEW_KEY, view);
}
