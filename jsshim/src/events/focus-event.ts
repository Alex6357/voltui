import { UIEvent, type UIEventInit } from "./ui-event.js";
import type { EventTarget } from "../dom/event-target.js";

export interface FocusEventInit extends UIEventInit {
  relatedTarget?: EventTarget | null;
}

export class FocusEvent extends UIEvent {
  readonly relatedTarget: EventTarget | null;

  constructor(type: string, eventInitDict: FocusEventInit = {}) {
    super(type, eventInitDict);
    this.relatedTarget = eventInitDict.relatedTarget ?? null;
  }
}
