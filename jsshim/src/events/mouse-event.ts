import { UIEvent, type UIEventInit } from "./ui-event.js";
import type { EventTarget } from "../dom/event-target.js";

export interface MouseEventInit extends UIEventInit {
  button?: number;
  buttons?: number;
  clientX?: number;
  clientY?: number;
  offsetX?: number;
  offsetY?: number;
  pageX?: number;
  pageY?: number;
  screenX?: number;
  screenY?: number;
  movementX?: number;
  movementY?: number;
  relatedTarget?: EventTarget | null;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
}

export class MouseEvent extends UIEvent {
  readonly button: number;
  readonly buttons: number;
  readonly clientX: number;
  readonly clientY: number;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly pageX: number;
  readonly pageY: number;
  readonly screenX: number;
  readonly screenY: number;
  readonly movementX: number;
  readonly movementY: number;
  readonly relatedTarget: EventTarget | null;
  readonly ctrlKey: boolean;
  readonly shiftKey: boolean;
  readonly altKey: boolean;
  readonly metaKey: boolean;
  readonly layerX: number;
  readonly layerY: number;

  constructor(type: string, eventInitDict: MouseEventInit = {}) {
    super(type, eventInitDict);
    this.button = eventInitDict.button ?? 0;
    this.buttons = eventInitDict.buttons ?? 0;
    this.clientX = eventInitDict.clientX ?? 0;
    this.clientY = eventInitDict.clientY ?? 0;
    this.offsetX = eventInitDict.offsetX ?? 0;
    this.offsetY = eventInitDict.offsetY ?? 0;
    this.pageX = eventInitDict.pageX ?? 0;
    this.pageY = eventInitDict.pageY ?? 0;
    this.screenX = eventInitDict.screenX ?? 0;
    this.screenY = eventInitDict.screenY ?? 0;
    this.movementX = eventInitDict.movementX ?? 0;
    this.movementY = eventInitDict.movementY ?? 0;
    this.relatedTarget = eventInitDict.relatedTarget ?? null;
    this.ctrlKey = eventInitDict.ctrlKey ?? false;
    this.shiftKey = eventInitDict.shiftKey ?? false;
    this.altKey = eventInitDict.altKey ?? false;
    this.metaKey = eventInitDict.metaKey ?? false;
    this.layerX = this.offsetX;
    this.layerY = this.offsetY;
  }

  get x(): number {
    return this.clientX;
  }

  get y(): number {
    return this.clientY;
  }

  getModifierState(keyArg: string): boolean {
    switch (keyArg) {
      case "Alt":
        return this.altKey;
      case "AltGraph":
        return false;
      case "CapsLock":
        return false;
      case "Control":
        return this.ctrlKey;
      case "Fn":
        return false;
      case "FnLock":
        return false;
      case "Hyper":
        return false;
      case "Meta":
        return this.metaKey;
      case "NumLock":
        return false;
      case "ScrollLock":
        return false;
      case "Shift":
        return this.shiftKey;
      case "Super":
        return false;
      case "Symbol":
        return false;
      case "SymbolLock":
        return false;
      default:
        return false;
    }
  }
}
