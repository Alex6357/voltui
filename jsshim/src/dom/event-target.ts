import { commandEncoder } from "../command-encoder.js";
import { Event } from "../events/event.js";

export type EventListener = (evt: Event) => void;

export interface EventListenerObject {
  handleEvent(object: Event): void;
}

export type EventListenerOrEventListenerObject = EventListener | EventListenerObject;

export interface EventListenerOptions {
  capture?: boolean;
}

export interface AddEventListenerOptions extends EventListenerOptions {
  passive?: boolean;
  once?: boolean;
  signal?: AbortSignal;
}

// Internal listener options
interface ListenerOptions {
  passive: boolean;
  once: boolean;
}

export class EventTarget {
  #listeners = new Map<
    string,
    {
      capture: Map<EventListenerOrEventListenerObject, ListenerOptions>;
      bubble: Map<EventListenerOrEventListenerObject, ListenerOptions>;
    }
  >();

  // Private constructor that should be rewritten by subclasses
  #createSelf() {
    commandEncoder.createEventTarget(this);
  }

  // constructor();
  constructor() {
    this.#createSelf();
  }

  // undefined addEventListener(DOMString type, EventListener? callback, optional (AddEventListenerOptions or boolean) options = {});
  // Usually use EventListenerOrEventListenerObject to allow both function and object as callback
  addEventListener(
    type: string,
    callback: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions
  ): void {
    if (!callback) return;

    const normalizedType = type.toLowerCase();
    const { capture, passive, once } = this.#normalizeOptions(options);

    let phases = this.#listeners.get(normalizedType);
    if (!phases) {
      phases = {
        capture: new Map(),
        bubble: new Map(),
      };
      this.#listeners.set(normalizedType, phases);
    }

    const phaseMap = capture ? phases.capture : phases.bubble;

    if (phaseMap.has(callback)) return;
    phaseMap.set(callback, { passive, once });

    commandEncoder.addEventListener(this, type, callback, capture, passive, once);
  }

  // undefined removeEventListener(DOMString type, EventListener? callback, optional (EventListenerOptions or boolean) options = {});
  removeEventListener(
    type: string,
    callback: EventListenerOrEventListenerObject | null,
    options?: boolean | EventListenerOptions
  ): void {
    if (!callback) return;

    const normalizedType = type.toLowerCase();
    const { capture } = this.#normalizeOptions(options);

    const typeMap = this.#listeners.get(normalizedType);
    if (!typeMap) return;

    const phaseMap = capture ? typeMap.capture : typeMap.bubble;
    const existed = phaseMap.delete(callback);

    if (existed) {
      commandEncoder.removeEventListener(this, type, callback, capture);
    }
  }

  dispatchEvent(event: Event): boolean {
    // Push event to commandBuffer
    commandEncoder.dispatchEvent(event);
    // Sync with Rust
    __volt_native.flushCommandBuffer();
    // The event should be in the eventBuffer now
    // Let the eventDecoder find and dispatch the event immediately
    eventDecoder.dispatchEvent(event);

    return !event.defaultPrevented;
  }

  #normalizeOptions(options?: boolean | AddEventListenerOptions): {
    capture: boolean;
    passive: boolean;
    once: boolean;
  } {
    if (typeof options === "boolean") {
      return { capture: options, passive: false, once: false };
    }
    return {
      capture: options?.capture ?? false,
      passive: options?.passive ?? false,
      once: options?.once ?? false,
    };
  }
}
