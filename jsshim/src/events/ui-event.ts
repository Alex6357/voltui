import { Event, type EventInit } from "./event.js";

export interface UIEventInit extends EventInit {
  view?: Window | null;
  detail?: number;
}

export class UIEvent extends Event {
  readonly view: Window | null;
  readonly detail: number;

  constructor(type: string, eventInitDict: UIEventInit = {}) {
    super(type, eventInitDict);
    this.view = eventInitDict.view ?? null;
    this.detail = eventInitDict.detail ?? 0;
  }
}
