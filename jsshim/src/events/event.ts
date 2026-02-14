import { commandEncoder } from "../command-encoder.js";
import { unmodifiable } from "../utils.js";
import type { EventTarget } from "../dom/event-target.js";

declare module "./event.js" {
  namespace Event {
    export const NONE = 0;
    export const CAPTURING_PHASE = 1;
    export const AT_TARGET = 2;
    export const BUBBLING_PHASE = 3;
  }
  interface Event {
    NONE: 0;
    CAPTURING_PHASE: 1;
    AT_TARGET: 2;
    BUBBLING_PHASE: 3;
    readonly isTrusted: boolean;
  }
}

export interface EventInit {
  bubbles?: boolean;
  cancelable?: boolean;
  composed?: boolean;
}

export const kSetTarget = Symbol("kSetTarget");
export const kPropagationStopped = Symbol("kPropagationStopped");
export const kImmediatePropagationStopped = Symbol("kImmediatePropagationStopped");
export const kCanceled = Symbol("kCanceled");
export const kInPassiveListener = Symbol("kInPassiveListener");
export const kPath = Symbol("kPath");
export const kType = Symbol("kType");
export const kBubbles = Symbol("kBubbles");
export const kCancelable = Symbol("kCancelable");
export const kComposed = Symbol("kComposed");
export const kTimeStamp = Symbol("kTimeStamp");
export const kTarget = Symbol("kTarget");
export const kCurrentTarget = Symbol("kCurrentTarget");
export const kEventPhase = Symbol("kEventPhase");

export class Event {
  [kPropagationStopped] = false;
  [kImmediatePropagationStopped] = false;
  [kCanceled] = false;
  [kInPassiveListener] = false;
  [kPath]: {
    invocationTarget: EventTarget;
    rootInClosedTree: boolean;
    slotInClosedTree: boolean;
    rootOfClosedTree: boolean;
  }[] = [];

  // constructor(DOMString type, optional EventInit eventInitDict = {});
  // TODO DOMString
  constructor(type: string, eventInitDict?: EventInit) {
    this[kType] = type;
    this[kBubbles] = eventInitDict?.bubbles ?? false;
    this[kCancelable] = eventInitDict?.cancelable ?? false;
    this[kComposed] = eventInitDict?.composed ?? false;
    this[kTimeStamp] = Date.now();
    commandEncoder.createEvent(this);
  }

  // readonly attribute DOMString type;
  [kType]: string;
  get type() {
    return this[kType];
  }

  // readonly attribute EventTarget? target;
  [kTarget]: EventTarget | null = null;
  get target() {
    return this[kTarget];
  }

  // readonly attribute EventTarget? currentTarget;
  [kCurrentTarget]: EventTarget | null = null;
  get currentTarget() {
    return this[kCurrentTarget];
  }

  // sequence<EventTarget> composedPath();
  // TODO implement this
  composedPath(): EventTarget[] {
    let composedPath: EventTarget[] = [];
    if (this[kPath].length === 0) return composedPath;
    if (this[kTarget]) {
      composedPath.push(this[kTarget]);
    }
    let currentTargetIndex = 0;
    let currentTargetHiddenSubtreeLevel = 0;
    let index = this[kPath].length - 1;
    while (index >= 0) {
      if (this[kPath][index]?.rootOfClosedTree) currentTargetHiddenSubtreeLevel += 1;
      if (this[kPath][index]?.invocationTarget === this[kCurrentTarget]) {
        currentTargetIndex = index;
        break;
      }
      if (this[kPath][index]?.slotInClosedTree) currentTargetHiddenSubtreeLevel -= 1;
      index--;
    }
    let currentHiddenLevel = currentTargetHiddenSubtreeLevel;
    let maxHiddenLevel = currentTargetHiddenSubtreeLevel;
    index = currentTargetIndex -= 1;
    while (index >= 0) {
      if (this[kPath][index]?.rootOfClosedTree) currentHiddenLevel += 1;
      if (currentHiddenLevel <= maxHiddenLevel)
        if (this[kPath][index]?.invocationTarget)
          composedPath = [this[kPath][index]?.invocationTarget!, ...composedPath];
      if (this[kPath][index]?.slotInClosedTree) {
        currentHiddenLevel -= 1;
        if (currentHiddenLevel < maxHiddenLevel) maxHiddenLevel = currentHiddenLevel;
      }
      index--;
    }
    currentHiddenLevel = currentTargetHiddenSubtreeLevel;
    maxHiddenLevel = currentTargetHiddenSubtreeLevel;
    index = currentTargetIndex + 1;
    while (index < this[kPath].length) {
      if (this[kPath][index]?.rootOfClosedTree) currentHiddenLevel += 1;
      if (currentHiddenLevel <= maxHiddenLevel)
        if (this[kPath][index]?.invocationTarget)
          composedPath.push(this[kPath][index]?.invocationTarget!);
      if (this[kPath][index]?.slotInClosedTree) {
        currentHiddenLevel -= 1;
        if (currentHiddenLevel < maxHiddenLevel) maxHiddenLevel = currentHiddenLevel;
      }
      index++;
    }
    return composedPath;
  }

  // const unsigned short NONE = 0;
  // const unsigned short CAPTURING_PHASE = 1;
  // const unsigned short AT_TARGET = 2;
  // const unsigned short BUBBLING_PHASE = 3;
  static {
    const constants = {
      NONE: {
        value: 0,
        ...unmodifiable,
      },
      CAPTURING_PHASE: {
        value: 1,
        ...unmodifiable,
      },
      AT_TARGET: {
        value: 2,
        ...unmodifiable,
      },
      BUBBLING_PHASE: {
        value: 3,
        ...unmodifiable,
      },
    };

    Object.defineProperties(Event, constants);
    Object.defineProperties(Event.prototype, constants);
  }

  // readonly attribute unsigned short eventPhase;
  [kEventPhase]: 0 | 1 | 2 | 3 = Event.NONE;
  get eventPhase(): 0 | 1 | 2 | 3 {
    return this[kEventPhase];
  }

  // undefined stopPropagation();
  stopPropagation(): void {
    this[kPropagationStopped] = true;
  }

  // undefined stopImmediatePropagation();
  stopImmediatePropagation(): void {
    this[kImmediatePropagationStopped] = true;
    this[kPropagationStopped] = true;
  }

  // readonly attribute boolean bubbles;
  [kBubbles]: boolean;
  get bubbles() {
    return this[kBubbles];
  }

  // readonly attribute boolean cancelable;
  [kCancelable]: boolean;
  get cancelable() {
    return this[kCancelable];
  }

  // undefined preventDefault();
  preventDefault(): void {
    // if (!this.#cancelable) {
    //   console.log("Event not cancelable");
    //   return;
    // }
    // if (this.#inPassiveListener) {
    //   console.log("Event in passive listener, preventDefault() ignored");
    //   return;
    // }
    // this.#canceled = true;
    if (this[kCancelable] && !this[kInPassiveListener]) {
      this[kCanceled] = true;
    }
  }

  // readonly attribute boolean defaultPrevented;
  get defaultPrevented() {
    return this[kCanceled];
  }

  // readonly attribute boolean composed;
  [kComposed]: boolean;
  get composed() {
    return this[kComposed];
  }

  // [LegacyUnforgeable] readonly attribute boolean isTrusted;
  #isTrusted: boolean = false;
  static {
    Object.defineProperty(Event.prototype, "isTrusted", {
      get() {
        return this.#isTrusted;
      },
      configurable: false,
      enumerable: true,
    });
  }

  // readonly attribute DOMHighResTimeStamp timeStamp;
  [kTimeStamp]: number;
  get timeStamp() {
    return this[kTimeStamp];
  }
}
