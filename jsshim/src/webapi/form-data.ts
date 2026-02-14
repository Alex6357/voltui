/**
 * FormData implementation for QuickJS
 * Aligned with TypeScript's lib.dom.d.ts
 */

import { Blob } from "./blob.js";
import { File } from "./file.js";

export type FormDataEntryValue = File | string;

interface FormDataEntry {
  name: string;
  value: FormDataEntryValue;
  fileName?: string;
}

export class FormData implements Iterable<[string, FormDataEntryValue]> {
  private _entries: FormDataEntry[] = [];

  constructor() {
    // FormData can also be constructed from an HTMLFormElement, but that's not implemented
  }

  append(name: string, value: string | Blob, fileName?: string): void {
    const entryName = String(name);

    if (value instanceof File) {
      this._entries.push({ name: entryName, value });
    } else if (value instanceof Blob) {
      // Convert Blob to File if fileName is provided
      const fileNameStr = fileName !== undefined ? String(fileName) : "blob";
      const file = new File([value], fileNameStr, { type: value.type });
      this._entries.push({ name: entryName, value: file });
    } else {
      // String value
      this._entries.push({ name: entryName, value: String(value) });
    }
  }

  delete(name: string): void {
    const entryName = String(name);
    this._entries = this._entries.filter((entry) => entry.name !== entryName);
  }

  get(name: string): FormDataEntryValue | null {
    const entryName = String(name);
    const entry = this._entries.find((e) => e.name === entryName);
    return entry ? entry.value : null;
  }

  getAll(name: string): FormDataEntryValue[] {
    const entryName = String(name);
    return this._entries.filter((e) => e.name === entryName).map((e) => e.value);
  }

  has(name: string): boolean {
    const entryName = String(name);
    return this._entries.some((e) => e.name === entryName);
  }

  set(name: string, value: string | Blob, fileName?: string): void {
    const entryName = String(name);

    // Remove all existing entries with this name
    this._entries = this._entries.filter((entry) => entry.name !== entryName);

    // Add the new entry
    this.append(entryName, value, fileName);
  }

  *keys(): IterableIterator<string> {
    for (const entry of this._entries) {
      yield entry.name;
    }
  }

  *values(): IterableIterator<FormDataEntryValue> {
    for (const entry of this._entries) {
      yield entry.value;
    }
  }

  *entries(): IterableIterator<[string, FormDataEntryValue]> {
    for (const entry of this._entries) {
      yield [entry.name, entry.value];
    }
  }

  [Symbol.iterator](): IterableIterator<[string, FormDataEntryValue]> {
    return this.entries();
  }

  forEach(
    callback: (value: FormDataEntryValue, name: string, formData: FormData) => void,
    thisArg?: unknown,
  ): void {
    for (const [name, value] of this) {
      callback.call(thisArg, value, name, this);
    }
  }
}
