# WebMCP 学習用 Next.js Todoアプリ

## Context

WebMCP（Web Model Context Protocol）は Chrome 149+ で Origin Trial が開始された、Webページが AIエージェント向けに「ツール」を宣言できる新しいブラウザAPI。`document.modelContext.registerTool()` でツールを登録すると、エージェントが DOM をクリックして推測する代わりに、ページ側が公開した型付き API を直接呼び出せる。

このリポジトリ（現状空）に、Next.js 製の Todoアプリを構築し、**Imperative API + Declarative API の両方** を体感しながら以下を学ぶ：
- ツール定義（name / description / inputSchema / execute / annotations）の設計
- 登録ライフサイクルと AbortController によるクリーンアップ
- HTML フォーム属性ベースの Declarative API
- DevTools WebMCP パネルでのデバッグ
- Origin Trial トークンの組み込み方

## 一次リソース（信頼度順）

| 種別 | URL | 用途 |
|---|---|---|
| W3C ドラフト仕様 | https://webmachinelearning.github.io/webmcp/ | IDL 定義の正確な参照（`ModelContext`, `ModelContextTool` dictionary 等） |
| Explainer (GitHub) | https://github.com/webmachinelearning/webmcp | 設計意図、Declarative explainer、Service Workers の扱い |
| Chrome 公式ブログ | https://developer.chrome.com/blog/ai-webmcp-origin-trial | Origin Trial 概要・登録導線 |
| Chrome 公式ドキュメント | https://developer.chrome.com/docs/ai/webmcp | API 全体像、Imperative / Declarative の入口 |
| Imperative API 詳細 | https://developer.chrome.com/docs/ai/webmcp/imperative-api | `registerTool` / `getTools` / `executeTool` の具体コード |
| Declarative API 詳細 | https://developer.chrome.com/docs/ai/webmcp/declarative-api | `toolname` / `tooldescription` / `toolautosubmit` / `e.agentInvoked` |
| Best Practices | https://developer.chrome.com/docs/ai/webmcp/best-practices | 文字数制限・命名・スキーマ設計 |
| Secure Tools | https://developer.chrome.com/docs/ai/webmcp/secure-tools | `exposedTo` / `untrustedContentHint` / `readOnlyHint` |
| DevTools パネル | https://developer.chrome.com/docs/devtools/application/webmcp | デバッグ・手動実行手順 |
| Origin Trial 登録 | https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241 | トークン発行 |
| 公式サンプル集 | https://github.com/GoogleChromeLabs/webmcp-tools | Pizza Maker / React Travel / Le Petit Bistro 等の実装例 |
| Inspector 拡張 | https://github.com/beaufortfrancois/model-context-tool-inspector | gemini-3-flash-preview と接続して実エージェント検証 |

## 学習ステップ

1. **概念把握**（30分）: Chrome ブログ + Explainer の "Motivation" / "Goals" を読み、MCP（バックエンド版）と WebMCP の関係を整理する。
2. **仕様を眺める**（30分）: `webmachinelearning.github.io/webmcp` の IDL（`ModelContext`, `ModelContextTool` dictionary, `ToolAnnotations`, `ToolExecuteCallback`）を写経メモする。
3. **環境準備**（15分）:
   - Chrome 149+ をインストール
   - https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241 で `http://localhost:3000` 向けトークンを発行
   - DevTools の Application → WebMCP パネルが表示されることを確認（フラグ `chrome://flags/#enable-webmcp-testing` も Enabled にしておくと OT 不要の保険になる）
4. **公式サンプル写経**（1〜2時間）: `GoogleChromeLabs/webmcp-tools/demos/pizza-maker`（Imperative）と `demos/french-bistro`（Declarative）をクローンして動かし、DevTools の WebMCP パネルでツールを手動実行する。
5. **本サンプル実装**（後述）: Next.js で同じ題材を Todo に置き換えて再現。
6. **エージェント実行**: Model Context Tool Inspector 拡張をインストールして、Gemini 経由で自然文から本アプリのツールが呼び出されることを確認。

## サンプルアプリ実装方針

### 題材と狙い

シンプルな Todo アプリ。**同一画面に Imperative ツールと Declarative ツールを共存させ、DevTools パネルでの見え方の差を観察できる構成** にする。

### 技術スタック

- **Next.js 15 (App Router) + TypeScript** — `next dev --experimental-https` で HTTPS 起動（WebMCP は Secure Context 必須）
- **Tailwind CSS** — UI スタイル
- **Zustand** — Todoの状態管理（ツール実行で状態が変わったことを React 側でも即座に反映するため）
- **`'use client'` コンポーネント中心** — `document.modelContext` はブラウザ専用なので Server Components では使えない

### ディレクトリ構成（予定）

```
webmcp-playground/
├── app/
│   ├── layout.tsx              # OT meta タグを埋め込む
│   ├── page.tsx                # トップ：TodoApp を描画
│   └── globals.css
├── src/
│   ├── components/
│   │   ├── TodoApp.tsx         # 'use client'。一覧 + 入力 UI
│   │   ├── TodoImperativeTools.tsx  # useEffect で registerTool を行うクライアントコンポーネント
│   │   └── TodoDeclarativeForm.tsx  # toolname / tooldescription を持つ HTML form
│   ├── store/
│   │   └── todos.ts            # Zustand store: add/remove/toggle/clearCompleted
│   └── types/
│       └── webmcp.d.ts         # document.modelContext の最低限の型補完（公式@typesがまだ無いため）
├── public/
├── next.config.ts              # `experimental.https` 関連
├── package.json
└── README.md                   # セットアップ・OT トークン取得手順
```

### Origin Trial トークンの組み込み

`app/layout.tsx` の `<head>` に meta タグを差し込む。`.env.local` の `NEXT_PUBLIC_ORIGIN_TRIAL_TOKEN` を読む：

```tsx
// app/layout.tsx 抜粋
<head>
  {process.env.NEXT_PUBLIC_ORIGIN_TRIAL_TOKEN && (
    <meta httpEquiv="origin-trial" content={process.env.NEXT_PUBLIC_ORIGIN_TRIAL_TOKEN} />
  )}
</head>
```

ローカル開発では `chrome://flags/#enable-webmcp-testing` を併用しても良い（トークン未取得でも動作確認できる）。

### 登録するツール（Imperative）

`src/components/TodoImperativeTools.tsx` で `useEffect` 内に `registerTool` を呼び、`AbortController` でアンマウント時に `controller.abort()`。

| name | description | input | annotations |
|---|---|---|---|
| `add_todo` | Add a new item to the user's todo list | `{ text: string }` | `readOnlyHint:false` |
| `list_todos` | List todo items, optionally filtered by status | `{ filter?: 'all'\|'active'\|'completed' }` | `readOnlyHint:true` |
| `complete_todo` | Mark a todo item as completed by its id | `{ id: string }` | `readOnlyHint:false` |
| `delete_todo` | Delete a todo item by its id | `{ id: string }` | `readOnlyHint:false` |
| `clear_completed` | Remove all completed todos | `{}` | `readOnlyHint:false` |

`execute` は Zustand のアクションを呼んだ後、Best Practices に従い `<= 1.5K 文字`・人間に読める要約文字列を返す（`Added "Buy milk" (id: t_42). Total active: 3.`）。

### Declarative 例

`src/components/TodoDeclarativeForm.tsx` に通常の `<form>` を置き、属性で同じ "add todo" 機能を再公開する。Imperative の `add_todo` とは別名（例: `quick_add_todo`）にして DevTools パネルで両方を見比べる：

```html
<form toolname="quick_add_todo"
      tooldescription="Quickly add a todo via the visible input form."
      toolautosubmit
      onSubmit={...}>
  <input name="text" toolparamdescription="Text content of the todo item." />
  <button type="submit">Add</button>
</form>
```

`onSubmit` 内では `e.agentInvoked` を見て、エージェント由来のとき `e.respondWith(Promise.resolve("Added ..."))` で結果を返す（Best Practices: "Confirm completion"）。

### TypeScript 型補完

`document.modelContext` はまだ TS の標準型に無い想定。`src/types/webmcp.d.ts` に最小宣言を置く：

```ts
interface ToolAnnotations { readOnlyHint?: boolean; untrustedContentHint?: boolean }
interface ModelContextTool<I = unknown> {
  name: string; title?: string; description: string;
  inputSchema?: object;
  execute: (input: I) => Promise<unknown>;
  annotations?: ToolAnnotations;
}
interface RegisterToolOptions { signal?: AbortSignal; exposedTo?: string[] }
interface ModelContext extends EventTarget {
  registerTool<I>(t: ModelContextTool<I>, o?: RegisterToolOptions): Promise<void>;
  getTools(opts?: { fromOrigins?: string[] }): Promise<unknown[]>;
  executeTool(tool: unknown, input: string, opts?: { signal?: AbortSignal }): Promise<unknown>;
}
declare global { interface Document { modelContext: ModelContext } }
export {};
```

仕様（webmachinelearning.github.io/webmcp の IDL）と Chrome 実装（`getTools`/`executeTool` を含む）の差分を学ぶ材料にもなる。

## Verification（動作確認手順）

1. `pnpm install` 後、`.env.local` に `NEXT_PUBLIC_ORIGIN_TRIAL_TOKEN=...` を設定。
2. `pnpm dev` （内部で `next dev --experimental-https`）を起動し、Chrome 149+ で `https://localhost:3000` を開く。
3. **DevTools パネル検証**: Application → WebMCP パネルを開き、Available Tools に Imperative 5本 + Declarative 1本（計6本）が並ぶことを確認。
4. **手動実行**: パネルから `add_todo` を選び `{"text":"buy milk"}` で Run。UI に項目が増え、Invocation Log に Completed が記録されることを確認。
5. **AbortController 検証**: コンポーネントをアンマウント（別ページ遷移）し、再表示時にツールが正しく再登録されることを確認（Invocation Log に重複が出ないこと）。
6. **Declarative 検証**: Declarative form 経由で `quick_add_todo` を実行し、`e.agentInvoked` 分岐が機能していること（Invocation Log の output に "Added ..." 文字列が出る）を確認。
7. **エージェント越し検証（任意）**: Model Context Tool Inspector 拡張をインストールし、「『牛乳を買う』を Todo に追加して」のような自然文で Gemini が `add_todo` を呼ぶことを確認。

## 参考にする公式デモ

- `GoogleChromeLabs/webmcp-tools/demos/pizza-maker` — Imperative API + 状態反映の参考
- `GoogleChromeLabs/webmcp-tools/demos/french-bistro` — Declarative API（`toolautosubmit` の使い方）
- `GoogleChromeLabs/webmcp-tools/demos/react-flightsearch` — React での `useEffect` + `AbortController` パターン
