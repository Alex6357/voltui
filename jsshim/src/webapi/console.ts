/**
 * Console API
 *
 * Standard console implementation aligned with lib.dom.d.ts
 */

const LogLevel = {
  DEBUG: 0,
  LOG: 1,
  INFO: 2,
  WARN: 3,
  ERROR: 4,
} as const;

const LEVEL_NAMES: Record<number, string> = {
  [LogLevel.DEBUG]: "DEBUG",
  [LogLevel.LOG]: "LOG",
  [LogLevel.INFO]: "INFO",
  [LogLevel.WARN]: "WARN",
  [LogLevel.ERROR]: "ERROR",
} as const;

/**
 * Console implementation aligned with lib.dom.d.ts
 */
class ConsoleImpl {
  #groupIndent = "";
  #countMap = new Map<string, number>();
  #timerMap = new Map<string, number>();
  #logLevel = LogLevel.DEBUG;

  debug(...args: unknown[]): void {
    this.#log(LogLevel.DEBUG, args);
  }

  log(...args: unknown[]): void {
    this.#log(LogLevel.LOG, args);
  }

  info(...args: unknown[]): void {
    this.#log(LogLevel.INFO, args);
  }

  warn(...args: unknown[]): void {
    this.#log(LogLevel.WARN, args);
  }

  error(...args: unknown[]): void {
    this.#log(LogLevel.ERROR, args);
  }

  assert(condition: boolean, ...args: unknown[]): void {
    if (!condition) {
      this.error("Assertion failed:", ...args);
    }
  }

  clear(): void {
    this.#output("CLEAR", "");
  }

  count(label = "default"): void {
    const count = (this.#countMap.get(label) ?? 0) + 1;
    this.#countMap.set(label, count);
    this.log(`${label}: ${count}`);
  }

  countReset(label = "default"): void {
    this.#countMap.delete(label);
  }

  group(...args: unknown[]): void {
    this.log(...args);
    this.#groupIndent += "  ";
  }

  groupCollapsed(...args: unknown[]): void {
    this.group(...args);
  }

  groupEnd(): void {
    this.#groupIndent = this.#groupIndent.slice(0, -2);
  }

  time(label = "default"): void {
    this.#timerMap.set(label, performance.now());
  }

  timeEnd(label = "default"): void {
    const start = this.#timerMap.get(label);
    if (start === undefined) {
      this.warn(`Timer '${label}' does not exist`);
      return;
    }
    this.#timerMap.delete(label);
    const duration = performance.now() - start;
    this.log(`${label}: ${duration.toFixed(3)}ms`);
  }

  timeLog(label = "default", ...args: unknown[]): void {
    const start = this.#timerMap.get(label);
    if (start === undefined) {
      this.warn(`Timer '${label}' does not exist`);
      return;
    }
    const duration = performance.now() - start;
    this.log(`${label}: ${duration.toFixed(3)}ms`, ...args);
  }

  trace(...args: unknown[]): void {
    this.error("Trace:", ...args);
  }

  table(data?: unknown, _columns?: string[]): void {
    if (data === undefined) return;

    if (Array.isArray(data)) {
      this.log("Table (", data.length, " rows):");
      for (let i = 0; i < data.length; i++) {
        this.log(`  [${i}]:`, this.#formatValue(data[i]));
      }
    } else if (typeof data === "object" && data !== null) {
      this.log("Table:");
      for (const [key, value] of Object.entries(data)) {
        this.log(`  ${key}:`, this.#formatValue(value));
      }
    } else {
      this.log(data);
    }
  }

  dir(obj?: unknown, _options?: unknown): void {
    this.log(this.#formatValue(obj, 2));
  }

  dirxml(...args: unknown[]): void {
    this.log(...args);
  }

  #log(level: number, args: unknown[]): void {
    if (level < this.#logLevel) return;

    const message = args.map((arg) => this.#formatValue(arg)).join(" ");
    const prefix = this.#groupIndent + `[${LEVEL_NAMES[level]}]`;

    this.#output(LEVEL_NAMES[level] as string, `${prefix} ${message}`);
  }

  #formatValue(value: unknown, depth = 1): string {
    if (value === null) return "null";
    if (value === undefined) return "undefined";

    const type = typeof value;

    if (type === "string") return value as string;
    if (type === "number") return String(value);
    if (type === "boolean") return String(value);
    if (type === "bigint") return `${value}n`;
    if (type === "symbol") return value.toString();
    if (type === "function") return `[Function: ${(value as Function).name || "anonymous"}]`;

    if (value instanceof Date) return value.toISOString();
    if (value instanceof Error) return `${value.name}: ${value.message}`;
    if (value instanceof RegExp) return value.toString();
    if (value instanceof Map) return `Map(${(value as Map<unknown, unknown>).size})`;
    if (value instanceof Set) return `Set(${(value as Set<unknown>).size})`;

    if (Array.isArray(value)) {
      if (depth <= 0) return "[Array]";
      const items = value.slice(0, 100).map((v) => this.#formatValue(v, depth - 1));
      const suffix = value.length > 100 ? `, ... +${value.length - 100} more` : "";
      return `[${items.join(", ")}${suffix}]`;
    }

    // Check for DOM Node
    if (
      value &&
      typeof value === "object" &&
      "nodeName" in value &&
      typeof (value as { nodeName: unknown }).nodeName === "string"
    ) {
      return `[${(value as { nodeName: string }).nodeName}]`;
    }

    if (type === "object") {
      if (depth <= 0) return "[Object]";

      try {
        const entries = Object.entries(value as object);
        if (entries.length === 0) return "{}";

        const items = entries.slice(0, 20).map(([k, v]) => {
          return `${k}: ${this.#formatValue(v, depth - 1)}`;
        });
        const suffix = entries.length > 20 ? `, ... +${entries.length - 20} more` : "";
        return `{ ${items.join(", ")}${suffix} }`;
      } catch {
        return "[Object]";
      }
    }

    return String(value);
  }

  #output(_level: string, message: string): void {
    // Use print if available (QuickJS)
    if (typeof print !== "undefined") {
      print(message);
    }
  }
}

// Create singleton console
export const console = new ConsoleImpl();
