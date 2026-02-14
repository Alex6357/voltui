import { Node, Text } from "./node.js";
import { DOMException } from "./dom-exception.js";
import { NodeType } from "../constants.js";
import { CSSStyleDeclaration, DOMTokenList } from "./style.js";
import { allocNodeId } from "../node-id-allocator.js";
import { commandEncoder } from "../command-encoder.js";

export type InsertPosition = "beforebegin" | "afterbegin" | "beforeend" | "afterend";

export class Attr {
  readonly namespaceURI: string | null = null;
  readonly prefix: string | null = null;
  readonly localName: string;
  readonly name: string;
  #value: string;
  #ownerElement: Element | null = null;

  constructor(name: string, value = "", namespaceURI: string | null = null) {
    this.localName = name.toLowerCase();
    this.name = name;
    this.#value = value;
    this.namespaceURI = namespaceURI;
  }

  get value(): string {
    return this.#value;
  }

  set value(val: string) {
    this.#value = val;
    if (this.#ownerElement) {
      this.#ownerElement.setAttribute(this.name, val);
    }
  }

  get ownerElement(): Element | null {
    return this.#ownerElement;
  }

  _setOwnerElement(element: Element | null): void {
    this.#ownerElement = element;
  }

  _setValue(val: string): void {
    this.#value = val;
  }
}

export class NamedNodeMap {
  #element: Element;
  #attributes = new Map<string, Attr>();

  constructor(element: Element) {
    this.#element = element;
  }

  get length(): number {
    return this.#attributes.size;
  }

  item(index: number): Attr | null {
    return Array.from(this.#attributes.values())[index] ?? null;
  }

  getNamedItem(name: string): Attr | null {
    return this.#attributes.get(name.toLowerCase()) ?? null;
  }

  getNamedItemNS(namespace: string | null, localName: string): Attr | null {
    void namespace;
    return this.getNamedItem(localName);
  }

  setNamedItem(attr: Attr): Attr | null {
    const old = this.#attributes.get(attr.localName);
    attr._setOwnerElement(this.#element);
    this.#attributes.set(attr.localName, attr);
    this.#element.setAttribute(attr.name, attr.value);
    return old ?? null;
  }

  setNamedItemNS(attr: Attr): Attr | null {
    return this.setNamedItem(attr);
  }

  removeNamedItem(name: string): Attr {
    const attr = this.#attributes.get(name.toLowerCase());
    if (!attr) {
      throw new DOMException(`Attribute "${name}" not found`, "NotFoundError");
    }
    this.#attributes.delete(name.toLowerCase());
    attr._setOwnerElement(null);
    this.#element.removeAttribute(name);
    return attr;
  }

  removeNamedItemNS(namespace: string | null, localName: string): Attr {
    void namespace;
    return this.removeNamedItem(localName);
  }

  *[Symbol.iterator](): Iterator<Attr> {
    for (const attr of this.#attributes.values()) {
      yield attr;
    }
  }

  _setAttribute(name: string, value: string): void {
    const lowerName = name.toLowerCase();
    let attr = this.#attributes.get(lowerName);
    if (attr) {
      attr._setValue(value);
    } else {
      attr = new Attr(name, value);
      attr._setOwnerElement(this.#element);
      this.#attributes.set(lowerName, attr);
    }
  }

  _getAttribute(name: string): string | null {
    return this.#attributes.get(name.toLowerCase())?.value ?? null;
  }

  _hasAttribute(name: string): boolean {
    return this.#attributes.has(name.toLowerCase());
  }

  _removeAttribute(name: string): void {
    const attr = this.#attributes.get(name.toLowerCase());
    if (attr) {
      attr._setOwnerElement(null);
      this.#attributes.delete(name.toLowerCase());
    }
  }
}

export class DOMRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;

  constructor(x = 0, y = 0, width = 0, height = 0) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }

  get top(): number {
    return this.height >= 0 ? this.y : this.y + this.height;
  }

  get right(): number {
    return this.width >= 0 ? this.x + this.width : this.x;
  }

  get bottom(): number {
    return this.height >= 0 ? this.y + this.height : this.y;
  }

  get left(): number {
    return this.width >= 0 ? this.x : this.x + this.width;
  }

  toJSON(): {
    x: number;
    y: number;
    width: number;
    height: number;
    top: number;
    right: number;
    bottom: number;
    left: number;
  } {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
      top: this.top,
      right: this.right,
      bottom: this.bottom,
      left: this.left,
    };
  }
}

export class HTMLCollection {
  #parent: Element;

  constructor(parent: Element) {
    this.#parent = parent;
  }

  get length(): number {
    let count = 0;
    let child = this.#parent.firstChild;
    while (child) {
      if (child.nodeType === NodeType.ELEMENT_NODE) {
        count++;
      }
      child = child.nextSibling;
    }
    return count;
  }

  item(index: number): Element | null {
    let i = 0;
    let child = this.#parent.firstChild;
    while (child) {
      if (child.nodeType === NodeType.ELEMENT_NODE) {
        if (i === index) return child as Element;
        i++;
      }
      child = child.nextSibling;
    }
    return null;
  }

  namedItem(name: string): Element | null {
    for (const el of this) {
      if (el.id === name || el.getAttribute("name") === name) {
        return el;
      }
    }
    return null;
  }

  *[Symbol.iterator](): Iterator<Element> {
    let child = this.#parent.firstChild;
    while (child) {
      if (child.nodeType === NodeType.ELEMENT_NODE) {
        yield child as Element;
      }
      child = child.nextSibling;
    }
  }

  [index: number]: Element | undefined;
}

export class Element extends Node {
  readonly #tagName: string;
  readonly #localName: string;
  readonly #namespaceURI: string | null = null;
  readonly #prefix: string | null = null;

  #attributes: NamedNodeMap;
  #classList: DOMTokenList;
  #style: CSSStyleDeclaration;
  #children: HTMLCollection;

  #scrollLeft = 0;
  #scrollTop = 0;

  constructor(tagName: string, nodeId?: number) {
    super(nodeId ?? allocNodeId());
    this.#localName = tagName.toLowerCase();
    this.#tagName = tagName.toUpperCase();

    this.#attributes = new NamedNodeMap(this);
    this.#classList = new DOMTokenList(this);
    this.#style = CSSStyleDeclaration.create(this);
    this.#children = new HTMLCollection(this);
  }

  get nodeType(): number {
    return NodeType.ELEMENT_NODE;
  }

  get nodeName(): string {
    return this.#tagName;
  }

  get nodeValue(): string | null {
    return null;
  }

  set nodeValue(_value: string | null) {}

  get textContent(): string | null {
    let text = "";
    for (const child of this.childNodes) {
      if (child.nodeType === NodeType.TEXT_NODE) {
        text += (child as unknown as Text).data;
      } else if (child.nodeType === NodeType.ELEMENT_NODE) {
        text += child.textContent ?? "";
      }
    }
    return text;
  }

  set textContent(value: string | null) {
    while (this.firstChild) {
      this.removeChild(this.firstChild);
    }
    if (value) {
      this.appendChild(new Text(value) as unknown as Node);
    }
  }

  get tagName(): string {
    return this.#tagName;
  }

  get localName(): string {
    return this.#localName;
  }

  get namespaceURI(): string | null {
    return this.#namespaceURI;
  }

  get prefix(): string | null {
    return this.#prefix;
  }

  get id(): string {
    return this.getAttribute("id") ?? "";
  }

  set id(value: string) {
    this.setAttribute("id", value);
  }

  get className(): string {
    return this.#classList.value;
  }

  set className(value: string) {
    this.#classList._syncFromString(value);
    this.#attributes._setAttribute("class", value);
  }

  get classList(): DOMTokenList {
    return this.#classList;
  }

  get style(): CSSStyleDeclaration {
    return this.#style;
  }

  get attributes(): NamedNodeMap {
    return this.#attributes;
  }

  get children(): HTMLCollection {
    return this.#children;
  }

  get childElementCount(): number {
    return this.#children.length;
  }

  get firstElementChild(): Element | null {
    return this.#children.item(0);
  }

  get lastElementChild(): Element | null {
    return this.#children.item(this.#children.length - 1);
  }

  get previousElementSibling(): Element | null {
    let sibling = this.previousSibling;
    while (sibling) {
      if (sibling.nodeType === NodeType.ELEMENT_NODE) {
        return sibling as Element;
      }
      sibling = sibling.previousSibling;
    }
    return null;
  }

  get nextElementSibling(): Element | null {
    let sibling = this.nextSibling;
    while (sibling) {
      if (sibling.nodeType === NodeType.ELEMENT_NODE) {
        return sibling as Element;
      }
      sibling = sibling.nextSibling;
    }
    return null;
  }

  get innerHTML(): string {
    let html = "";
    for (const child of this.childNodes) {
      if (child.nodeType === NodeType.ELEMENT_NODE) {
        html += (child as Element).outerHTML;
      } else if (child.nodeType === NodeType.TEXT_NODE) {
        html += this.#escapeHtml((child as unknown as Text).data);
      } else if (child.nodeType === NodeType.COMMENT_NODE) {
        html += `<!--${(child as unknown as { data: string }).data}-->`;
      }
    }
    return html;
  }

  set innerHTML(value: string) {
    while (this.firstChild) {
      this.removeChild(this.firstChild);
    }

    if (!value) return;

    this.appendChild(new Text(value) as unknown as Node);
  }

  get outerHTML(): string {
    const attrs: string[] = [];
    for (const attr of this.#attributes) {
      attrs.push(` ${attr.name}="${this.#escapeHtml(attr.value)}"`);
    }

    if (this.#isVoidElement()) {
      return `<${this.#localName}${attrs.join("")}>`;
    }

    return `<${this.#localName}${attrs.join("")}>${this.innerHTML}</${this.#localName}>`;
  }

  getAttribute(name: string): string | null {
    const lowerName = name.toLowerCase();
    if (lowerName === "class") {
      return this.#classList.value || null;
    }
    if (lowerName === "style") {
      return this.#style.cssText || null;
    }
    return this.#attributes._getAttribute(name);
  }

  setAttribute(name: string, value: string): void {
    const strValue = String(value);
    const lowerName = name.toLowerCase();

    if (lowerName === "class") {
      this.#classList._syncFromString(strValue);
    } else if (lowerName === "style") {
      this.#style.cssText = strValue;
    }

    this.#attributes._setAttribute(name, strValue);

    commandEncoder.setAttribute(this.nodeId, name, strValue);
  }

  removeAttribute(name: string): void {
    const lowerName = name.toLowerCase();

    if (lowerName === "class") {
      this.#classList._syncFromString("");
    } else if (lowerName === "style") {
      this.#style.cssText = "";
    }

    this.#attributes._removeAttribute(name);
  }

  hasAttribute(name: string): boolean {
    const lowerName = name.toLowerCase();
    if (lowerName === "class") {
      return this.#classList.length > 0;
    }
    if (lowerName === "style") {
      return this.#style.length > 0;
    }
    return this.#attributes._hasAttribute(name);
  }

  hasAttributes(): boolean {
    return this.#attributes.length > 0;
  }

  toggleAttribute(qualifiedName: string, force?: boolean): boolean {
    const has = this.hasAttribute(qualifiedName);
    if (force === undefined) {
      if (has) {
        this.removeAttribute(qualifiedName);
        return false;
      } else {
        this.setAttribute(qualifiedName, "");
        return true;
      }
    } else {
      if (force) {
        if (!has) this.setAttribute(qualifiedName, "");
        return true;
      } else {
        if (has) this.removeAttribute(qualifiedName);
        return false;
      }
    }
  }

  getAttributeNS(namespace: string | null, localName: string): string | null {
    void namespace;
    return this.getAttribute(localName);
  }

  setAttributeNS(namespace: string | null, qualifiedName: string, value: string): void {
    void namespace;
    this.setAttribute(qualifiedName, value);
  }

  removeAttributeNS(namespace: string | null, localName: string): void {
    void namespace;
    this.removeAttribute(localName);
  }

  hasAttributeNS(namespace: string | null, localName: string): boolean {
    void namespace;
    return this.hasAttribute(localName);
  }

  matches(selectors: string): boolean {
    const selector = selectors.trim();

    if (selector.startsWith("#")) {
      return this.id === selector.slice(1);
    }
    if (selector.startsWith(".")) {
      return this.#classList.contains(selector.slice(1));
    }
    if (selector.includes("[")) {
      const match = selector.match(/^\[(\w+)(?:=("?)([^"\]]*)\2)?\]$/);
      if (match) {
        const [, attr, , value] = match;
        if (value === undefined) {
          return this.hasAttribute(attr!);
        }
        return this.getAttribute(attr!) === value;
      }
    }

    return this.#localName === selector.toLowerCase();
  }

  closest(selectors: string): Element | null {
    let el: Element | null = this;
    while (el) {
      if (el.matches(selectors)) return el;
      el = el.parentElement;
    }
    return null;
  }

  querySelector(selectors: string): Element | null {
    for (const el of this.querySelectorAll(selectors)) {
      return el;
    }
    return null;
  }

  *querySelectorAll(selectors: string): Generator<Element> {
    for (const child of this.#children) {
      if (child.matches(selectors)) yield child;
      yield* child.querySelectorAll(selectors);
    }
  }

  getElementsByTagName(qualifiedName: string): HTMLCollection {
    const result: Element[] = [];
    const search = qualifiedName.toLowerCase();

    const collect = (el: Element) => {
      if (search === "*" || el.localName === search) {
        result.push(el);
      }
      for (const child of (el as unknown as { children: HTMLCollection }).children) {
        collect(child);
      }
    };

    for (const child of this.#children) {
      collect(child);
    }

    return createHTMLCollectionFromArray(result);
  }

  getElementsByClassName(classNames: string): HTMLCollection {
    const classes = classNames.trim().split(/\s+/);
    const result: Element[] = [];

    const collect = (el: Element) => {
      if (classes.every((c) => el.classList.contains(c))) {
        result.push(el);
      }
      for (const child of (el as unknown as { children: HTMLCollection }).children) {
        collect(child);
      }
    };

    for (const child of this.#children) {
      collect(child);
    }

    return createHTMLCollectionFromArray(result);
  }

  insertAdjacentElement(where: InsertPosition, element: Element): Element | null {
    switch (where) {
      case "beforebegin":
        this.parentNode?.insertBefore(element, this);
        break;
      case "afterbegin":
        this.insertBefore(element, this.firstChild);
        break;
      case "beforeend":
        this.appendChild(element);
        break;
      case "afterend":
        this.parentNode?.insertBefore(element, this.nextSibling);
        break;
    }
    return element;
  }

  insertAdjacentHTML(where: InsertPosition, html: string): void {
    const div = new Element("div");
    div.innerHTML = html;
    while (div.firstChild) {
      this.insertAdjacentElement(where, div.firstChild as Element);
    }
  }

  insertAdjacentText(where: InsertPosition, text: string): void {
    this.insertAdjacentElement(where, new Text(text) as unknown as Element);
  }

  get offsetWidth(): number {
    __volt_native.flushCommandBuffer();
    const layout = __volt_native.getLayout(this.nodeId);
    return layout.offsetWidth;
  }

  get offsetHeight(): number {
    __volt_native.flushCommandBuffer();
    const layout = __volt_native.getLayout(this.nodeId);
    return layout.offsetHeight;
  }

  get offsetTop(): number {
    __volt_native.flushCommandBuffer();
    const layout = __volt_native.getLayout(this.nodeId);
    return layout.offsetY;
  }

  get offsetLeft(): number {
    __volt_native.flushCommandBuffer();
    const layout = __volt_native.getLayout(this.nodeId);
    return layout.offsetX;
  }

  get clientWidth(): number {
    __volt_native.flushCommandBuffer();
    const rect = __volt_native.getClientRect(this.nodeId);
    return rect.width;
  }

  get clientHeight(): number {
    __volt_native.flushCommandBuffer();
    const rect = __volt_native.getClientRect(this.nodeId);
    return rect.height;
  }

  get clientTop(): number {
    return 0;
  }

  get clientLeft(): number {
    return 0;
  }

  getBoundingClientRect(): DOMRect {
    __volt_native.flushCommandBuffer();
    const rect = __volt_native.getClientRect(this.nodeId);
    return new DOMRect(rect.x, rect.y, rect.width, rect.height);
  }

  scrollIntoView(arg: boolean | ScrollIntoViewOptions = true): void {
    const options: ScrollIntoViewOptions =
      typeof arg === "boolean" ? { block: arg ? "start" : "end" } : arg;
    void options;
  }

  get scrollLeft(): number {
    return this.#scrollLeft;
  }

  set scrollLeft(value: number) {
    this.#scrollLeft = Math.max(0, value);
  }

  get scrollTop(): number {
    return this.#scrollTop;
  }

  set scrollTop(value: number) {
    this.#scrollTop = Math.max(0, value);
  }

  getHTML(_options?: { serializableShadowRoots?: boolean; shadowRoots?: unknown[] }): string {
    return this.outerHTML;
  }

  setHTML(html: string, _options?: { sanitizer?: unknown }): void {
    this.innerHTML = html;
  }

  cloneNode(deep = false): Element {
    const clone = new Element(this.#localName);

    for (const attr of this.#attributes) {
      clone.setAttribute(attr.name, attr.value);
    }

    clone.#classList._syncFromString(this.#classList.value);
    clone.#style.cssText = this.#style.cssText;

    if (deep) {
      for (const child of this.childNodes) {
        clone.appendChild(child.cloneNode(true));
      }
    }

    return clone;
  }

  protected override _onChildAdded(child: Node, _refChild: Node | null): void {
    commandEncoder.appendChild(this.nodeId, child.nodeId);
  }

  protected override _onChildRemoved(child: Node): void {
    commandEncoder.removeChild(this.nodeId, child.nodeId);
  }

  #escapeHtml(str: string): string {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  #isVoidElement(): boolean {
    const voidElements = new Set([
      "area",
      "base",
      "br",
      "col",
      "embed",
      "hr",
      "img",
      "input",
      "link",
      "meta",
      "param",
      "source",
      "track",
      "wbr",
    ]);
    return voidElements.has(this.#localName);
  }
}

function createHTMLCollectionFromArray(elements: Element[]): HTMLCollection {
  return {
    length: elements.length,
    item: (i: number) => elements[i] ?? null,
    namedItem: (name: string) =>
      elements.find((e) => e.id === name || e.getAttribute("name") === name) ?? null,
    *[Symbol.iterator]() {
      yield* elements;
    },
  } as unknown as HTMLCollection;
}
