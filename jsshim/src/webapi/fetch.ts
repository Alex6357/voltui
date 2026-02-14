/**
 * Fetch API
 *
 * Modern fetch implementation aligned with lib.dom.d.ts
 */

import { EventTarget } from "../dom/event-target.js";

/** Body initialization types */
type BodyInit =
  | Blob
  | BufferSource
  | FormData
  | URLSearchParams
  | ReadableStream<Uint8Array>
  | string;
type BufferSource = ArrayBufferView | ArrayBuffer;

/**
 * Headers implementation aligned with lib.dom.d.ts
 */
export class Headers {
  #headers = new Map<string, string>();

  constructor(init?: HeadersInit | Record<string, string> | [string, string][] | null) {
    if (!init) return;

    if (init instanceof Headers) {
      this.#headers = new Map((init as unknown as { headers: Map<string, string> }).headers);
    } else if (Array.isArray(init)) {
      for (const [name, value] of init) {
        this.append(name, value);
      }
    } else if (typeof init === "object") {
      for (const [name, value] of Object.entries(init as Record<string, string>)) {
        this.set(name, value);
      }
    }
  }

  append(name: string, value: string): void {
    const key = name.toLowerCase();
    const existing = this.#headers.get(key);
    this.#headers.set(key, existing ? `${existing}, ${value}` : value);
  }

  delete(name: string): void {
    this.#headers.delete(name.toLowerCase());
  }

  get(name: string): string | null {
    return this.#headers.get(name.toLowerCase()) ?? null;
  }

  has(name: string): boolean {
    return this.#headers.has(name.toLowerCase());
  }

  set(name: string, value: string): void {
    this.#headers.set(name.toLowerCase(), value);
  }

  *[Symbol.iterator](): IterableIterator<[string, string]> {
    for (const [key, value] of this.#headers) {
      yield [key, value];
    }
  }

  entries(): IterableIterator<[string, string]> {
    return this[Symbol.iterator]();
  }

  keys(): IterableIterator<string> {
    return this.#headers.keys();
  }

  values(): IterableIterator<string> {
    return this.#headers.values();
  }

  forEach(callback: (value: string, key: string, headers: Headers) => void): void {
    for (const [key, value] of this.#headers) {
      callback(value, key, this);
    }
  }
}

/** Request method type */
type RequestMethod =
  | "GET"
  | "HEAD"
  | "POST"
  | "PUT"
  | "DELETE"
  | "CONNECT"
  | "OPTIONS"
  | "TRACE"
  | "PATCH";

/** Request mode type */
type RequestMode = "navigate" | "same-origin" | "no-cors" | "cors";

/** Request credentials type */
type RequestCredentials = "omit" | "same-origin" | "include";

/** Request cache type */
type RequestCache =
  | "default"
  | "no-store"
  | "reload"
  | "no-cache"
  | "force-cache"
  | "only-if-cached";

/** Request redirect type */
type RequestRedirect = "follow" | "error" | "manual";

/** Referrer policy type */
type ReferrerPolicy =
  | ""
  | "no-referrer"
  | "no-referrer-when-downgrade"
  | "origin"
  | "origin-when-cross-origin"
  | "unsafe-url";

/**
 * RequestInit interface aligned with lib.dom.d.ts
 */
export interface RequestInit {
  method?: string;
  headers?: HeadersInit | Record<string, string> | [string, string][];
  body?: BodyInit | null;
  mode?: RequestMode;
  credentials?: RequestCredentials;
  cache?: RequestCache;
  redirect?: RequestRedirect;
  referrer?: string;
  referrerPolicy?: ReferrerPolicy;
  integrity?: string;
  keepalive?: boolean;
  signal?: AbortSignal | null;
}

/**
 * Request implementation aligned with lib.dom.d.ts
 */
export class Request {
  readonly method: RequestMethod;
  readonly url: string;
  readonly headers: Headers;
  readonly body: BodyInit | null;
  readonly mode: RequestMode;
  readonly credentials: RequestCredentials;
  readonly cache: RequestCache;
  readonly redirect: RequestRedirect;
  readonly referrer: string;
  readonly referrerPolicy: ReferrerPolicy;
  readonly integrity: string;
  readonly keepalive: boolean;
  readonly signal: AbortSignal;

  constructor(input: string | URL | Request, init?: RequestInit) {
    if (input instanceof Request) {
      this.url = input.url;
      this.method = (init?.method ?? input.method) as RequestMethod;
      this.headers = new Headers(init?.headers ?? input.headers);
      this.body = init?.body ?? input.body;
      this.mode = (init?.mode ?? input.mode) as RequestMode;
      this.credentials = (init?.credentials ?? input.credentials) as RequestCredentials;
      this.cache = (init?.cache ?? input.cache) as RequestCache;
      this.redirect = (init?.redirect ?? input.redirect) as RequestRedirect;
      this.referrer = init?.referrer ?? input.referrer;
      this.referrerPolicy = (init?.referrerPolicy ?? input.referrerPolicy) as ReferrerPolicy;
      this.integrity = init?.integrity ?? input.integrity;
      this.keepalive = init?.keepalive ?? input.keepalive;
      this.signal = init?.signal ?? input.signal ?? new AbortSignal();
    } else {
      this.url = String(input);
      this.method = (init?.method ?? "GET").toUpperCase() as RequestMethod;
      this.headers = new Headers(init?.headers);
      this.body = init?.body ?? null;
      this.mode = (init?.mode ?? "cors") as RequestMode;
      this.credentials = (init?.credentials ?? "same-origin") as RequestCredentials;
      this.cache = (init?.cache ?? "default") as RequestCache;
      this.redirect = (init?.redirect ?? "follow") as RequestRedirect;
      this.referrer = init?.referrer ?? "";
      this.referrerPolicy = (init?.referrerPolicy ?? "") as ReferrerPolicy;
      this.integrity = init?.integrity ?? "";
      this.keepalive = init?.keepalive ?? false;
      this.signal = init?.signal ?? new AbortSignal();
    }

    if (this.body && (this.method === "GET" || this.method === "HEAD")) {
      throw new TypeError("Body not allowed for GET or HEAD");
    }
  }

  clone(): Request {
    return new Request(this);
  }
}

/** Response initialization options */
interface ResponseInit {
  status?: number;
  statusText?: string;
  headers?: HeadersInit | Record<string, string> | [string, string][];
}

/** Response type */
type ResponseType = "basic" | "cors" | "default" | "error" | "opaque" | "opaqueredirect";

/**
 * Response implementation aligned with lib.dom.d.ts
 */
export class Response {
  readonly body: ReadableStream<Uint8Array> | null = null;
  readonly bodyUsed = false;
  readonly headers: Headers;
  readonly ok: boolean;
  readonly redirected: boolean;
  readonly status: number;
  readonly statusText: string;
  readonly type: ResponseType;
  readonly url: string;

  #bodyData: ArrayBuffer | null = null;
  #textCache: string | null = null;
  #jsonCache: unknown = undefined;

  constructor(body?: BodyInit | null, init?: ResponseInit) {
    this.status = init?.status ?? 200;
    this.statusText = init?.statusText ?? "";
    this.headers = new Headers(init?.headers);
    this.ok = this.status >= 200 && this.status < 300;
    this.type = "default";
    this.redirected = false;
    this.url = "";

    if (body !== undefined && body !== null) {
      this.#bodyData = this.#bodyToArrayBuffer(body);
    }
  }

  get [Symbol.toStringTag](): string {
    return "Response";
  }

  clone(): Response {
    if (this.bodyUsed) {
      throw new TypeError("Body already consumed");
    }
    return new Response(this.#bodyData, {
      status: this.status,
      statusText: this.statusText,
      headers: this.headers,
    });
  }

  async arrayBuffer(): Promise<ArrayBuffer> {
    if (this.#bodyData) return this.#bodyData;
    return new ArrayBuffer(0);
  }

  async blob(): Promise<Blob> {
    const buffer = await this.arrayBuffer();
    return new (Blob as unknown as new (parts?: unknown[]) => Blob)([buffer]);
  }

  async formData(): Promise<FormData> {
    throw new Error("formData() not implemented");
  }

  async json(): Promise<unknown> {
    if (this.#jsonCache !== undefined) return this.#jsonCache;
    const text = await this.text();
    try {
      this.#jsonCache = JSON.parse(text);
      return this.#jsonCache;
    } catch {
      throw new SyntaxError("Invalid JSON");
    }
  }

  async text(): Promise<string> {
    if (this.#textCache !== null) return this.#textCache;
    const buffer = await this.arrayBuffer();
    this.#textCache = new TextDecoder().decode(buffer);
    return this.#textCache;
  }

  #bodyToArrayBuffer(body: BodyInit): ArrayBuffer {
    if (typeof body === "string") {
      return new TextEncoder().encode(body).buffer as ArrayBuffer;
    }
    if (body instanceof ArrayBuffer) {
      return body;
    }
    if (ArrayBuffer.isView(body)) {
      return body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength) as ArrayBuffer;
    }
    if (body instanceof Blob) {
      return new ArrayBuffer(0);
    }
    return new ArrayBuffer(0);
  }

  // Static methods
  static error(): Response {
    return new Response(null, { status: 0 });
  }

  static redirect(url: string | URL, status = 302): Response {
    return new Response(null, {
      status,
      headers: { Location: String(url) },
    });
  }

  static json(data: unknown, init?: ResponseInit): Response {
    const body = JSON.stringify(data);
    return new Response(body, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ? Object.fromEntries(new Headers(init.headers)) : {}),
      },
    });
  }
}

/**
 * AbortSignal implementation aligned with lib.dom.d.ts
 */
export class AbortSignal extends EventTarget {
  #aborted = false;
  #reason: unknown;

  get aborted(): boolean {
    return this.#aborted;
  }

  get reason(): unknown {
    return this.#reason;
  }

  static abort(reason?: unknown): AbortSignal {
    const signal = new AbortSignal();
    signal.#aborted = true;
    signal.#reason = reason;
    return signal;
  }

  throwIfAborted(): void {
    if (this.#aborted) {
      throw this.#reason ?? new Error("Aborted");
    }
  }
}

/**
 * AbortController implementation aligned with lib.dom.d.ts
 */
export class AbortController {
  #signal = new AbortSignal();

  get signal(): AbortSignal {
    return this.#signal;
  }

  abort(reason?: unknown): void {
    this.#signal = AbortSignal.abort(reason);
  }
}

/**
 * Fetch function aligned with lib.dom.d.ts
 */
export async function fetch(input: string | URL | Request, init?: RequestInit): Promise<Response> {
  const request = new Request(input, init);

  if (request.signal.aborted) {
    throw new Error("AbortError");
  }

  console.log("[FETCH]", request.method, request.url);

  // Handle data URLs
  if (request.url.startsWith("data:")) {
    return handleDataUrl(request.url);
  }

  // Handle file URLs
  if (request.url.startsWith("file:")) {
    throw new Error("File protocol not supported in fetch");
  }

  // Placeholder: return empty 200 OK
  return new Response("", { status: 200, statusText: "OK" });
}

// Data URL handler
function handleDataUrl(url: string): Response {
  const match = url.match(/^data:([^;,]+)?(?:;base64)?,(.*)$/);
  if (!match) {
    return Response.error();
  }

  const [, mimeType = "text/plain", data] = match;
  const isBase64 = url.includes(";base64,");

  let decoded: ArrayBuffer;
  if (isBase64) {
    decoded = base64ToArrayBuffer(data!);
  } else {
    decoded = new TextEncoder().encode(decodeURIComponent(data!)).buffer as ArrayBuffer;
  }

  return new Response(decoded, {
    headers: { "Content-Type": mimeType },
  });
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const clean = base64.replace(/[^A-Za-z0-9+/]/g, "");
  const bytes: number[] = [];

  for (let i = 0; i < clean.length; i += 4) {
    const enc1 = chars.indexOf(clean.charAt(i));
    const enc2 = chars.indexOf(clean.charAt(i + 1));
    const enc3 = chars.indexOf(clean.charAt(i + 2));
    const enc4 = chars.indexOf(clean.charAt(i + 3));

    bytes.push((enc1 << 2) | (enc2 >> 4));
    if (enc3 !== -1 && enc3 !== 64) bytes.push(((enc2 & 15) << 4) | (enc3 >> 2));
    if (enc4 !== -1 && enc4 !== 64) bytes.push(((enc3 & 3) << 6) | enc4);
  }

  return new Uint8Array(bytes).buffer;
}

// Placeholder type declarations
declare class Blob {
  readonly size: number;
  readonly type: string;
  slice(start?: number, end?: number, contentType?: string): Blob;
}

declare class FormData {
  append(name: string, value: string | Blob, fileName?: string): void;
  delete(name: string): void;
  get(name: string): FormDataEntryValue | null;
  getAll(name: string): FormDataEntryValue[];
  has(name: string): boolean;
  set(name: string, value: string | Blob, fileName?: string): void;
}

declare class URLSearchParams {
  constructor(init?: string | Record<string, string> | [string, string][] | URLSearchParams);
  append(name: string, value: string): void;
  delete(name: string): void;
  get(name: string): string | null;
  getAll(name: string): string[];
  has(name: string): boolean;
  set(name: string, value: string): void;
  sort(): void;
  toString(): string;
}

type FormDataEntryValue = string | Blob;
