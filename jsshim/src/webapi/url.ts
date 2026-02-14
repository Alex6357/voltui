/**
 * URL implementation for QuickJS
 * Aligned with TypeScript's lib.dom.d.ts
 */

import { URLSearchParams } from "./url-search-params.js";

// URL parts regex
const URL_REGEX = /^(([^:/?#]+):)?(\/\/([^/?#]*))?([^?#]*)(\?([^#]*))?(#(.*))?$/;

export class URL {
  private _protocol: string = "";
  private _username: string = "";
  private _password: string = "";
  private _hostname: string = "";
  private _port: string = "";
  private _pathname: string = "";
  private _search: string = "";
  private _hash: string = "";
  private _searchParams: URLSearchParams;

  constructor(url: string | URL, base?: string | URL) {
    this._searchParams = new URLSearchParams();

    let urlString: string;

    if (url instanceof URL) {
      urlString = url.href;
    } else {
      urlString = String(url);
    }

    if (base !== undefined) {
      const baseURL = base instanceof URL ? base : new URL(String(base));
      urlString = this._resolveURL(urlString, baseURL);
    }

    this._parse(urlString);
    this._updateSearchParams();
  }

  private _resolveURL(url: string, base: URL): string {
    // Handle absolute URLs
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url)) {
      return url;
    }

    // Handle protocol-relative URLs
    if (url.startsWith("//")) {
      return `${base.protocol}${url}`;
    }

    // Handle root-relative URLs
    if (url.startsWith("/")) {
      return `${base.origin}${url}`;
    }

    // Handle relative URLs
    const basePath = base.pathname;
    const baseDir = basePath.includes("/") ? basePath.slice(0, basePath.lastIndexOf("/") + 1) : "/";
    return `${base.origin}${baseDir}${url}`;
  }

  private _parse(urlString: string): void {
    const match = URL_REGEX.exec(urlString);

    if (!match) {
      throw new TypeError(`Invalid URL: ${urlString}`);
    }

    // Protocol
    this._protocol = (match[2] || "").toLowerCase();
    if (this._protocol && !this._protocol.endsWith(":")) {
      this._protocol += ":";
    }

    // Authority (username:password@hostname:port)
    const authority = match[4] || "";
    if (authority) {
      const atIndex = authority.indexOf("@");
      let hostPort: string;

      if (atIndex !== -1) {
        const userInfo = authority.slice(0, atIndex);
        const colonIndex = userInfo.indexOf(":");

        if (colonIndex !== -1) {
          this._username = decodeURIComponent(userInfo.slice(0, colonIndex));
          this._password = decodeURIComponent(userInfo.slice(colonIndex + 1));
        } else {
          this._username = decodeURIComponent(userInfo);
        }

        hostPort = authority.slice(atIndex + 1);
      } else {
        hostPort = authority;
      }

      // IPv6 address handling
      if (hostPort.startsWith("[")) {
        const bracketEnd = hostPort.indexOf("]");
        if (bracketEnd !== -1) {
          this._hostname = hostPort.slice(1, bracketEnd).toLowerCase();
          const portStart = hostPort.indexOf(":", bracketEnd);
          if (portStart !== -1) {
            this._port = hostPort.slice(portStart + 1);
          }
        } else {
          this._hostname = hostPort.toLowerCase();
        }
      } else {
        const colonIndex = hostPort.lastIndexOf(":");
        if (colonIndex !== -1 && colonIndex === hostPort.indexOf(":")) {
          this._hostname = hostPort.slice(0, colonIndex).toLowerCase();
          this._port = hostPort.slice(colonIndex + 1);
        } else {
          this._hostname = hostPort.toLowerCase();
        }
      }
    }

    // Path
    this._pathname = match[5] || "/";

    // Search
    this._search = match[6] || "";

    // Hash
    this._hash = match[8] || "";
  }

  private _updateSearchParams(): void {
    this._searchParams = new URLSearchParams(this._search);
  }

  // Getters and setters

  get hash(): string {
    return this._hash;
  }

  set hash(value: string) {
    this._hash = value ? (value.startsWith("#") ? value : `#${value}`) : "";
  }

  get host(): string {
    if (this._port) {
      return `${this._hostname}:${this._port}`;
    }
    return this._hostname;
  }

  set host(value: string) {
    const colonIndex = value.lastIndexOf(":");
    if (colonIndex !== -1 && colonIndex === value.indexOf(":")) {
      this._hostname = value.slice(0, colonIndex).toLowerCase();
      this._port = value.slice(colonIndex + 1);
    } else {
      this._hostname = value.toLowerCase();
      this._port = "";
    }
  }

  get hostname(): string {
    return this._hostname;
  }

  set hostname(value: string) {
    this._hostname = String(value).toLowerCase();
  }

  get href(): string {
    return this.toString();
  }

  set href(value: string) {
    this._parse(String(value));
    this._updateSearchParams();
  }

  get origin(): string {
    if (!this._protocol || !this._hostname) {
      return "";
    }
    return `${this._protocol}//${this.host}`;
  }

  get password(): string {
    return this._password;
  }

  set password(value: string) {
    this._password = String(value);
  }

  get pathname(): string {
    return this._pathname;
  }

  set pathname(value: string) {
    let path = String(value);
    // Ensure pathname starts with /
    if (!path.startsWith("/")) {
      path = "/" + path;
    }
    this._pathname = path;
  }

  get port(): string {
    return this._port;
  }

  set port(value: string) {
    this._port = String(value);
  }

  get protocol(): string {
    return this._protocol;
  }

  set protocol(value: string) {
    let proto = String(value).toLowerCase();
    if (proto && !proto.endsWith(":")) {
      proto += ":";
    }
    this._protocol = proto;
  }

  get search(): string {
    return this._search;
  }

  set search(value: string) {
    this._search = value ? (value.startsWith("?") ? value : `?${value}`) : "";
    this._updateSearchParams();
  }

  get searchParams(): URLSearchParams {
    return this._searchParams;
  }

  get username(): string {
    return this._username;
  }

  set username(value: string) {
    this._username = String(value);
  }

  toString(): string {
    let result = "";

    if (this._protocol) {
      result += this._protocol;
    }

    if (this._hostname) {
      result += "//";

      if (this._username) {
        result += encodeURIComponent(this._username);
        if (this._password) {
          result += ":" + encodeURIComponent(this._password);
        }
        result += "@";
      }

      result += this._hostname;

      if (this._port) {
        result += ":" + this._port;
      }
    }

    result += this._pathname;
    result += this._search;
    result += this._hash;

    return result;
  }

  toJSON(): string {
    return this.toString();
  }

  // Static methods

  private static _objectURLs: Map<string, Blob | MediaSource> = new Map();
  private static _objectURLCounter: number = 0;

  static createObjectURL(obj: Blob | MediaSource): string {
    const id = `blob:${++this._objectURLCounter}`;
    this._objectURLs.set(id, obj);
    return id;
  }

  static revokeObjectURL(url: string): void {
    this._objectURLs.delete(url);
  }
}

// MediaSource stub for type compatibility
export class MediaSource extends EventTarget {
  readonly activeSourceBuffers: SourceBufferList = { length: 0, item: () => null };
  readonly duration: number = 0;
  readonly readyState: ReadyState = "closed";
  sourceBuffers: SourceBufferList = { length: 0, item: () => null };

  addSourceBuffer(_type: string): SourceBuffer {
    throw new Error("MediaSource not implemented");
  }

  clearLiveSeekableRange(): void {
    // Stub
  }

  endOfStream(_error?: EndOfStreamError): void {
    // Stub
  }

  removeSourceBuffer(_sourceBuffer: SourceBuffer): void {
    // Stub
  }

  setLiveSeekableRange(_start: number, _end: number): void {
    // Stub
  }

  static isTypeSupported(_type: string): boolean {
    return false;
  }
}

export type ReadyState = "closed" | "ended" | "open";
export type EndOfStreamError = "decode" | "network";

export interface SourceBufferList {
  readonly length: number;
  item(index: number): SourceBuffer | null;
}

export interface SourceBuffer extends EventTarget {
  // Stub
}

export { URLSearchParams };
