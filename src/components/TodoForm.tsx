import { useState, type FormEvent, type RefObject } from 'react';

interface Props {
  inputRef: RefObject<HTMLInputElement | null>;
  onAdd: (text: string, dueDate: string) => void;
}

const fieldClass =
  'min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none ' +
  'focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-600 dark:bg-slate-800';

export default function TodoForm({ inputRef, onAdd }: Props) {
  const [text, setText] = useState('');
  const [dueDate, setDueDate] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (trimmed === '') return; // 空白だけの入力は無視

    onAdd(trimmed, dueDate);
    setText('');
    setDueDate('');
    inputRef.current?.focus();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-wrap gap-2 rounded-2xl bg-white/70 p-3 shadow-sm dark:bg-slate-900/70"
    >
      <input
        ref={inputRef}
        id="todo-input"
        className={`${fieldClass} flex-[1_1_180px]`}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="やることを入力"
        aria-label="やること"
        autoComplete="off"
      />
      <input
        id="todo-due"
        type="date"
        className={fieldClass}
        value={dueDate}
        onChange={(event) => setDueDate(event.target.value)}
        aria-label="期日（任意）"
        title="期日（任意）"
      />
      <button
        type="submit"
        className="cursor-pointer rounded-lg bg-indigo-600 px-5 py-2 font-medium text-white transition hover:bg-indigo-500"
      >
        追加
      </button>
    </form>
  );
}
