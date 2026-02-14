/**
 * Blob implementation for QuickJS
 * Aligned with TypeScript's lib.dom.d.ts
 */

export type BlobPart = Blob | BufferSource | string;

export interface BlobPropertyBag {
  type?: string;
  endings?: "transparent" | "native";
}

export class Blob {
  private _parts: BlobPart[];
  private _type: string;

  constructor(blobParts?: BlobPart[], options?: BlobPropertyBag) {
    this._parts = blobParts ? [...blobParts] : [];
    this._type = options?.type ? String(options.type).toLowerCase() : "";
  }

  get size(): number {
    let totalSize = 0;

    for (const part of this._parts) {
      if (typeof part === "string") {
        // UTF-8 encoding: count bytes, not characters
        totalSize += new TextEncoder().encode(part).length;
      } else if (part instanceof Blob) {
        totalSize += part.size;
      } else if (part instanceof ArrayBuffer) {
        totalSize += part.byteLength;
      } else if (ArrayBuffer.isView(part)) {
        totalSize += part.byteLength;
      }
    }

    return totalSize;
  }

  get type(): string {
    return this._type;
  }

  slice(start?: number, end?: number, contentType?: string): Blob {
    // Get the blob content as a single buffer
    const data = this._getDataAsUint8Array();

    // Calculate slice boundaries
    const size = data.length;
    const startIndex = start === undefined ? 0 : Math.max(0, Math.min(start, size));
    const endIndex = end === undefined ? size : Math.max(0, Math.min(end, size));

    // Extract slice
    const slicedData = data.slice(startIndex, endIndex);

    // Create new blob with sliced content
    const newType = contentType !== undefined ? String(contentType).toLowerCase() : "";
    const newBlob = new Blob([slicedData], { type: newType });

    return newBlob;
  }

  async text(): Promise<string> {
    const data = this._getDataAsUint8Array();
    const decoder = new TextDecoder();
    return decoder.decode(data);
  }

  async arrayBuffer(): Promise<ArrayBuffer> {
    const data = this._getDataAsUint8Array();
    return data.slice().buffer;
  }

  stream(): ReadableStream<Uint8Array> {
    const data = this._getDataAsUint8Array();

    return new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(data);
        controller.close();
      },
    });
  }

  private _getDataAsUint8Array(): Uint8Array {
    // Calculate total size first
    const chunks: Uint8Array[] = [];
    let totalSize = 0;

    for (const part of this._parts) {
      let chunk: Uint8Array;

      if (typeof part === "string") {
        chunk = new TextEncoder().encode(part);
      } else if (part instanceof Blob) {
        chunk = (part as unknown as Blob)._getDataAsUint8Array();
      } else if (part instanceof ArrayBuffer) {
        chunk = new Uint8Array(part);
      } else if (ArrayBuffer.isView(part)) {
        chunk = new Uint8Array(part.buffer, part.byteOffset, part.byteLength);
      } else {
        chunk = new Uint8Array(0);
      }

      chunks.push(chunk);
      totalSize += chunk.length;
    }

    // Combine all chunks
    const result = new Uint8Array(totalSize);
    let offset = 0;

    for (const chunk of chunks) {
      result.set(chunk, offset);
      offset += chunk.length;
    }

    return result;
  }
}

// ReadableStream implementation for Blob
export interface ReadableStreamReadResult<R> {
  done: boolean;
  value?: R | undefined;
}

export interface ReadableStreamDefaultReader<R> {
  read(): Promise<ReadableStreamReadResult<R>>;
  releaseLock(): void;
  cancel(reason?: unknown): Promise<void>;
}

export interface ReadableStreamController<R> {
  readonly desiredSize: number | null;
  enqueue(chunk?: R): void;
  close(): void;
  error(e?: unknown): void;
}

export interface UnderlyingSource<R> {
  start?(controller: ReadableStreamController<R>): void | Promise<void>;
  pull?(controller: ReadableStreamController<R>): void | Promise<void>;
  cancel?(reason?: unknown): void | Promise<void>;
}

export class ReadableStream<R = Uint8Array> {
  private _underlyingSource: UnderlyingSource<R> | undefined;
  private _controller: ReadableStreamController<R> | null = null;
  private _chunks: R[] = [];
  private _closed = false;
  private _locked = false;

  constructor(underlyingSource?: UnderlyingSource<R>) {
    this._underlyingSource = underlyingSource;

    // Create controller
    this._controller = {
      get desiredSize(): number | null {
        return null;
      },
      enqueue: (chunk?: R) => {
        if (chunk !== undefined) {
          this._chunks.push(chunk);
        }
      },
      close: () => {
        this._closed = true;
      },
      error: (e?: unknown) => {
        this._closed = true;
        throw e;
      },
    };

    // Call start if provided
    if (underlyingSource?.start) {
      const result = underlyingSource.start(this._controller);
      if (result instanceof Promise) {
        result.catch(() => {});
      }
    }
  }

  getReader(): ReadableStreamDefaultReader<R> {
    if (this._locked) {
      throw new TypeError("ReadableStream is locked");
    }
    this._locked = true;

    let index = 0;

    return {
      read: async (): Promise<ReadableStreamReadResult<R>> => {
        // Call pull if provided and we need more data
        if (this._underlyingSource?.pull && !this._closed && index >= this._chunks.length) {
          try {
            const result = this._underlyingSource.pull(this._controller!);
            if (result instanceof Promise) {
              await result;
            }
          } catch {
            // Ignore errors
          }
        }

        if (index < this._chunks.length) {
          const value = this._chunks[index++];
          return { done: false, value: value! };
        }

        if (this._closed) {
          return { done: true };
        }

        // Wait a bit and check again
        await new Promise<void>((_resolve) => {
          /* no-op */
        });

        if (index < this._chunks.length) {
          const value = this._chunks[index++];
          return { done: false, value: value! };
        }

        return { done: true };
      },

      releaseLock: () => {
        this._locked = false;
      },

      cancel: async (reason?: unknown): Promise<void> => {
        this._closed = true;
        if (this._underlyingSource?.cancel) {
          try {
            await this._underlyingSource.cancel(reason);
          } catch {
            // Ignore errors
          }
        }
      },
    };
  }

  async cancel(reason?: unknown): Promise<void> {
    this._closed = true;
    if (this._underlyingSource?.cancel) {
      try {
        await this._underlyingSource.cancel(reason);
      } catch {
        // Ignore errors
      }
    }
  }
}
