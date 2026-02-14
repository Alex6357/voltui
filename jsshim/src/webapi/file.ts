/**
 * File implementation for QuickJS
 * Aligned with TypeScript's lib.dom.d.ts
 */

import { Blob, type BlobPart, type BlobPropertyBag } from "./blob.js";

export interface FilePropertyBag extends BlobPropertyBag {
  lastModified?: number;
}

export class File extends Blob {
  private _name: string;
  private _lastModified: number;

  constructor(fileBits: BlobPart[], fileName: string, options?: FilePropertyBag) {
    super(fileBits, options);
    this._name = String(fileName);
    this._lastModified = options?.lastModified ?? Date.now();
  }

  get name(): string {
    return this._name;
  }

  get lastModified(): number {
    return this._lastModified;
  }

  get webkitRelativePath(): string {
    return "";
  }
}
