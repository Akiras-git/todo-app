import { useState, type ReactNode } from 'react';
import { UNSORTED } from '../hooks/useSections';
import type { Section, Todo, View } from '../types';
import SectionGroup from './SectionGroup';

interface Props {
  view: View;
  todos: Todo[];
  sections: Section[];
  renderItem: (todo: Todo, drag?: { onStart: () => void; onEnd: () => void }) => ReactNode;
  onMove: (todoId: string, sectionId: string) => void;
  onDeleteSection: (sectionId: string) => void;
}

/** タスクの一覧。セクションごとに分け、ドラッグで移動できる */
export default function TodoList({ view, todos, sections, renderItem, onMove, onDeleteSection }: Props) {
  const [draggedId, setDraggedId] = useState<string | null>(null);

  if (view === 'list' && sections.length === 0) {
    // 移動先がないので、つまみは出さない
    return todos.length > 0 ? (
      <ul className="space-y-2">{todos.map((todo) => renderItem(todo))}</ul>
    ) : (
      <p className="mt-10 text-center text-slate-500 dark:text-slate-400">タスクはまだありません</p>
    );
  }

  // 存在しないセクションを指すタスクは未分類として扱う
  const sectionIdOf = (todo: Todo) =>
    sections.some((section) => section.id === todo.sectionId) ? todo.sectionId : UNSORTED.id;

  const groups = [UNSORTED, ...sections].map((section) => {
    const items = todos.filter((todo) => sectionIdOf(todo) === section.id);
    return (
      <SectionGroup
        key={section.id}
        section={section}
        count={items.length}
        onDelete={section.id === UNSORTED.id ? undefined : () => onDeleteSection(section.id)}
        isDragging={draggedId !== null}
        onDrop={() => {
          if (draggedId) onMove(draggedId, section.id);
          // 移動で要素が作り直されると dragend が届かないため、ここでも解除する
          setDraggedId(null);
        }}
      >
        {items.map((todo) =>
          renderItem(todo, { onStart: () => setDraggedId(todo.id), onEnd: () => setDraggedId(null) }),
        )}
      </SectionGroup>
    );
  });

  return view === 'board' ? (
    <div
      data-testid="board"
      className="grid auto-cols-[minmax(17rem,1fr)] grid-flow-col items-start gap-4 overflow-x-auto pb-2"
    >
      {groups}
    </div>
  ) : (
    <div className="space-y-4">{groups}</div>
  );
}
