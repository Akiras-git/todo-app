import type { View } from '../types';

const options: { value: View; label: string }[] = [
  { value: 'list', label: 'リスト' },
  { value: 'board', label: 'カンバン' },
];

export default function ViewSwitch({ view, onChange }: { view: View; onChange: (view: View) => void }) {
  return (
    <div role="group" aria-label="表示形式" className="flex rounded-lg bg-slate-500/10 p-1 text-sm">
      {options.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={view === value}
          onClick={() => onChange(value)}
          className="cursor-pointer rounded-md px-3 py-1 aria-pressed:bg-white aria-pressed:font-medium aria-pressed:shadow-sm dark:aria-pressed:bg-slate-700"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
