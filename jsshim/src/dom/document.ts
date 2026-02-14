import { Node, Text, Comment, ProcessingInstruction } from "./node.js";
import { DOMException } from "./dom-exception.js";
import { NodeList } from "./node-list.js";
import { NodeType } from "../constants.js";
import { Element, HTMLCollection } from "./element.js";
import {
  HTMLHtmlElement,
  HTMLHeadElement,
  HTMLBodyElement,
  HTMLDivElement,
  HTMLSpanElement,
  HTMLParagraphElement,
  HTMLHeadingElement,
  HTMLUListElement,
  HTMLOListElement,
  HTMLLIElement,
  HTMLAnchorElement,
  HTMLImageElement,
  HTMLFormElement,
  HTMLInputElement,
  HTMLTextAreaElement,
  HTMLSelectElement,
  HTMLOptionElement,
  HTMLLabelElement,
  HTMLButtonElement,
  HTMLCanvasElement,
  HTMLScriptElement,
  HTMLStyleElement,
  HTMLTemplateElement,
} from "./html-elements.js";
import { commandEncoder } from "../command-encoder.js";

export interface ElementCreationOptions {
  is?: string;
}

export class DocumentFragment extends Node {
  constructor() {
    super(-1);
  }

  get nodeType(): number {
    return NodeType.DOCUMENT_FRAGMENT_NODE;
  }

  get nodeName(): string {
    return "#document-fragment";
  }

  get nodeValue(): string | null {
    return null;
  }

  set nodeValue(_value: string | null) {}

  get textContent(): string | null {
    let text = "";
    for (const child of this.childNodes) {
      text += child.textContent ?? "";
    }
    return text || null;
  }

  set textContent(value: string | null) {
    while (this.firstChild) {
      this.removeChild(this.firstChild);
    }
    if (value) {
      this.appendChild(new Text(value) as unknown as Node);
    }
  }

  querySelector(selectors: string): Element | null {
    for (const child of this.children()) {
      if (child.matches(selectors)) return child;
      const found = child.querySelector(selectors);
      if (found) return found;
    }
    return null;
  }

  *querySelectorAll(selectors: string): Generator<Element> {
    for (const child of this.children()) {
      if (child.matches(selectors)) yield child;
      yield* child.querySelectorAll(selectors);
    }
  }

  getElementById(elementId: string): Element | null {
    for (const el of this._getAllElements()) {
      if (el.id === elementId) return el;
    }
    return null;
  }

  private *children(): Generator<Element> {
    let child = this.firstChild;
    while (child) {
      if (child.nodeType === NodeType.ELEMENT_NODE) {
        yield child as Element;
      }
      child = child.nextSibling;
    }
  }

  private *_getAllElements(): Generator<Element> {
    for (const child of this.children()) {
      yield child;
      yield* child.querySelectorAll("*");
    }
  }

  cloneNode(deep = false): DocumentFragment {
    const clone = new DocumentFragment();
    if (deep) {
      for (const child of this.childNodes) {
        clone.appendChild(child.cloneNode(true));
      }
    }
    return clone;
  }
}

export class Document extends Node {
  #documentElement: Element | null = null;
  #head: Element | null = null;
  #body: Element | null = null;

  constructor() {
    super(2);
  }

  get nodeType(): number {
    return NodeType.DOCUMENT_NODE;
  }

  get nodeName(): string {
    return "#document";
  }

  get nodeValue(): string | null {
    return null;
  }

  set nodeValue(_value: string | null) {}

  get textContent(): string | null {
    return null;
  }

  set textContent(_value: string | null) {}

  get ownerDocument(): null {
    return null;
  }

  get documentElement(): Element | null {
    return this.#documentElement;
  }

  set documentElement(value: Element | null) {
    this.#documentElement = value;
  }

  get head(): Element | null {
    return this.#head;
  }

  set head(value: Element | null) {
    if (value?.tagName === "HEAD") {
      this.#head = value;
      if (this.#documentElement) {
        const children = Array.from(this.#documentElement.children);
        const oldHead = children.find((el) => el?.tagName === "HEAD");
        if (oldHead) {
          this.#documentElement.removeChild(oldHead as Element);
        }
        this.#documentElement.insertBefore(value, this.#documentElement.firstChild);
      }
    }
  }

  get body(): Element | null {
    return this.#body;
  }

  set body(value: Element | null) {
    if (value?.tagName === "BODY") {
      this.#body = value;
      if (this.#documentElement) {
        const children = Array.from(this.#documentElement.children);
        const oldBody = children.find((el) => el?.tagName === "BODY");
        if (oldBody) {
          this.#documentElement.removeChild(oldBody as Element);
        }
        this.#documentElement.appendChild(value);
      }
    }
  }

  get URL(): string {
    return "about:blank";
  }

  get documentURI(): string {
    return this.URL;
  }

  get characterSet(): string {
    return "UTF-8";
  }

  get charset(): string {
    return this.characterSet;
  }

  get inputEncoding(): string {
    return this.characterSet;
  }

  get contentType(): string {
    return "text/html";
  }

  get compatMode(): string {
    return "CSS1Compat";
  }

  get doctype(): null {
    return null;
  }

  createElement(localName: string, options?: ElementCreationOptions): Element {
    const normalized = localName.toLowerCase();
    void options;

    let element: Element;
    switch (normalized) {
      case "html":
        element = new HTMLHtmlElement();
        break;
      case "head":
        element = new HTMLHeadElement();
        break;
      case "body":
        element = new HTMLBodyElement();
        break;
      case "div":
        element = new HTMLDivElement();
        break;
      case "span":
        element = new HTMLSpanElement();
        break;
      case "p":
        element = new HTMLParagraphElement();
        break;
      case "a":
        element = new HTMLAnchorElement();
        break;
      case "img":
        element = new HTMLImageElement();
        break;
      case "input":
        element = new HTMLInputElement();
        break;
      case "button":
        element = new HTMLButtonElement();
        break;
      case "textarea":
        element = new HTMLTextAreaElement();
        break;
      case "select":
        element = new HTMLSelectElement();
        break;
      case "option":
        element = new HTMLOptionElement();
        break;
      case "label":
        element = new HTMLLabelElement();
        break;
      case "form":
        element = new HTMLFormElement();
        break;
      case "canvas":
        element = new HTMLCanvasElement();
        break;
      case "script":
        element = new HTMLScriptElement();
        break;
      case "style":
        element = new HTMLStyleElement();
        break;
      case "template":
        element = new HTMLTemplateElement();
        break;
      case "ul":
        element = new HTMLUListElement();
        break;
      case "ol":
        element = new HTMLOListElement();
        break;
      case "li":
        element = new HTMLLIElement();
        break;
      case "h1":
      case "h2":
      case "h3":
      case "h4":
      case "h5":
      case "h6":
        element = new HTMLHeadingElement(normalized);
        break;
      default:
        element = new Element(normalized);
    }
    commandEncoder.createElement(normalized, element.nodeId);

    return element;
  }

  createElementNS(
    namespace: string | null,
    qualifiedName: string,
    options?: ElementCreationOptions
  ): Element {
    void namespace;
    return this.createElement(qualifiedName, options);
  }

  createDocumentFragment(): DocumentFragment {
    return new DocumentFragment();
  }

  createTextNode(data: string): Text {
    return new Text(data);
  }

  createComment(data: string): Comment {
    return new Comment(data);
  }

  createCDATASection(): never {
    throw new DOMException("CDATA sections are not supported", "NotSupportedError");
  }

  createProcessingInstruction(target: string, data: string): ProcessingInstruction {
    return new ProcessingInstruction(target, data);
  }

  getElementById(elementId: string): Element | null {
    if (!this.#documentElement) return null;
    return this._getElementByIdRecursive(this.#documentElement, elementId);
  }

  private _getElementByIdRecursive(element: Element, id: string): Element | null {
    if (element.id === id) return element;
    for (const child of element.children) {
      const found = this._getElementByIdRecursive(child, id);
      if (found) return found;
    }
    return null;
  }

  getElementsByTagName(qualifiedName: string): HTMLCollection {
    if (!this.#documentElement) {
      return createEmptyHTMLCollection();
    }
    return this.#documentElement.getElementsByTagName(qualifiedName);
  }

  getElementsByClassName(classNames: string): HTMLCollection {
    if (!this.#documentElement) {
      return createEmptyHTMLCollection();
    }
    return this.#documentElement.getElementsByClassName(classNames);
  }

  getElementsByName(name: string): NodeList {
    const result: Element[] = [];
    if (!this.#documentElement) return result as unknown as NodeList;

    for (const el of this._getAllElements(this.#documentElement)) {
      if (el.getAttribute("name") === name) {
        result.push(el);
      }
    }
    return result as unknown as NodeList;
  }

  querySelector(selectors: string): Element | null {
    return this.#documentElement?.querySelector(selectors) ?? null;
  }

  querySelectorAll(selectors: string): NodeList {
    const result: Element[] = [];
    if (!this.#documentElement) return result as unknown as NodeList;

    for (const el of this.#documentElement.querySelectorAll(selectors)) {
      result.push(el);
    }
    return result as unknown as NodeList;
  }

  private *_getAllElements(element: Element): Generator<Element> {
    yield element;
    for (const child of element.children) {
      yield* this._getAllElements(child);
    }
  }

  importNode(node: Node, deep = false): Node {
    return node.cloneNode(deep);
  }

  adoptNode(node: Node): Node {
    if (node.parentNode) {
      node.parentNode.removeChild(node);
    }
    return node;
  }

  cloneNode(): Document {
    return new Document();
  }
}

function createEmptyHTMLCollection(): HTMLCollection {
  return {
    length: 0,
    item: () => null,
    namedItem: () => null,
    *[Symbol.iterator]() {},
  } as unknown as HTMLCollection;
}
