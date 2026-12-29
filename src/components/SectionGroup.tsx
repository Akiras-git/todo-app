import { useState, type DragEvent, type ReactNode } from 'react';
import type { Section } from '../types';

interface Props {
  section: Section;
  count: number;
  onDelete?: () => void;
  /** タスクをドラッグ中かどうか */
  isDragging: boolean;
  onDrop: () => void;
  children: ReactNode;
}

export default function SectionGroup({ section, count, onDelete, isDragging, onDrop, children }: Props) {
  const [isOver, setOver] = useState(false);

  // タスク以外（ファイルや選択した文字）のドラッグは受け付けない
  const handleDragOver = (event: DragEvent) => {
    if (!isDragging) return;
    event.preventDefault();
    setOver(true);
  };

  return (
    <section
      aria-label={section.name}
      onDragOver={handleDragOver}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
      }}
      onDrop={(event) => {
        setOver(false);
        if (!isDragging) return;
        event.preventDefault();
        onDrop();
      }}
      className={`rounded-2xl bg-slate-500/5 p-3 dark:bg-white/5 ${isOver && isDragging ? 'ring-2 ring-indigo-400' : ''}`}
    >
      <div className="mb-2 flex items-center gap-2">
        <h2 className="min-w-0 font-semibold wrap-anywhere">{section.name}</h2>
        <span className="text-sm text-slate-500 dark:text-slate-400">{count}</span>
        {onDelete && (
          <button
            type="button"
            className="ml-auto shrink-0 cursor-pointer rounded-md px-2 py-1 text-xs text-slate-500 transition hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950"
            onClick={onDelete}
            aria-label={`セクション「${section.name}」を削除`}
          >
            削除
          </button>
        )}
      </div>
      <ul className="min-h-10 space-y-2">{children}</ul>
    </section>
  );
}
