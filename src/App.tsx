import { useRef } from 'react';
import Progress from './components/Progress';
import TodoForm from './components/TodoForm';
import TodoItem from './components/TodoItem';
import { useTodos } from './hooks/useTodos';

export default function App() {
  const { todos, addTodo, updateTodo, deleteTodo } = useTodos();
  const inputRef = useRef<HTMLInputElement>(null);
  const completedCount = todos.filter((todo) => todo.completed).length;

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">TODO</h1>

      <TodoForm inputRef={inputRef} onAdd={addTodo} />

      {todos.length === 0 ? (
        <p className="mt-10 text-center text-slate-500 dark:text-slate-400">タスクはまだありません</p>
      ) : (
        <>
          <Progress completed={completedCount} total={todos.length} />
          <ul className="space-y-2">
            {todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onChange={(changes) => updateTodo(todo.id, changes)}
                onDelete={() => {
                  deleteTodo(todo.id);
                  inputRef.current?.focus();
                }}
              />
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
