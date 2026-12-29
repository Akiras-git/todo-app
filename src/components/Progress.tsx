interface Props {
  completed: number;
  total: number;
}

export default function Progress({ completed, total }: Props) {
  return (
    <div className="my-5">
      <p className="mb-1 text-sm text-slate-600 dark:text-slate-300">
        {total}件中 {completed}件完了
      </p>
      <progress
        className="h-2 w-full overflow-hidden rounded-full [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:bg-indigo-500 dark:[&::-webkit-progress-bar]:bg-slate-700"
        value={completed}
        max={total}
        aria-label="完了の割合"
      />
    </div>
  );
}
