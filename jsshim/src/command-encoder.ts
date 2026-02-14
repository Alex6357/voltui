/**
 * Core Command Encoder
 *
 * Binary protocol for DOM operations.
 * Format: [OpCode: u8] [Payload...]
 */

import { allocNodeId, ReservedNodeIds } from "./node-id-allocator.js";

/**
 * Operation Codes
 */
export const OpCode = {
  // Node operations (0x01-0x0F)
  CREATE_ELEMENT: 0x01,
  CREATE_TEXT: 0x02,
  CREATE_COMMENT: 0x03,
  CREATE_DOCUMENT_FRAGMENT: 0x04,
  CLONE_NODE: 0x05,

  // Tree operations (0x10-0x1F)
  APPEND_CHILD: 0x10,
  REMOVE_CHILD: 0x11,
  INSERT_BEFORE: 0x12,
  REPLACE_CHILD: 0x13,
  REMOVE_ALL_CHILDREN: 0x14,

  // Attribute operations (0x20-0x2F)
  SET_ATTRIBUTE: 0x20,
  REMOVE_ATTRIBUTE: 0x21,
  TOGGLE_ATTRIBUTE: 0x22,

  // Style operations (0x30-0x3F)
  SET_STYLE_PROPERTY: 0x30,
  REMOVE_STYLE_PROPERTY: 0x31,
  SET_STYLE_CSS_TEXT: 0x32,

  // Class operations (0x40-0x4F)
  ADD_CLASS: 0x40,
  REMOVE_CLASS: 0x41,
  TOGGLE_CLASS: 0x42,
  REPLACE_CLASS: 0x43,

  // Content operations (0x50-0x5F)
  SET_TEXT_CONTENT: 0x50,
  SET_INNER_HTML: 0x51,
  SET_NODE_VALUE: 0x52,

  // Event operations (0x60-0x6F)
  ADD_EVENT_LISTENER: 0x60,
  REMOVE_EVENT_LISTENER: 0x61,
  DISPATCH_EVENT: 0x62,

  // String interning (0xF0-0xFF)
  REGISTER_STRING: 0xf0,
  FLUSH: 0xff,
} as const;

// Maximum 1MB command buffer
export const MAX_COMMAND_BUFFER_SIZE = 1024 * 1024;

/**
 * Binary command encoder
 */
class CommandEncoder {
  #buffer = __volt_native.commandBuffer;
  // TODO Maybe align to 8 bytes and use UInt32Array would be better?
  #view = new DataView(this.#buffer);
  #offset = 0;

  constructor() {}

  #ensureCapacity(bytes: number): void {
    if (this.#offset + bytes <= this.#buffer.byteLength) return;

    let newSize = this.#buffer.byteLength * 2;
    while (newSize < this.#offset + bytes) {
      newSize *= 2;
    }
    this.#buffer.resize(newSize);
    this.#view = new DataView(this.#buffer);
  }

  #writeU8(value: number): void {
    this.#ensureCapacity(1);
    this.#view.setUint8(this.#offset, value);
    this.#offset += 1;
  }

  #writeU32(value: number): void {
    this.#ensureCapacity(4);
    this.#view.setUint32(this.#offset, value);
    this.#offset += 4;
  }

  // HACK 2^53 should be enough
  #writeU64(value: number): void {
    this.#ensureCapacity(8);
    this.#view.setUint32(this.#offset, (value / 0x100000000) | 0);
    this.#view.setUint32(this.#offset + 4, value >>> 0);
    this.#offset += 8;
  }

  #writeBigInt64(value: bigint): void {
    this.#ensureCapacity(8);
    this.#view.setBigInt64(this.#offset, value);
    this.#offset += 8;
  }

  // TODO I don't know how to optimize string passing, so write to the buffer directly for now
  #writeString(str: string) {
    // TODO implement TextEncoder
    const encoder = new TextEncoder();
    // Cauculate max possible bytes
    const maxBytes = str.length * 3;
    this.#ensureCapacity(this.#offset + 4 + maxBytes);
    const dest = new Uint8Array(this.#view.buffer, this.#offset + 4, maxBytes);
    const { written } = encoder.encodeInto(str, dest);
    this.#view.setUint32(this.#offset, written);
    this.#offset += 4 + written;
  }

  createElement(tagName: string, nodeId?: number): number {
    const actualNodeId = nodeId ?? allocNodeId();
    this.#writeU8(OpCode.CREATE_ELEMENT);
    this.#writeU64(actualNodeId);
    this.#writeString(tagName.toLowerCase());
    return actualNodeId;
  }

  createTextNode(data: string): number {
    const nodeId = allocNodeId();
    this.#writeU8(OpCode.CREATE_TEXT);
    this.#writeU64(nodeId);
    this.#writeString(data);
    return nodeId;
  }

  createComment(data: string): number {
    const nodeId = allocNodeId();
    this.#writeU8(OpCode.CREATE_COMMENT);
    this.#writeU64(nodeId);
    this.#writeString(data);
    return nodeId;
  }

  createDocumentFragment(): number {
    const nodeId = allocNodeId();
    this.#writeU8(OpCode.CREATE_DOCUMENT_FRAGMENT);
    this.#writeU64(nodeId);
    return nodeId;
  }

  appendChild(parentId: number, childId: number): void {
    this.#writeU8(OpCode.APPEND_CHILD);
    this.#writeU64(parentId);
    this.#writeU64(childId);
  }

  removeChild(parentId: number, childId: number): void {
    this.#writeU8(OpCode.REMOVE_CHILD);
    this.#writeU64(parentId);
    this.#writeU64(childId);
  }

  insertBefore(parentId: number, childId: number, refId: number | null): void {
    this.#writeU8(OpCode.INSERT_BEFORE);
    this.#writeU64(parentId);
    this.#writeU64(childId);
    refId ? this.#writeU32(refId) : this.#writeBigInt64(ReservedNodeIds.NULL_NODE_ID);
  }

  replaceChild(parentId: number, newChildId: number, oldChildId: number): void {
    this.#writeU8(OpCode.REPLACE_CHILD);
    this.#writeU32(parentId);
    this.#writeU32(newChildId);
    this.#writeU32(oldChildId);
  }

  setAttribute(nodeId: number, name: string, value: string): void {
    this.#writeU8(OpCode.SET_ATTRIBUTE);
    this.#writeU64(nodeId);
    this.#writeString(name);
    this.#writeString(value);
  }

  removeAttribute(nodeId: number, name: string): void {
    this.#writeU8(OpCode.REMOVE_ATTRIBUTE);
    this.#writeU64(nodeId);
    this.#writeString(name);
  }

  setStyleProperty(nodeId: number, property: string, value: string, priority?: string): void {
    this.#writeU8(OpCode.SET_STYLE_PROPERTY);
    this.#writeU64(nodeId);
    this.#writeString(property);
    this.#writeString(value);
    this.#writeU8(priority === "important" ? 1 : 0);
  }

  removeStyleProperty(nodeId: number, property: string): void {
    this.#writeU8(OpCode.REMOVE_STYLE_PROPERTY);
    this.#writeU64(nodeId);
    this.#writeString(property);
  }

  addClass(nodeId: number, className: string): void {
    this.#writeU8(OpCode.ADD_CLASS);
    this.#writeU64(nodeId);
    this.#writeString(className);
  }

  removeClass(nodeId: number, className: string): void {
    this.#writeU8(OpCode.REMOVE_CLASS);
    this.#writeU64(nodeId);
    this.#writeString(className);
  }

  toggleClass(nodeId: number, className: string, force?: boolean): void {
    this.#writeU8(OpCode.TOGGLE_CLASS);
    this.#writeU64(nodeId);
    this.#writeString(className);
    this.#writeU8(force === undefined ? 2 : force ? 1 : 0);
  }

  setTextContent(nodeId: number, data: string): void {
    this.#writeU8(OpCode.SET_TEXT_CONTENT);
    this.#writeU64(nodeId);
    this.#writeString(data);
  }

  setNodeValue(nodeId: number, value: string): void {
    this.#writeU8(OpCode.SET_NODE_VALUE);
    this.#writeU64(nodeId);
    this.#writeString(value);
  }

  addEventListener(
    nodeId: number,
    type: string,
    capture: boolean,
    passive: boolean,
    once: boolean
  ): void {
    this.#writeU8(OpCode.ADD_EVENT_LISTENER);
    this.#writeU64(nodeId);
    this.#writeString(type);
    this.#writeU8((capture ? 1 : 0) | (passive ? 2 : 0) | (once ? 4 : 0));
  }

  removeEventListener(nodeId: number, type: string, capture: boolean): void {
    this.#writeU8(OpCode.REMOVE_EVENT_LISTENER);
    this.#writeU64(nodeId);
    this.#writeString(type);
    this.#writeU8(capture ? 1 : 0);
  }

  get hasCommands(): boolean {
    return this.#offset > 0;
  }

  get length(): number {
    return this.#offset;
  }

  clean(): void {
    this.#offset = 0;
  }
}

// Initialize commandBuffer
// 16KB command buffer with max size of 1MB
__volt_native.commandBuffer = new ArrayBuffer(16 * 1024, {
  maxByteLength: MAX_COMMAND_BUFFER_SIZE,
});

// Global encoder instance
export const commandEncoder: any = new CommandEncoder();
