// Minimal ambient types for the WebMCP API surface exposed on `document.modelContext`.
// Based on:
//   - W3C WebMCP draft: https://webmachinelearning.github.io/webmcp/
//   - Chrome docs:     https://developer.chrome.com/docs/ai/webmcp/imperative-api
//                      https://developer.chrome.com/docs/ai/webmcp/declarative-api
// Standard @types are not yet published, so we declare only what this playground uses.

export {};

declare global {
  interface ToolAnnotations {
    readOnlyHint?: boolean;
    untrustedContentHint?: boolean;
  }

  interface ModelContextTool<Input = unknown, Output = unknown> {
    name: string;
    title?: string;
    description: string;
    inputSchema?: object;
    execute: (input: Input) => Promise<Output> | Output;
    annotations?: ToolAnnotations;
  }

  interface RegisterToolOptions {
    signal?: AbortSignal;
    exposedTo?: string[];
  }

  interface RegisteredTool {
    name: string;
    description: string;
    inputSchema: string;
    annotations?: ToolAnnotations;
    origin: string;
  }

  interface ModelContext extends EventTarget {
    registerTool<Input = unknown, Output = unknown>(
      tool: ModelContextTool<Input, Output>,
      options?: RegisterToolOptions,
    ): Promise<void>;
    getTools(options?: { fromOrigins?: string[] }): Promise<RegisteredTool[]>;
    executeTool(
      tool: RegisteredTool,
      input: string,
      options?: { signal?: AbortSignal },
    ): Promise<unknown>;
    ontoolchange: ((this: ModelContext, ev: Event) => unknown) | null;
  }

  interface Document {
    readonly modelContext: ModelContext;
  }

  // Declarative API: form submit event carries `agentInvoked` and `respondWith`
  // when the submission originates from an agent tool call.
  interface SubmitEvent {
    agentInvoked?: boolean;
    respondWith?(result: Promise<unknown> | unknown): void;
  }

  // Declarative API: custom events dispatched on `window`.
  interface WindowEventMap {
    toolactivated: CustomEvent<{ toolName: string }>;
    toolcancel: CustomEvent<{ toolName: string }>;
  }

}

// JSX attribute augmentation for React (both `form` and `input`/`select`).
// The generic parameter names must match React's, but they are unused here.
declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface FormHTMLAttributes<T> {
    toolname?: string;
    tooldescription?: string;
    toolautosubmit?: "" | "true";
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface InputHTMLAttributes<T> {
    toolparamdescription?: string;
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface SelectHTMLAttributes<T> {
    toolparamdescription?: string;
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface TextareaHTMLAttributes<T> {
    toolparamdescription?: string;
  }
}
