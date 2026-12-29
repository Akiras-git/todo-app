import { useState } from 'react';
import type { Todo } from '../types';

interface Props {
  todo: Todo;
  onChange: (changes: Partial<Pick<Todo, 'completed' | 'dueDate' | 'memo'>>) => void;
  onDelete: () => void;
  /** 指定すると、ドラッグ用のつまみを表示する */
  drag?: { onStart: () => void; onEnd: () => void };
}

export default function TodoItem({ todo, onChange, onDelete, drag }: Props) {
  const [isMemoOpen, setMemoOpen] = useState(false);
  const hasMemo = todo.memo !== '';

  return (
    <li className="flex flex-wrap items-center gap-2 rounded-xl bg-white px-4 py-3 shadow-sm transition hover:shadow-md dark:bg-slate-800">
      {drag && (
        // 入力欄の文字選択を妨げないよう、つまみだけをドラッグできるようにする
        <span
          draggable
          onDragStart={(event) => {
            event.dataTransfer.setData('text/plain', todo.text); // Firefox はデータがないとドラッグできない
            const item = event.currentTarget.closest('li');
            if (item) event.dataTransfer.setDragImage(item, 0, 0);
            drag.onStart();
          }}
          onDragEnd={drag.onEnd}
          className="cursor-grab px-1 text-slate-400 select-none active:cursor-grabbing"
          aria-label={`「${todo.text}」をドラッグして移動`}
          title="ドラッグして移動"
        >
          ⠿
        </span>
      )}

      <label className="flex min-w-0 flex-[1_1_160px] cursor-pointer items-center gap-3 wrap-anywhere">
        <input
          type="checkbox"
          className="size-5 shrink-0 accent-indigo-600"
          checked={todo.completed}
          onChange={(event) => onChange({ completed: event.target.checked })}
        />
        <span className={`min-w-0 ${todo.completed ? 'text-slate-400 line-through' : ''}`}>{todo.text}</span>
      </label>

      <input
        type="date"
        className="rounded-md border border-slate-200 bg-transparent px-2 py-1 text-sm dark:border-slate-600"
        value={todo.dueDate}
        onChange={(event) => onChange({ dueDate: event.target.value })}
        aria-label={`「${todo.text}」の期日`}
      />

      <div className="ml-auto flex shrink-0">
        <button
          type="button"
          className={`cursor-pointer rounded-md px-3 py-1 text-sm transition hover:bg-indigo-50 dark:hover:bg-indigo-950 ${
            hasMemo ? 'font-bold text-indigo-600 dark:text-indigo-300' : 'text-slate-500 dark:text-slate-400'
          }`}
          onClick={() => setMemoOpen((open) => !open)}
          aria-label={`「${todo.text}」のメモ${hasMemo ? '（入力あり）' : ''}`}
          aria-expanded={isMemoOpen}
        >
          {hasMemo ? 'メモ ●' : 'メモ'}
        </button>

        <button
          type="button"
          className="cursor-pointer rounded-md px-3 py-1 text-sm text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
          onClick={onDelete}
          aria-label={`「${todo.text}」を削除`}
        >
          削除
        </button>
      </div>

      {isMemoOpen && (
        <textarea
          className="field-sizing-content min-h-20 basis-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-600"
          value={todo.memo}
          onChange={(event) => onChange({ memo: event.target.value })}
          placeholder="メモを入力"
          aria-label={`「${todo.text}」のメモ内容`}
          autoFocus
        />
      )}
    </li>
  );
}
