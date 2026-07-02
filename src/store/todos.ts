import { create } from "zustand";

export type TodoFilter = "all" | "active" | "completed";

export type Todo = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
};

type TodoState = {
  todos: Todo[];
  addTodo: (text: string) => Todo;
  completeTodo: (id: string) => Todo | undefined;
  deleteTodo: (id: string) => Todo | undefined;
  clearCompleted: () => number;
  list: (filter?: TodoFilter) => Todo[];
};

let nextId = 1;
const genId = () => `t_${nextId++}`;

export const useTodoStore = create<TodoState>((set, get) => ({
  todos: [],

  addTodo: (text) => {
    const trimmed = text.trim();
    if (!trimmed) {
      throw new Error("todo text is empty");
    }
    const todo: Todo = {
      id: genId(),
      text: trimmed,
      completed: false,
      createdAt: Date.now(),
    };
    set((s) => ({ todos: [...s.todos, todo] }));
    return todo;
  },

  completeTodo: (id) => {
    let updated: Todo | undefined;
    set((s) => ({
      todos: s.todos.map((t) => {
        if (t.id !== id) return t;
        updated = { ...t, completed: true };
        return updated;
      }),
    }));
    return updated;
  },

  deleteTodo: (id) => {
    const found = get().todos.find((t) => t.id === id);
    if (!found) return undefined;
    set((s) => ({ todos: s.todos.filter((t) => t.id !== id) }));
    return found;
  },

  clearCompleted: () => {
    const before = get().todos.length;
    set((s) => ({ todos: s.todos.filter((t) => !t.completed) }));
    return before - get().todos.length;
  },

  list: (filter = "all") => {
    const all = get().todos;
    if (filter === "active") return all.filter((t) => !t.completed);
    if (filter === "completed") return all.filter((t) => t.completed);
    return all;
  },
}));
