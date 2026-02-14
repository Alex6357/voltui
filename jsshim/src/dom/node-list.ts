// TODO Not verified
import type { Node } from "./node.js";

export class NodeList {
  readonly #parent: Node;

  constructor(parent: Node) {
    this.#parent = parent;
  }

  get length(): number {
    let count = 0;
    let child = this.#parent.firstChild;
    while (child) {
      count++;
      child = child.nextSibling;
    }
    return count;
  }

  item(index: number): Node | null {
    let i = 0;
    let child = this.#parent.firstChild;
    while (child) {
      if (i === index) return child;
      i++;
      child = child.nextSibling;
    }
    return null;
  }

  *[Symbol.iterator](): Iterator<Node> {
    let child = this.#parent.firstChild;
    while (child) {
      yield child;
      child = child.nextSibling;
    }
  }

  *entries(): IterableIterator<[number, Node]> {
    let i = 0;
    let child = this.#parent.firstChild;
    while (child) {
      yield [i++, child];
      child = child.nextSibling;
    }
  }

  *keys(): IterableIterator<number> {
    let i = 0;
    const len = this.length;
    while (i < len) {
      yield i++;
    }
  }

  *values(): IterableIterator<Node> {
    yield* this;
  }

  forEach(callback: (value: Node, index: number, list: NodeList) => void, thisArg?: unknown): void {
    let i = 0;
    for (const node of this) {
      callback.call(thisArg, node, i++, this);
    }
  }

  [index: number]: Node | undefined;
}
