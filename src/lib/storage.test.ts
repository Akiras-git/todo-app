import { describe, expect, it, vi } from 'vitest';
import {
  createId,
  createSectionId,
  loadSections,
  loadTodos,
  loadView,
  saveSections,
  saveTodos,
  saveView,
} from './storage';

const KEY = 'todo-app.todos';
const store = (value: unknown) => localStorage.setItem(KEY, JSON.stringify(value));

describe('createId', () => {
  it('呼ぶたびに異なるIDを返す', () => {
    expect(createId()).not.toBe(createId());
  });
});

describe('loadTodos', () => {
  it('何も保存されていなければ空の配列を返す', () => {
    expect(loadTodos()).toEqual([]);
  });

  it('保存されたタスクを読み込む', () => {
    store([{ text: '牛乳', completed: true, dueDate: '2027-01-15', memo: '2本\n低脂肪', sectionId: 's1' }]);
    expect(loadTodos()).toEqual([
      { id: expect.any(String), text: '牛乳', completed: true, dueDate: '2027-01-15', memo: '2本\n低脂肪', sectionId: 's1' },
    ]);
  });

  it('以前の形式のデータは、未完了・期日なし・メモなしになる', () => {
    store([{ text: '古いタスク' }]);
    expect(loadTodos()[0]).toMatchObject({ completed: false, dueDate: '', memo: '', sectionId: '' });
  });

  it.each([123, 'tomorrow', '2027/01/15', null])('不正な期日 %j は空にする', (dueDate) => {
    store([{ text: 'a', dueDate }]);
    expect(loadTodos()[0].dueDate).toBe('');
  });

  it('文字列でないメモは空にする', () => {
    store([{ text: 'a', memo: 123 }]);
    expect(loadTodos()[0].memo).toBe('');
  });

  it('text が文字列でない項目は除く', () => {
    store([null, { text: 1 }, { text: '残る' }]);
    expect(loadTodos().map((todo) => todo.text)).toEqual(['残る']);
  });

  it('配列でないデータは空の配列にする', () => {
    store({ text: 'a' });
    expect(loadTodos()).toEqual([]);
  });

  it('壊れたデータは警告を出して空の配列にする', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem(KEY, '{broken');
    expect(loadTodos()).toEqual([]);
    expect(warn).toHaveBeenCalled();
  });
});

describe('saveTodos', () => {
  it('ID を除いて保存する', () => {
    saveTodos([{ id: 'x', text: 'a', completed: false, dueDate: '', memo: 'm', sectionId: 's1' }]);
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual([
      { text: 'a', completed: false, dueDate: '', memo: 'm', sectionId: 's1' },
    ]);
  });

  it('保存に失敗しても例外を投げず、警告を出す', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(() => saveTodos([])).not.toThrow();
    expect(warn).toHaveBeenCalled();
  });
});

describe('セクションの保存', () => {
  it('保存したセクションを読み込める', () => {
    saveSections([{ id: 's1', name: '仕事' }]);
    expect(loadSections()).toEqual([{ id: 's1', name: '仕事' }]);
  });

  it('不正な項目は除く', () => {
    localStorage.setItem('todo-app.sections', JSON.stringify([null, { id: '', name: 'x' }, { id: 's2' }, { id: 's1', name: '仕事' }]));
    expect(loadSections()).toEqual([{ id: 's1', name: '仕事' }]);
  });

  it.each(['{broken', '{"a":1}'])('読めないデータ %s は空の配列にする', (raw) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem('todo-app.sections', raw);
    expect(loadSections()).toEqual([]);
  });

  it('呼ぶたびに異なるIDを作る', () => {
    expect(createSectionId()).not.toBe(createSectionId());
  });
});

describe('表示形式の保存', () => {
  it('初期値はリスト', () => {
    expect(loadView()).toBe('list');
  });

  it('保存したカンバンを読み込める', () => {
    saveView('board');
    expect(loadView()).toBe('board');
  });
});
