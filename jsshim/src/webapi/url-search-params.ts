/**
 * URLSearchParams implementation for QuickJS
 * Aligned with TypeScript's lib.dom.d.ts
 */

export class URLSearchParams implements Iterable<[string, string]> {
  private _params: Map<string, string[]>;

  constructor(init?: string | Record<string, string> | [string, string][] | URLSearchParams) {
    this._params = new Map();

    if (init === undefined) {
      return;
    }

    if (typeof init === "string") {
      this._parseString(init);
    } else if (Array.isArray(init)) {
      for (const [name, value] of init) {
        this.append(name, value);
      }
    } else if (init instanceof URLSearchParams) {
      for (const [name, value] of init) {
        this.append(name, value);
      }
    } else {
      // Record<string, string>
      for (const [name, value] of Object.entries(init)) {
        this.append(name, value);
      }
    }
  }

  private _parseString(str: string): void {
    // Remove leading '?' if present
    const queryString = str.startsWith("?") ? str.slice(1) : str;

    if (queryString === "") {
      return;
    }

    const pairs = queryString.split("&");
    for (const pair of pairs) {
      const parts = pair.split("=");
      const name = decodeURIComponent(parts[0] ?? "");
      const value = parts[1] !== undefined ? decodeURIComponent(parts[1]) : "";
      this.append(name, value);
    }
  }

  append(name: string, value: string): void {
    const key = String(name);
    const val = String(value);

    if (!this._params.has(key)) {
      this._params.set(key, []);
    }
    this._params.get(key)!.push(val);
  }

  delete(name: string, value?: string): void {
    const key = String(name);

    if (value === undefined) {
      this._params.delete(key);
    } else {
      const values = this._params.get(key);
      if (values) {
        const filtered = values.filter((v) => v !== String(value));
        if (filtered.length === 0) {
          this._params.delete(key);
        } else {
          this._params.set(key, filtered);
        }
      }
    }
  }

  get(name: string): string | null {
    const key = String(name);
    const values = this._params.get(key);
    return values && values.length > 0 ? values[0]! : null;
  }

  getAll(name: string): string[] {
    const key = String(name);
    const values = this._params.get(key);
    return values ? [...values] : [];
  }

  has(name: string, value?: string): boolean {
    const key = String(name);
    const values = this._params.get(key);

    if (!values) {
      return false;
    }

    if (value === undefined) {
      return values.length > 0;
    }

    return values.includes(String(value));
  }

  set(name: string, value: string): void {
    const key = String(name);
    this._params.set(key, [String(value)]);
  }

  sort(): void {
    // Create a new sorted map
    const sortedKeys = Array.from(this._params.keys()).sort();
    const sortedParams = new Map<string, string[]>();

    for (const key of sortedKeys) {
      const values = this._params.get(key);
      if (values) {
        sortedParams.set(key, [...values].sort());
      }
    }

    this._params = sortedParams;
  }

  toString(): string {
    const pairs: string[] = [];

    for (const [name, values] of this._params) {
      for (const value of values) {
        pairs.push(`${encodeURIComponent(name)}=${encodeURIComponent(value)}`);
      }
    }

    return pairs.join("&");
  }

  *keys(): IterableIterator<string> {
    for (const name of this._params.keys()) {
      yield name;
    }
  }

  *values(): IterableIterator<string> {
    for (const values of this._params.values()) {
      for (const value of values) {
        yield value;
      }
    }
  }

  *entries(): IterableIterator<[string, string]> {
    for (const [name, values] of this._params) {
      for (const value of values) {
        yield [name, value];
      }
    }
  }

  [Symbol.iterator](): IterableIterator<[string, string]> {
    return this.entries();
  }

  forEach(
    callback: (value: string, name: string, params: URLSearchParams) => void,
    thisArg?: unknown,
  ): void {
    for (const [name, value] of this) {
      callback.call(thisArg, value, name, this);
    }
  }
}
