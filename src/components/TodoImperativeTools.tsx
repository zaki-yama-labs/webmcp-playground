"use client";

import { useEffect } from "react";
import { useTodoStore, type TodoFilter } from "@/store/todos";

// Register WebMCP tools against `document.modelContext`.
// Each tool wires directly into the Zustand store so the UI updates instantly
// after an agent (or the DevTools panel) invokes a tool.
export function TodoImperativeTools() {
  useEffect(() => {
    // Bail out cleanly on browsers without WebMCP so the app still renders.
    if (typeof document === "undefined" || !("modelContext" in document)) {
      console.warn(
        "[webmcp-playground] document.modelContext not available. " +
          "Use Chrome 149+ with the Origin Trial token or enable " +
          "chrome://flags/#enable-webmcp-testing.",
      );
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    const { getState } = useTodoStore;

    const summarize = (verb: string, extra: string) => {
      const total = getState().todos.length;
      const active = getState().todos.filter((t) => !t.completed).length;
      return `${verb} ${extra} Now ${active} active / ${total} total.`;
    };

    // add_todo -----------------------------------------------------------
    document.modelContext.registerTool<{ text: string }, string>(
      {
        name: "add_todo",
        description:
          "Add a new item to the user's todo list. Use the exact user-provided text.",
        inputSchema: {
          type: "object",
          properties: {
            text: {
              type: "string",
              description: "Text content of the new todo item.",
            },
          },
          required: ["text"],
        },
        annotations: { readOnlyHint: false, untrustedContentHint: false },
        execute: async ({ text }) => {
          const created = getState().addTodo(text);
          return summarize("Added", `"${created.text}" (id: ${created.id}).`);
        },
      },
      { signal },
    );

    // list_todos ---------------------------------------------------------
    document.modelContext.registerTool<
      { filter?: TodoFilter },
      string
    >(
      {
        name: "list_todos",
        description:
          "List todo items. Optionally filter by 'all', 'active', or 'completed'.",
        inputSchema: {
          type: "object",
          properties: {
            filter: {
              type: "string",
              enum: ["all", "active", "completed"],
              description: "Which subset of todos to return. Defaults to 'all'.",
            },
          },
        },
        annotations: { readOnlyHint: true, untrustedContentHint: true },
        execute: async ({ filter }) => {
          const items = getState().list(filter);
          if (items.length === 0) return "No todos match the filter.";
          const lines = items.map(
            (t) => `- [${t.completed ? "x" : " "}] ${t.id}: ${t.text}`,
          );
          return `${items.length} todo(s):\n${lines.join("\n")}`;
        },
      },
      { signal },
    );

    // complete_todo ------------------------------------------------------
    document.modelContext.registerTool<{ id: string }, string>(
      {
        name: "complete_todo",
        description:
          "Mark a todo item as completed by its id (e.g. 't_3'). Use list_todos first if the id is unknown.",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "The todo id, like 't_3'." },
          },
          required: ["id"],
        },
        annotations: { readOnlyHint: false },
        execute: async ({ id }) => {
          const updated = getState().completeTodo(id);
          if (!updated) return `No todo found for id "${id}".`;
          return summarize("Completed", `"${updated.text}" (id: ${updated.id}).`);
        },
      },
      { signal },
    );

    // delete_todo --------------------------------------------------------
    document.modelContext.registerTool<{ id: string }, string>(
      {
        name: "delete_todo",
        description: "Delete a todo item by its id.",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "The todo id, like 't_3'." },
          },
          required: ["id"],
        },
        annotations: { readOnlyHint: false },
        execute: async ({ id }) => {
          const removed = getState().deleteTodo(id);
          if (!removed) return `No todo found for id "${id}".`;
          return summarize("Deleted", `"${removed.text}" (id: ${removed.id}).`);
        },
      },
      { signal },
    );

    // clear_completed ----------------------------------------------------
    document.modelContext.registerTool<Record<string, never>, string>(
      {
        name: "clear_completed",
        description: "Remove all completed todos in one operation.",
        inputSchema: { type: "object", properties: {} },
        annotations: { readOnlyHint: false },
        execute: async () => {
          const removed = getState().clearCompleted();
          return summarize(
            `Cleared ${removed} completed todo(s).`,
            "",
          );
        },
      },
      { signal },
    );

    return () => controller.abort();
  }, []);

  return null;
}
