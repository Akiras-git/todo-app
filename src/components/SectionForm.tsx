import { useState, type FormEvent } from 'react';

export default function SectionForm({ onAdd }: { onAdd: (name: string) => void }) {
  const [name, setName] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed === '') return;

    onAdd(trimmed);
    setName('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        className="w-40 min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-1 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-600 dark:bg-slate-800"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="新しいセクション"
        aria-label="セクション名"
        autoComplete="off"
      />
      <button
        type="submit"
        className="cursor-pointer rounded-lg border border-indigo-300 px-3 py-1 text-sm text-indigo-700 transition hover:bg-indigo-50 dark:border-indigo-700 dark:text-indigo-300 dark:hover:bg-indigo-950"
      >
        セクション追加
      </button>
    </form>
  );
}
