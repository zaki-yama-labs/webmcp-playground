"use client";

import { useState } from "react";
import { useTodoStore, type TodoFilter } from "@/store/todos";
import { TodoImperativeTools } from "./TodoImperativeTools";
import { TodoDeclarativeForm } from "./TodoDeclarativeForm";

const filters: { value: TodoFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
];

export function TodoApp() {
  const todos = useTodoStore((s) => s.todos);
  const addTodo = useTodoStore((s) => s.addTodo);
  const completeTodo = useTodoStore((s) => s.completeTodo);
  const deleteTodo = useTodoStore((s) => s.deleteTodo);
  const clearCompleted = useTodoStore((s) => s.clearCompleted);

  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<TodoFilter>("all");

  const visible = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim()) return;
    addTodo(input);
    setInput("");
  };

  const activeCount = todos.filter((t) => !t.completed).length;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">WebMCP Todo Playground</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Open <strong>DevTools → Application → WebMCP</strong> and try invoking the
          registered tools. Imperative tools live on the form below; the Declarative
          tool is the second form.
        </p>
      </header>

      <TodoImperativeTools />

      <section className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="mb-3 text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Imperative UI (React state → shared with{" "}
          <code className="rounded bg-zinc-100 px-1 py-0.5 text-xs dark:bg-zinc-800">
            document.modelContext.registerTool
          </code>
          )
        </h2>
        <form onSubmit={onSubmit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="What needs to be done?"
            className="flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900"
          />
          <button
            type="submit"
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Add
          </button>
        </form>
      </section>

      <TodoDeclarativeForm />

      <section className="flex flex-col gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2 dark:border-zinc-800">
          <span className="text-sm text-zinc-600 dark:text-zinc-400">
            {activeCount} active / {todos.length} total
          </span>
          <div className="flex gap-1">
            {filters.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`rounded-md px-2 py-1 text-xs ${
                  filter === f.value
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                }`}
              >
                {f.label}
              </button>
            ))}
            <button
              onClick={() => clearCompleted()}
              className="rounded-md px-2 py-1 text-xs text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              Clear completed
            </button>
          </div>
        </div>
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {visible.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-zinc-500">
              No todos yet. Try{" "}
              <code className="rounded bg-zinc-100 px-1 py-0.5 text-xs dark:bg-zinc-800">
                add_todo
              </code>{" "}
              from the DevTools WebMCP panel.
            </li>
          )}
          {visible.map((t) => (
            <li key={t.id} className="flex items-center gap-3 px-4 py-3">
              <input
                type="checkbox"
                checked={t.completed}
                onChange={() => completeTodo(t.id)}
                className="h-4 w-4"
              />
              <span
                className={`flex-1 text-sm ${
                  t.completed
                    ? "text-zinc-400 line-through dark:text-zinc-600"
                    : "text-zinc-900 dark:text-zinc-100"
                }`}
              >
                {t.text}
              </span>
              <span className="font-mono text-xs text-zinc-400">{t.id}</span>
              <button
                onClick={() => deleteTodo(t.id)}
                className="text-xs text-zinc-500 hover:text-red-600"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
