import type { Element } from "./element.js";
import { DOMException } from "./dom-exception.js";

const kebabCache = new Map<string, string>();

function camelToKebab(str: string): string {
  let result = kebabCache.get(str);
  if (!result) {
    result = str.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
    kebabCache.set(str, result);
  }
  return result;
}

interface StyleEntry {
  value: string;
  priority?: string;
}

export class CSSStyleDeclaration {
  #properties = new Map<string, StyleEntry>();

  [property: string]: any;

  private constructor() {}

  get cssText(): string {
    const parts: string[] = [];
    for (const [prop, { value, priority }] of this.#properties) {
      const suffix = priority ? ` !${priority}` : "";
      parts.push(`${prop}: ${value}${suffix}`);
    }
    return parts.join("; ");
  }

  set cssText(value: string) {
    this.#properties.clear();

    if (!value) return;

    const declarations = value.split(";");
    for (const decl of declarations) {
      const trimmed = decl.trim();
      if (!trimmed) continue;

      const colonIndex = trimmed.indexOf(":");
      if (colonIndex === -1) continue;

      const property = trimmed.slice(0, colonIndex).trim();
      let propertyValue = trimmed.slice(colonIndex + 1).trim();
      let priority: string | undefined;

      if (propertyValue.toLowerCase().endsWith("!important")) {
        propertyValue = propertyValue.slice(0, -10).trim();
        priority = "important";
      }

      this.setProperty(property, propertyValue, priority);
    }
  }

  get length(): number {
    return this.#properties.size;
  }

  getPropertyValue(property: string): string {
    const entry = this.#properties.get(property.toLowerCase());
    return entry?.value ?? "";
  }

  getPropertyPriority(property: string): string {
    const entry = this.#properties.get(property.toLowerCase());
    return entry?.priority ?? "";
  }

  setProperty(property: string, value: string, priority?: string): void {
    const normalizedProp = property.toLowerCase();

    if (!value || value === "null" || value === "undefined") {
      this.removeProperty(property);
      return;
    }

    const entry: StyleEntry = { value: String(value) };
    if (priority) {
      entry.priority = priority;
    }
    this.#properties.set(normalizedProp, entry);
  }

  removeProperty(property: string): string {
    const normalizedProp = property.toLowerCase();
    const entry = this.#properties.get(normalizedProp);
    if (!entry) return "";

    this.#properties.delete(normalizedProp);
    return entry.value;
  }

  item(index: number): string {
    return Array.from(this.#properties.keys())[index] ?? "";
  }

  static create(_element: Element): CSSStyleDeclaration {
    const style = new CSSStyleDeclaration();

    return new Proxy(style, {
      get(target, prop) {
        if (typeof prop === "string" && !(prop in target)) {
          return target.getPropertyValue(camelToKebab(prop));
        }
        return Reflect.get(target, prop);
      },
      set(target, prop, value) {
        if (typeof prop === "string" && !(prop in target)) {
          target.setProperty(camelToKebab(prop), String(value));
          return true;
        }
        return Reflect.set(target, prop, value);
      },
    }) as CSSStyleDeclaration;
  }
}

export class DOMTokenList {
  #tokens: string[] = [];

  constructor(_element: Element) {
    void _element;
  }

  get length(): number {
    return this.#tokens.length;
  }

  get value(): string {
    return this.#tokens.join(" ");
  }

  set value(val: string) {
    this._syncFromString(val);
  }

  item(index: number): string | null {
    return this.#tokens[index] ?? null;
  }

  contains(token: string): boolean {
    if (!token || /\s/.test(token)) {
      throw new DOMException("Token cannot be empty or contain whitespace", "SyntaxError");
    }
    return this.#tokens.includes(token);
  }

  add(...tokens: string[]): void {
    for (const token of tokens) {
      if (!token || /\s/.test(token)) {
        throw new DOMException(
          "Token cannot be empty or contain whitespace",
          "InvalidCharacterError"
        );
      }
      if (!this.#tokens.includes(token)) {
        this.#tokens.push(token);
      }
    }
    this.#syncToAttribute();
  }

  remove(...tokens: string[]): void {
    for (const token of tokens) {
      if (!token || /\s/.test(token)) {
        throw new DOMException(
          "Token cannot be empty or contain whitespace",
          "InvalidCharacterError"
        );
      }
      const index = this.#tokens.indexOf(token);
      if (index !== -1) {
        this.#tokens.splice(index, 1);
      }
    }
    this.#syncToAttribute();
  }

  toggle(token: string, force?: boolean): boolean {
    if (!token || /\s/.test(token)) {
      throw new DOMException(
        "Token cannot be empty or contain whitespace",
        "InvalidCharacterError"
      );
    }

    const has = this.contains(token);

    if (force === undefined) {
      if (has) {
        this.remove(token);
        return false;
      } else {
        this.add(token);
        return true;
      }
    } else {
      if (force) {
        if (!has) this.add(token);
        return true;
      } else {
        if (has) this.remove(token);
        return false;
      }
    }
  }

  replace(oldToken: string, newToken: string): boolean {
    if (!oldToken || /\s/.test(oldToken) || !newToken || /\s/.test(newToken)) {
      throw new DOMException(
        "Token cannot be empty or contain whitespace",
        "InvalidCharacterError"
      );
    }

    const index = this.#tokens.indexOf(oldToken);
    if (index !== -1) {
      this.#tokens[index] = newToken;
      this.remove(oldToken);
      this.add(newToken);
      this.#syncToAttribute();
      return true;
    }
    return false;
  }

  supports(_token: string): boolean {
    return true;
  }

  *[Symbol.iterator](): Iterator<string> {
    for (const token of this.#tokens) {
      yield token;
    }
  }

  *entries(): IterableIterator<[number, string]> {
    for (let i = 0; i < this.#tokens.length; i++) {
      yield [i, this.#tokens[i]!];
    }
  }

  *keys(): IterableIterator<number> {
    for (let i = 0; i < this.#tokens.length; i++) {
      yield i;
    }
  }

  *values(): IterableIterator<string> {
    yield* this;
  }

  forEach(
    callback: (value: string, index: number, list: DOMTokenList) => void,
    thisArg?: unknown
  ): void {
    for (let i = 0; i < this.#tokens.length; i++) {
      callback.call(thisArg, this.#tokens[i]!, i, this);
    }
  }

  toString(): string {
    return this.value;
  }

  _syncFromString(classValue: string): void {
    this.#tokens.length = 0;

    if (classValue) {
      const tokens = classValue.trim().split(/\s+/).filter(Boolean);
      this.#tokens.push(...tokens);
    }
  }

  #syncToAttribute(): void {
    const value = this.value;
    void value;
  }
}
