# WebMCP Todo Playground

A minimal Next.js 15 app for learning [WebMCP](https://developer.chrome.com/docs/ai/webmcp) — the browser API that lets a webpage register "tools" that AI agents can call directly on `document.modelContext`.

The same Todo app registers tools through **both** WebMCP APIs so you can compare them:

- **Imperative API** — 5 tools registered from React via `document.modelContext.registerTool(...)` in `src/components/TodoImperativeTools.tsx`
  - `add_todo`, `list_todos`, `complete_todo`, `delete_todo`, `clear_completed`
- **Declarative API** — an HTML `<form>` annotated with `toolname` / `tooldescription` in `src/components/TodoDeclarativeForm.tsx`
  - `quick_add_todo`

## Prerequisites

- **Chrome 149+**
- One of:
  - An **Origin Trial token** for your origin (recommended for OT learning). Register at <https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241> and copy the token into `.env.local` (see `.env.local.example`).
  - Or just enable `chrome://flags/#enable-webmcp-testing` for token-free local dev.

## Setup

```bash
pnpm install
cp .env.local.example .env.local  # then paste your OT token
pnpm dev                          # HTTPS via next dev --experimental-https
```

Open <https://localhost:3000/>. The first HTTPS launch generates a self-signed cert; accept the browser warning.

If you skipped the OT token, use `pnpm dev:http` instead — the `chrome://flags` path accepts `http://localhost`.

## Verifying WebMCP is active

1. Open **DevTools → Application → WebMCP**.
2. You should see 6 tools in "Available Tools":
   - `add_todo`, `list_todos`, `complete_todo`, `delete_todo`, `clear_completed`, `quick_add_todo`.
3. Click any tool → fill parameters → **Run tool**. The UI updates in real time.

## Reference

- W3C draft: <https://webmachinelearning.github.io/webmcp/>
- Chrome docs: <https://developer.chrome.com/docs/ai/webmcp>
- DevTools panel: <https://developer.chrome.com/docs/devtools/application/webmcp>
- Best practices: <https://developer.chrome.com/docs/ai/webmcp/best-practices>
- Official samples: <https://github.com/GoogleChromeLabs/webmcp-tools>
- Full plan for this repo: [`plans/webmcp.md`](./plans/webmcp.md)

## File map

```
src/
├── app/
│   ├── layout.tsx                 # injects <meta http-equiv="origin-trial">
│   └── page.tsx                   # renders <TodoApp />
├── components/
│   ├── TodoApp.tsx                # UI + filters
│   ├── TodoImperativeTools.tsx    # useEffect → registerTool × 5, AbortController cleanup
│   └── TodoDeclarativeForm.tsx    # <form toolname="quick_add_todo"> with respondWith()
├── store/todos.ts                 # Zustand store shared between UI and tools
└── types/webmcp.d.ts              # ambient TS types for document.modelContext
```
