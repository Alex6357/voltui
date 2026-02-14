import { EventTarget } from "./event-target.js";
import { Element } from "./element.js";
import { Document, DocumentFragment } from "./document.js";
import { NodeList } from "./node-list.js";
import { DOMException } from "./dom-exception.js";
import { createPrivateSymbol, unmodifiable } from "src/utils.js";

declare module "./node.js" {
  namespace Node {
    export const ELEMENT_NODE = 1;
    export const ATTRIBUTE_NODE = 2;
    export const TEXT_NODE = 3;
    export const CDATA_SECTION_NODE = 4;
    export const PROCESSING_INSTRUCTION_NODE = 7;
    export const COMMENT_NODE = 8;
    export const DOCUMENT_NODE = 9;
    export const DOCUMENT_TYPE_NODE = 10;
    export const DOCUMENT_FRAGMENT_NODE = 11;
  }
  interface Node {
    ELEMENT_NODE: 1;
    ATTRIBUTE_NODE: 2;
    TEXT_NODE: 3;
    CDATA_SECTION_NODE: 4;
    PROCESSING_INSTRUCTION_NODE: 7;
    COMMENT_NODE: 8;
    DOCUMENT_NODE: 9;
    DOCUMENT_TYPE_NODE: 10;
    DOCUMENT_FRAGMENT_NODE: 11;
  }
}

export const kSetOwnerDocument = Symbol("kSetOwnerDocument");
export const kSetParentNode = Symbol("kSetParentNode");
export const kSetConnected = Symbol("kSetConnected");

export const kLocatingNamespacePrefix = Symbol("kLocatingNamespacePrefix");
export const kLocatingNamespace = Symbol("kLocatingNamespace");
export const kCreateSelf = Symbol("kCreateSelf");
export const kEnsurePreInsertValidity = Symbol("kEnsurePreInsertValidity");

export interface GetRootNodeOptions {
  /** @default false */
  composed?: boolean;
}

export abstract class Node extends EventTarget {
  abstract [kCreateSelf](): void; // Implemented in subclasses
  constructor() {
    if (new.target === Node) {
      throw new TypeError("Failed to construct 'Node': Illegal constructor");
    }
    super();
    this[kCreateSelf]();
  }

  // const unsigned short ELEMENT_NODE = 1;
  // const unsigned short ATTRIBUTE_NODE = 2;
  // const unsigned short TEXT_NODE = 3;
  // const unsigned short CDATA_SECTION_NODE = 4;
  // const unsigned short PROCESSING_INSTRUCTION_NODE = 7;
  // const unsigned short COMMENT_NODE = 8;
  // const unsigned short DOCUMENT_NODE = 9;
  // const unsigned short DOCUMENT_TYPE_NODE = 10;
  // const unsigned short DOCUMENT_FRAGMENT_NODE = 11;
  // TODO Make this automatic
  static {
    const constants = {
      ELEMENT_NODE: {
        value: 1,
        ...unmodifiable,
      },
      ATTRIBUTE_NODE: {
        value: 2,
        ...unmodifiable,
      },
      TEXT_NODE: {
        value: 3,
        ...unmodifiable,
      },
      CDATA_SECTION_NODE: {
        value: 4,
        ...unmodifiable,
      },
      PROCESSING_INSTRUCTION_NODE: {
        value: 7,
        ...unmodifiable,
      },
      COMMENT_NODE: {
        value: 8,
        ...unmodifiable,
      },
      DOCUMENT_NODE: {
        value: 9,
        ...unmodifiable,
      },
      DOCUMENT_TYPE_NODE: {
        value: 10,
        ...unmodifiable,
      },
      DOCUMENT_FRAGMENT_NODE: {
        value: 11,
        ...unmodifiable,
      },
    };
    Object.defineProperties(Node, constants);
    Object.defineProperties(Node.prototype, constants);
  }

  // readonly attribute unsigned short nodeType;
  abstract readonly nodeType: number;

  // readonly attribute DOMString nodeName;
  abstract readonly nodeName: string;

  // readonly attribute USVString baseURI;
  abstract readonly baseURI: string;

  // readonly attribute boolean isConnected;
  #isConnected: boolean = false;
  get isConnected(): boolean {
    return this.#isConnected;
  }
  // Setter implemented in static block to allow setting connected state

  // readonly attribute Document? ownerDocument;
  #ownerDocument: Document | null = null;
  get ownerDocument(): Document | null {
    return this.#ownerDocument;
  }
  // Setter implemented in static block to allow setting owner document

  // Node getRootNode(optional GetRootNodeOptions options = {});
  getRootNode(options?: GetRootNodeOptions): Node {
    let node: Node = this;
    while (node) {
      if (node.parentNode) {
        node = node.parentNode;
      } else if (
        options?.composed &&
        node.nodeType === Node.DOCUMENT_FRAGMENT_NODE &&
        // TODO Implement ShadowRoot
        (node as ShadowRoot).host
      ) {
        node = (node as ShadowRoot).host;
      } else {
        return node;
      }
    }
    return node;
  }

  // readonly attribute Node? parentNode;
  #parentNode: Node | null = null;
  get parentNode(): Node | null {
    return this.#parentNode;
  }
  // Setter implemented in static block to allow setting parent node

  // readonly attribute Element? parentElement;
  get parentElement(): Element | null {
    return this.#parentNode?.nodeType === Node.ELEMENT_NODE ? (this.#parentNode as Element) : null;
  }

  // boolean hasChildNodes();
  hasChildNodes(): boolean {
    return this.#firstChild !== null;
  }

  // [SameObject] readonly attribute NodeList childNodes;
  #childNodeList: NodeList | null = null;
  get childNodes(): NodeList {
    if (!this.#childNodeList) {
      this.#childNodeList = new NodeList(this);
    }
    return this.#childNodeList;
  }

  // readonly attribute Node? firstChild;
  #firstChild: Node | null = null;
  get firstChild(): Node | null {
    return this.#firstChild;
  }

  // readonly attribute Node? lastChild;
  #lastChild: Node | null = null;
  get lastChild(): Node | null {
    return this.#lastChild;
  }

  // readonly attribute Node? previousSibling;
  #previousSibling: Node | null = null;
  get previousSibling(): Node | null {
    return this.#previousSibling;
  }

  // readonly attribute Node? nextSibling;
  #nextSibling: Node | null = null;
  get nextSibling(): Node | null {
    return this.#nextSibling;
  }

  // [CEReactions] attribute DOMString? nodeValue;
  abstract nodeValue: string | null;

  // [CEReactions] attribute DOMString? textContent;
  abstract textContent: string | null;

  // [CEReactions] undefined normalize();
  normalize(): void {
    // TODO
  }

  // [CEReactions, NewObject] Node cloneNode(optional boolean subtree = false);
  cloneNode(subtree: boolean = false): Node {
    if (this.nodeType === Node.DOCUMENT_FRAGMENT_NODE && (this as ShadowRoot).host !== undefined)
      throw new DOMException("Cloning is not supported for shadow root.", "NOT_SUPPORTED_ERR");
    // TODO
    return this;
  }

  // boolean isEqualNode(Node? otherNode);
  abstract isEqualNode(otherNode: Node | null): boolean;

  // const unsigned short DOCUMENT_POSITION_DISCONNECTED = 0x01;
  // const unsigned short DOCUMENT_POSITION_PRECEDING = 0x02;
  // const unsigned short DOCUMENT_POSITION_FOLLOWING = 0x04;
  // const unsigned short DOCUMENT_POSITION_CONTAINS = 0x08;
  // const unsigned short DOCUMENT_POSITION_CONTAINED_BY = 0x10;
  // const unsigned short DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC = 0x20;
  static {
    const constants = {
      DOCUMENT_POSITION_DISCONNECTED: {
        value: 0x01,
        ...unmodifiable,
      },
      DOCUMENT_POSITION_PRECEDING: {
        value: 0x02,
        ...unmodifiable,
      },
      DOCUMENT_POSITION_FOLLOWING: {
        value: 0x04,
        ...unmodifiable,
      },
      DOCUMENT_POSITION_CONTAINS: {
        value: 0x08,
        ...unmodifiable,
      },
      DOCUMENT_POSITION_CONTAINED_BY: {
        value: 0x10,
        ...unmodifiable,
      },
      DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC: {
        value: 0x20,
        ...unmodifiable,
      },
    };

    Object.defineProperties(Node, constants);
    Object.defineProperties(Node.prototype, constants);
  }

  // unsigned short compareDocumentPosition(Node other);
  // VOLT_NOTE: Attr is not implemented, all relative APIs are borken
  compareDocumentPosition(other: Node): number {
    // TODO
    return 0;
  }

  // boolean contains(Node? other);
  contains(other: Node | null): boolean {
    if (!other) return false;
    if (other === this) return true;

    let parent: Node | null = other.parentNode;
    while (parent) {
      if (parent === this) return true;
      parent = parent.parentNode;
    }
    return false;
  }

  // DOMString? lookupPrefix(DOMString? namespace);
  lookupPrefix(namespace: string | null): string | null {
    if (!namespace) return null;
    return this[kLocatingNamespacePrefix](namespace);
  }

  // locate a namespace prefix Otherwise
  [kLocatingNamespacePrefix](namespace: string): string | null {
    if (!this.parentElement) return null;
    return this.parentElement[kLocatingNamespacePrefix](namespace);
  }

  // DOMString? lookupNamespaceURI(DOMString? prefix);
  lookupNamespaceURI(prefix: string | null): string | null {
    if (!prefix) prefix = null;
    return this[kLocatingNamespace](prefix);
  }

  // locate a namespace Otherwise
  [kLocatingNamespace](prefix: string | null): string | null {
    if (!this.parentElement) return null;
    return this.parentElement[kLocatingNamespace](prefix);
  }

  // boolean isDefaultNamespace(DOMString? namespace);
  isDefaultNamespace(namespace: string | null) {
    if (!namespace) namespace = null;
    const isDefaultNamespace = this[kLocatingNamespace](null);
    return isDefaultNamespace === namespace;
  }

  // [CEReactions] Node insertBefore(Node node, Node? child);
  insertBefore<T extends Node>(node: T, child: Node | null): T {
    // ensure pre-insert validity
    if (
      !(
        this.nodeType === Node.DOCUMENT_NODE ||
        this.nodeType === Node.DOCUMENT_FRAGMENT_NODE ||
        this.nodeType === Node.ELEMENT_NODE
      )
    )
      throw new DOMException("Hierarchy request error", "HIERARCHY_REQUEST_ERR");
    // TODO Make all these error messages more specific

    for (
      let current = node;
      current;
      current = current.parentNode || (current as ShadowRoot).host
    ) {
      if (current === child) {
        throw new DOMException("Hierarchy request error", "HIERARCHY_REQUEST_ERR");
      }
    }

    if (child && child.parentNode !== this) throw new DOMException("Not found", "NOT_FOUND_ERR");

    if (
      !(
        node.nodeType === Node.ELEMENT_NODE ||
        node.nodeType === Node.TEXT_NODE ||
        node.nodeType === Node.PROCESSING_INSTRUCTION_NODE ||
        node.nodeType === Node.COMMENT_NODE ||
        node.nodeType === Node.DOCUMENT_FRAGMENT_NODE ||
        node.nodeType === Node.DOCUMENT_TYPE_NODE
      )
    ) {
      throw new DOMException("Hierarchy request error", "HIERARCHY_REQUEST_ERR");
    }

    if (
      (node.nodeType === Node.TEXT_NODE && this.nodeType === Node.DOCUMENT_NODE) ||
      (node.nodeType === Node.DOCUMENT_TYPE_NODE && this.nodeType !== Node.DOCUMENT_NODE)
    ) {
      throw new DOMException("Hierarchy request error", "HIERARCHY_REQUEST_ERR");
    }

    if (
      this.nodeType === Node.DOCUMENT_NODE &&
      node.nodeType !== Node.TEXT_NODE &&
      node.nodeType !== Node.COMMENT_NODE &&
      node.nodeType !== Node.PROCESSING_INSTRUCTION_NODE &&
      (node as DocumentFragment | Element | DocumentType)[kEnsurePreInsertValidity]()
    )
      throw new DOMException("Hierarchy request error", "HIERARCHY_REQUEST_ERR");

    // If child is node, then set child to node’s next sibling.
    if (child === node) {
      child = node.nextSibling;
    }

    // Insert node into parent before child.
    this.#insertBefore(node, child);

    // Return node.
    return node;
  }

  // [CEReactions] Node appendChild(Node node);
  appendChild<T extends Node>(node: T): T {
    return this.insertBefore(node, null);
  }

  // [CEReactions] Node replaceChild(Node node, Node child);
  // [CEReactions] Node removeChild(Node child);

  removeChild<T extends Node>(child: T): T {
    if (child.parentNode !== this) {
      throw new DOMException("Node is not a child of this node", "NotFoundError");
    }

    if (child.#previousSibling) {
      child.#previousSibling.#nextSibling = child.#nextSibling;
    } else {
      this.#firstChild = child.#nextSibling;
    }

    if (child.#nextSibling) {
      child.#nextSibling.#previousSibling = child.#previousSibling;
    } else {
      this.#lastChild = child.#previousSibling;
    }

    child.#parentNode = null;
    child.#previousSibling = null;
    child.#nextSibling = null;

    this._onChildRemoved(child);

    return child;
  }

  replaceChild<T extends Node>(newChild: T, oldChild: Node): T {
    if (oldChild.parentNode !== this) {
      throw new DOMException("Node is not a child of this node", "NotFoundError");
    }

    if (newChild === oldChild) {
      return newChild;
    }

    this.insertBefore(newChild, oldChild);
    this.removeChild(oldChild);

    return newChild;
  }

  replaceChildren(...nodes: (Node | string)[]): void {
    while (this.#firstChild) {
      this.removeChild(this.#firstChild);
    }
    for (const node of nodes) {
      if (typeof node === "string") {
        this.appendChild(new Text(node) as unknown as Node);
      } else {
        this.appendChild(node);
      }
    }
  }

  prepend(...nodes: (Node | string)[]): void {
    const first = this.#firstChild;
    for (const node of nodes) {
      if (typeof node === "string") {
        this.insertBefore(new Text(node) as unknown as Node, first);
      } else {
        this.insertBefore(node, first);
      }
    }
  }

  append(...nodes: (Node | string)[]): void {
    for (const node of nodes) {
      if (typeof node === "string") {
        this.appendChild(new Text(node) as unknown as Node);
      } else {
        this.appendChild(node);
      }
    }
  }

  before(...nodes: (Node | string)[]): void {
    if (!this.#parentNode) return;
    for (const node of nodes) {
      if (typeof node === "string") {
        this.#parentNode.insertBefore(new Text(node) as unknown as Node, this);
      } else {
        this.#parentNode.insertBefore(node, this);
      }
    }
  }

  after(...nodes: (Node | string)[]): void {
    if (!this.#parentNode) return;
    for (const node of nodes.toReversed()) {
      if (typeof node === "string") {
        this.#parentNode.insertBefore(new Text(node) as unknown as Node, this.#nextSibling);
      } else {
        this.#parentNode.insertBefore(node, this.#nextSibling);
      }
    }
  }

  remove(): void {
    if (this.#parentNode) {
      this.#parentNode.removeChild(this);
    }
  }

  protected _onChildAdded(_child: Node, _refChild: Node | null): void {}

  protected _onChildRemoved(_child: Node): void {}

  #getPath(): Node[] {
    const path: Node[] = [];
    let node: Node | null = this;
    while (node) {
      path.unshift(node);
      node = node.parentNode;
    }
    return path;
  }

  protected get _firstChild(): Node | null {
    return this.#firstChild;
  }
  protected get _lastChild(): Node | null {
    return this.#lastChild;
  }
}

export class Text extends Node {
  #data: string;

  constructor(data = "", nodeId?: number) {
    super(nodeId);
    this.#data = String(data);
  }

  get nodeType(): number {
    return Node.TEXT_NODE;
  }

  get nodeName(): string {
    return "#text";
  }

  get data(): string {
    return this.#data;
  }

  set data(value: string) {
    this.#data = String(value);
  }

  get nodeValue(): string | null {
    return this.#data;
  }

  set nodeValue(value: string | null) {
    this.data = value ?? "";
  }

  get textContent(): string | null {
    return this.#data;
  }

  set textContent(value: string | null) {
    this.data = value ?? "";
  }

  get length(): number {
    return this.#data.length;
  }

  substringData(offset: number, count: number): string {
    return this.#data.substring(offset, offset + count);
  }

  appendData(data: string): void {
    this.data += data;
  }

  insertData(offset: number, data: string): void {
    this.data = this.#data.slice(0, offset) + data + this.#data.slice(offset);
  }

  deleteData(offset: number, count: number): void {
    this.data = this.#data.slice(0, offset) + this.#data.slice(offset + count);
  }

  replaceData(offset: number, count: number, data: string): void {
    this.data = this.#data.slice(0, offset) + data + this.#data.slice(offset + count);
  }

  cloneNode(): Text {
    return new Text(this.#data);
  }

  splitText(offset: number): Text {
    const newText = this.substringData(offset, this.length - offset);
    this.deleteData(offset, this.length - offset);
    const newNode = new Text(newText);
    if (this.parentNode) {
      this.parentNode.insertBefore(newNode, this.nextSibling);
    }
    return newNode;
  }
}

export class Comment extends Node {
  #data: string;

  constructor(data = "", nodeId?: number) {
    super(nodeId);
    this.#data = String(data);
  }

  get nodeType(): number {
    return Node.COMMENT_NODE;
  }

  get nodeName(): string {
    return "#comment";
  }

  get data(): string {
    return this.#data;
  }

  set data(value: string) {
    this.#data = String(value);
  }

  get nodeValue(): string | null {
    return this.#data;
  }

  set nodeValue(value: string | null) {
    this.data = value ?? "";
  }

  get textContent(): string | null {
    return this.#data;
  }

  set textContent(value: string | null) {
    this.data = value ?? "";
  }

  cloneNode(): Comment {
    return new Comment(this.#data);
  }
}

export class CDATASection extends Text {
  constructor(data?: string) {
    super(data ?? "");
    throw new DOMException("CDATA sections are not supported", "NotSupportedError");
  }

  get nodeType(): number {
    return Node.CDATA_SECTION_NODE;
  }

  get nodeName(): string {
    return "#cdata-section";
  }
}

export class ProcessingInstruction extends Node {
  #target: string;
  #data: string;

  constructor(target: string, data: string) {
    super();
    this.#target = target;
    this.#data = data;
  }

  get nodeType(): number {
    return Node.PROCESSING_INSTRUCTION_NODE;
  }

  get nodeName(): string {
    return this.#target;
  }

  get target(): string {
    return this.#target;
  }

  get data(): string {
    return this.#data;
  }

  set data(value: string) {
    this.#data = value;
  }

  get nodeValue(): string | null {
    return this.#data;
  }

  set nodeValue(value: string | null) {
    this.data = value ?? "";
  }

  get textContent(): string | null {
    return this.#data;
  }

  set textContent(value: string | null) {
    this.data = value ?? "";
  }

  cloneNode(): ProcessingInstruction {
    return new ProcessingInstruction(this.#target, this.#data);
  }
}
