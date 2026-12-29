import type { Todo } from '../types';

interface Props {
  todo: Todo;
  onChange: (changes: Partial<Pick<Todo, 'completed' | 'dueDate'>>) => void;
  onDelete: () => void;
}

export default function TodoItem({ todo, onChange, onDelete }: Props) {
  return (
    <li className="flex flex-wrap items-center gap-2 rounded-xl bg-white px-4 py-3 shadow-sm transition hover:shadow-md dark:bg-slate-800">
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

      <button
        type="button"
        className="ml-auto cursor-pointer rounded-md px-3 py-1 text-sm text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
        onClick={onDelete}
        aria-label={`「${todo.text}」を削除`}
      >
        削除
      </button>
    </li>
  );
}
