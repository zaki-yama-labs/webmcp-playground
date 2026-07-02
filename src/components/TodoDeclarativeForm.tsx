"use client";

import { useRef, useState } from "react";
import { useTodoStore } from "@/store/todos";

// A single HTML <form> that is registered as a WebMCP tool via the
// `toolname` / `tooldescription` attributes. When an agent submits it,
// `event.agentInvoked` is true and we resolve `event.respondWith(...)`
// with a summary string. Regular user submits fall through to the
// same handler with `agentInvoked === undefined`.
export function TodoDeclarativeForm() {
  const addTodo = useTodoStore((s) => s.addTodo);
  const formRef = useRef<HTMLFormElement | null>(null);
  const [lastAgentInvocation, setLastAgentInvocation] = useState<string | null>(
    null,
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = String(data.get("text") ?? "").trim();

    const respond = (message: string) => {
      // Native SubmitEvent from an agent tool call carries `agentInvoked`
      // and `respondWith`; user submits do not.
      const native = event.nativeEvent as SubmitEvent;
      if (native.agentInvoked) {
        setLastAgentInvocation(message);
        native.respondWith?.(Promise.resolve(message));
      }
    };

    if (!text) {
      respond("Cannot add an empty todo. Ask the user for the text first.");
      return;
    }

    const created = addTodo(text);
    form.reset();
    respond(`Added "${created.text}" via declarative form (id: ${created.id}).`);
  };

  return (
    <section className="rounded-xl border border-emerald-300 bg-emerald-50/50 p-4 dark:border-emerald-800 dark:bg-emerald-950/20">
      <h2 className="mb-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
        Declarative form (HTML{" "}
        <code className="rounded bg-emerald-100 px-1 py-0.5 text-xs dark:bg-emerald-900/50">
          toolname
        </code>{" "}
        /{" "}
        <code className="rounded bg-emerald-100 px-1 py-0.5 text-xs dark:bg-emerald-900/50">
          tooldescription
        </code>
        )
      </h2>
      <form
        ref={formRef}
        toolname="quick_add_todo"
        tooldescription="Quickly add a todo item by submitting the visible input form."
        toolautosubmit=""
        onSubmit={handleSubmit}
        className="flex gap-2"
      >
        <input
          type="text"
          name="text"
          toolparamdescription="Text content of the new todo item."
          placeholder="Add via declarative form"
          className="flex-1 rounded-md border border-emerald-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-emerald-800 dark:bg-zinc-900"
        />
        <button
          type="submit"
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
        >
          Add
        </button>
      </form>
      {lastAgentInvocation && (
        <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-300">
          Last agent response: <span className="font-mono">{lastAgentInvocation}</span>
        </p>
      )}
    </section>
  );
}
