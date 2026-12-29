import { useRef } from 'react';
import Progress from './components/Progress';
import SectionForm from './components/SectionForm';
import TodoForm from './components/TodoForm';
import TodoItem from './components/TodoItem';
import TodoList from './components/TodoList';
import ViewSwitch from './components/ViewSwitch';
import { useSections } from './hooks/useSections';
import { useTodos } from './hooks/useTodos';
import { useView } from './hooks/useView';

export default function App() {
  const { todos, addTodo, updateTodo, clearSection, moveTodo, deleteTodo } = useTodos();
  const { sections, addSection, deleteSection } = useSections();
  const [view, setView] = useView();
  const inputRef = useRef<HTMLInputElement>(null);
  const completedCount = todos.filter((todo) => todo.completed).length;

  return (
    <main className={`mx-auto px-4 py-10 ${view === 'board' ? 'max-w-6xl' : 'max-w-xl'}`}>
      <h1 className="mb-6 text-3xl font-bold tracking-tight">TODO</h1>

      <TodoForm inputRef={inputRef} onAdd={addTodo} />

      {todos.length > 0 && <Progress completed={completedCount} total={todos.length} />}

      <div className="my-4 flex flex-wrap items-center justify-between gap-2">
        <ViewSwitch view={view} onChange={setView} />
        <SectionForm onAdd={addSection} />
      </div>

      <TodoList
        view={view}
        todos={todos}
        sections={sections}
        onMove={moveTodo}
        onDeleteSection={(id) => {
          clearSection(id);
          deleteSection(id);
        }}
        renderItem={(todo, drag) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            drag={drag}
            onChange={(changes) => updateTodo(todo.id, changes)}
            onDelete={() => {
              deleteTodo(todo.id);
              inputRef.current?.focus();
            }}
          />
        )}
      />
    </main>
  );
}
