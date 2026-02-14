/**
 * Window - Global object implementation
 *
 * Browser-like global environment aligned with lib.dom.d.ts
 */

import { EventTarget } from "../dom/event-target.js";
import { Document } from "../dom/document.js";
import { Element } from "../dom/element.js";

// Timer types
export type TimeoutHandle = number;
export type IntervalHandle = number;

type TimerCallback = ((...args: unknown[]) => void) | string;
type FrameRequestCallback = (time: number) => void;

interface TimerState {
  callback: () => void;
  interval: number;
  repeating: boolean;
}

interface ScrollToOptions {
  left?: number;
  top?: number;
  behavior?: "auto" | "smooth";
}

// Timer state
const timers = new Map<number, TimerState>();
let timerIdCounter = 0;

// RAF state
const rafCallbacks = new Map<number, FrameRequestCallback>();
let rafIdCounter = 0;
let rafPending = false;

/**
 * Window implementation aligned with lib.dom.d.ts
 */
export class Window extends EventTarget {
  readonly document: Document;
  readonly location: Location;
  readonly navigator: Navigator;
  readonly history: History;
  readonly localStorage: Storage;
  readonly sessionStorage: Storage;

  // Window dimensions
  innerWidth = 1024;
  innerHeight = 768;
  outerWidth = 1024;
  outerHeight = 768;
  devicePixelRatio = 1;
  screenX = 0;
  screenY = 0;
  screenLeft = 0;
  screenTop = 0;

  // Scroll position
  scrollX = 0;
  scrollY = 0;
  pageXOffset = 0;
  pageYOffset = 0;

  // Status
  name = "";
  status = "";

  constructor() {
    super();
    this.document = new Document();
    this.location = new Location();
    this.navigator = new Navigator();
    this.history = new History();
    this.localStorage = new Storage();
    this.sessionStorage = new Storage();
  }

  // Self references
  get self(): Window {
    return this;
  }

  get window(): Window {
    return this;
  }

  get top(): Window {
    return this;
  }

  get parent(): Window {
    return this;
  }

  get opener(): null {
    return null;
  }

  get length(): number {
    return 0;
  }

  get frames(): Window {
    return this;
  }

  // Timers
  setTimeout(callback: TimerCallback, delay = 0, ...args: unknown[]): TimeoutHandle {
    const timerId = ++timerIdCounter;

    const wrapped = (): void => {
      try {
        if (typeof callback === "string") {
          // Note: eval is discouraged but supported for compatibility
          (0, eval)(callback);
        } else {
          callback(...args);
        }
      } finally {
        timers.delete(timerId);
      }
    };

    timers.set(timerId, { callback: wrapped, interval: delay, repeating: false });

    if (delay <= 0) {
      Promise.resolve().then(wrapped);
    } else {
      setTimeoutPolyfill(wrapped, delay);
    }

    return timerId;
  }

  clearTimeout(id: TimeoutHandle): void {
    timers.delete(id);
  }

  setInterval(callback: TimerCallback, interval = 0, ...args: unknown[]): IntervalHandle {
    const id = ++timerIdCounter;

    const wrapped = (): void => {
      try {
        if (typeof callback === "string") {
          (0, eval)(callback);
        } else {
          callback(...args);
        }
      } catch (e) {
        console.error(e);
      }
    };

    timers.set(id, { callback: wrapped, interval, repeating: true });
    setIntervalPolyfill(wrapped, interval);

    return id;
  }

  clearInterval(id: IntervalHandle): void {
    timers.delete(id);
  }

  queueMicrotask(callback: () => void): void {
    Promise.resolve().then(callback);
  }

  // Animation Frame
  requestAnimationFrame(callback: FrameRequestCallback): number {
    const id = ++rafIdCounter;
    rafCallbacks.set(id, callback);

    if (!rafPending) {
      rafPending = true;
      Promise.resolve().then(() => this.#processRafCallbacks());
    }

    return id;
  }

  cancelAnimationFrame(id: number): void {
    rafCallbacks.delete(id);
  }

  #processRafCallbacks(): void {
    rafPending = false;
    const now = performance.now();
    const callbacks = Array.from(rafCallbacks.entries());
    rafCallbacks.clear();

    for (const [, callback] of callbacks) {
      try {
        callback(now);
      } catch (e) {
        console.error(e);
      }
    }
  }

  // Dialogs
  alert(message?: string): void {
    console.log(`[ALERT] ${message ?? ""}`);
  }

  confirm(message?: string): boolean {
    console.log(`[CONFIRM] ${message ?? ""}`);
    return true;
  }

  prompt(message?: string, _defaultValue?: string): string | null {
    console.log(`[PROMPT] ${message ?? ""}`);
    return null;
  }

  print(): void {
    console.log("[PRINT] Print dialog would open");
  }

  // Scrolling
  scrollTo(x?: number | ScrollToOptions, y?: number): void {
    if (typeof x === "object" && x !== null) {
      this.scrollX = x.left ?? this.scrollX;
      this.scrollY = x.top ?? this.scrollY;
    } else if (typeof x === "number") {
      this.scrollX = x;
      this.scrollY = y ?? 0;
    }
    this.pageXOffset = this.scrollX;
    this.pageYOffset = this.scrollY;
  }

  scrollBy(x?: number | ScrollToOptions, y?: number): void {
    if (typeof x === "object" && x !== null) {
      this.scrollTo(this.scrollX + (x.left ?? 0), this.scrollY + (x.top ?? 0));
    } else if (typeof x === "number") {
      this.scrollTo(this.scrollX + x, this.scrollY + (y ?? 0));
    }
  }

  scroll(x?: number | ScrollToOptions, y?: number): void {
    this.scrollTo(x as number | undefined, y);
  }

  // Focus
  blur(): void {}
  focus(): void {}

  // Utilities
  atob(str: string): string {
    return base64Decode(str);
  }

  btoa(str: string): string {
    return base64Encode(str);
  }

  getComputedStyle(element: Element, _pseudoElt?: string | null): CSSStyleDeclaration {
    return element.style;
  }

  getSelection(): object | null {
    return null;
  }

  matchMedia(_query: string): MediaQueryList {
    return new MediaQueryList();
  }
}

// Location class
export class Location {
  #href = "about:blank";
  #protocol = "about:";
  #host = "";
  #hostname = "";
  #port = "";
  #pathname = "blank";
  #search = "";
  #hash = "";

  get href(): string {
    return this.#href;
  }
  set href(value: string) {
    this.#href = value;
    this.#parseUrl(value);
  }

  get protocol(): string {
    return this.#protocol;
  }
  set protocol(value: string) {
    this.#protocol = value;
  }

  get host(): string {
    return this.#host;
  }
  set host(value: string) {
    this.#host = value;
  }

  get hostname(): string {
    return this.#hostname;
  }
  set hostname(value: string) {
    this.#hostname = value;
  }

  get port(): string {
    return this.#port;
  }
  set port(value: string) {
    this.#port = value;
  }

  get pathname(): string {
    return this.#pathname;
  }
  set pathname(value: string) {
    this.#pathname = value;
  }

  get search(): string {
    return this.#search;
  }
  set search(value: string) {
    this.#search = value;
  }

  get hash(): string {
    return this.#hash;
  }
  set hash(value: string) {
    this.#hash = value;
  }

  get origin(): string {
    return `${this.#protocol}//${this.#host}`;
  }

  assign(url: string): void {
    this.href = url;
  }

  replace(url: string): void {
    this.href = url;
  }

  reload(): void {}

  toString(): string {
    return this.#href;
  }

  #parseUrl(_url: string): void {
    // Would parse URL components
  }
}

// Navigator class
export class Navigator {
  get userAgent(): string {
    return "Volt/0.1.0 (QuickJS)";
  }

  get appName(): string {
    return "Netscape";
  }

  get appCodeName(): string {
    return "Mozilla";
  }

  get appVersion(): string {
    return "5.0";
  }

  get platform(): string {
    return "Linux x86_64";
  }

  get language(): string {
    return "zh-CN";
  }

  get languages(): readonly string[] {
    return ["zh-CN", "en-US"];
  }

  get onLine(): boolean {
    return true;
  }

  get cookieEnabled(): boolean {
    return true;
  }

  get hardwareConcurrency(): number {
    return 4;
  }

  get maxTouchPoints(): number {
    return 0;
  }

  get pdfViewerEnabled(): boolean {
    return false;
  }

  get webdriver(): boolean {
    return false;
  }

  sendBeacon(_url: string | URL, _data?: BodyInit | null): boolean {
    return true;
  }

  javaEnabled(): boolean {
    return false;
  }
}

// History class
export class History {
  #length = 1;
  #state: unknown = null;

  get length(): number {
    return this.#length;
  }

  get scrollRestoration(): ScrollRestoration {
    return "auto";
  }

  set scrollRestoration(value: ScrollRestoration) {
    void value;
  }

  get state(): unknown {
    return this.#state;
  }

  back(): void {}
  forward(): void {}

  go(delta?: number): void {
    void delta;
  }

  pushState(data: unknown, _unused: string, url?: string | URL | null): void {
    this.#state = data;
    this.#length++;
    void url;
  }

  replaceState(data: unknown, _unused: string, url?: string | URL | null): void {
    this.#state = data;
    void url;
  }
}

type ScrollRestoration = "auto" | "manual";

// Storage class
export class Storage {
  #data = new Map<string, string>();

  get length(): number {
    return this.#data.size;
  }

  getItem(key: string): string | null {
    return this.#data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.#data.set(key, String(value));
  }

  removeItem(key: string): void {
    this.#data.delete(key);
  }

  clear(): void {
    this.#data.clear();
  }

  key(index: number): string | null {
    return Array.from(this.#data.keys())[index] ?? null;
  }

  *[Symbol.iterator](): Iterator<[string, string]> {
    yield* this.#data.entries();
  }
}

// MediaQueryList stub
class MediaQueryList {
  get media(): string {
    return "";
  }
  get matches(): boolean {
    return false;
  }
}

// Base64 utilities
const BASE64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";

function base64Encode(str: string): string {
  let output = "";
  let i = 0;

  while (i < str.length) {
    const chr1 = str.charCodeAt(i++);
    const chr2 = i < str.length ? str.charCodeAt(i++) : NaN;
    const chr3 = i < str.length ? str.charCodeAt(i++) : NaN;

    const enc1 = chr1 >> 2;
    const enc2 = ((chr1 & 3) << 4) | (chr2 >> 4);
    const enc3 = ((chr2 & 15) << 2) | (chr3 >> 6);
    const enc4 = chr3 & 63;

    output += BASE64_CHARS.charAt(enc1) + BASE64_CHARS.charAt(enc2);
    output += isNaN(chr2)
      ? "=="
      : isNaN(chr3)
        ? BASE64_CHARS.charAt(enc3) + "="
        : BASE64_CHARS.charAt(enc3) + BASE64_CHARS.charAt(enc4);
  }

  return output;
}

function base64Decode(str: string): string {
  str = str.replace(/[^A-Za-z0-9+/=]/g, "");
  let output = "";
  let i = 0;

  while (i < str.length) {
    const enc1 = BASE64_CHARS.indexOf(str.charAt(i++));
    const enc2 = BASE64_CHARS.indexOf(str.charAt(i++));
    const enc3 = BASE64_CHARS.indexOf(str.charAt(i++));
    const enc4 = BASE64_CHARS.indexOf(str.charAt(i++));

    const chr1 = (enc1 << 2) | (enc2 >> 4);
    const chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
    const chr3 = ((enc3 & 3) << 6) | enc4;

    output += String.fromCharCode(chr1);
    if (enc3 !== 64) output += String.fromCharCode(chr2);
    if (enc4 !== 64) output += String.fromCharCode(chr3);
  }

  return output;
}

// Timer polyfills
function setTimeoutPolyfill(callback: () => void, delay: number): void {
  const start = Date.now();
  function check(): void {
    if (Date.now() - start >= delay) {
      callback();
    } else {
      Promise.resolve().then(check);
    }
  }
  Promise.resolve().then(check);
}

function setIntervalPolyfill(callback: () => void, interval: number): void {
  function tick(): void {
    callback();
    setTimeoutPolyfill(tick, interval);
  }
  setTimeoutPolyfill(tick, interval);
}

// CSSStyleDeclaration type import
type CSSStyleDeclaration = import("../dom/style.js").CSSStyleDeclaration;
