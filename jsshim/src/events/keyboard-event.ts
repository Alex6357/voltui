import { UIEvent, type UIEventInit } from "./ui-event.js";

export const KeyLocation = {
  STANDARD: 0,
  LEFT: 1,
  RIGHT: 2,
  NUMPAD: 3,
} as const;

export interface KeyboardEventInit extends UIEventInit {
  key?: string;
  code?: string;
  location?: number;
  repeat?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
}

export class KeyboardEvent extends UIEvent {
  static readonly DOM_KEY_LOCATION_STANDARD = 0 as const;
  static readonly DOM_KEY_LOCATION_LEFT = 1 as const;
  static readonly DOM_KEY_LOCATION_RIGHT = 2 as const;
  static readonly DOM_KEY_LOCATION_NUMPAD = 3 as const;

  readonly key: string;
  readonly code: string;
  readonly location: number;
  readonly repeat: boolean;
  readonly ctrlKey: boolean;
  readonly shiftKey: boolean;
  readonly altKey: boolean;
  readonly metaKey: boolean;
  readonly isComposing: boolean;

  constructor(type: string, eventInitDict: KeyboardEventInit = {}) {
    super(type, eventInitDict);
    this.key = eventInitDict.key ?? "";
    this.code = eventInitDict.code ?? "";
    this.location = eventInitDict.location ?? KeyboardEvent.DOM_KEY_LOCATION_STANDARD;
    this.repeat = eventInitDict.repeat ?? false;
    this.ctrlKey = eventInitDict.ctrlKey ?? false;
    this.shiftKey = eventInitDict.shiftKey ?? false;
    this.altKey = eventInitDict.altKey ?? false;
    this.metaKey = eventInitDict.metaKey ?? false;
    this.isComposing = false;
  }

  get charCode(): number {
    if (this.type === "keypress" && this.key.length === 1) {
      return this.key.charCodeAt(0);
    }
    return 0;
  }

  get keyCode(): number {
    return 0;
  }

  get which(): number {
    return this.keyCode;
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
