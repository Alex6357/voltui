import { MouseEvent, type MouseEventInit } from "./mouse-event.js";

export interface WheelEventInit extends MouseEventInit {
  deltaX?: number;
  deltaY?: number;
  deltaZ?: number;
  deltaMode?: number;
}

export class WheelEvent extends MouseEvent {
  static readonly DOM_DELTA_PIXEL = 0 as const;
  static readonly DOM_DELTA_LINE = 1 as const;
  static readonly DOM_DELTA_PAGE = 2 as const;

  readonly deltaX: number;
  readonly deltaY: number;
  readonly deltaZ: number;
  readonly deltaMode: number;

  constructor(type: string, eventInitDict: WheelEventInit = {}) {
    super(type, eventInitDict);
    this.deltaX = eventInitDict.deltaX ?? 0;
    this.deltaY = eventInitDict.deltaY ?? 0;
    this.deltaZ = eventInitDict.deltaZ ?? 0;
    this.deltaMode = eventInitDict.deltaMode ?? WheelEvent.DOM_DELTA_PIXEL;
  }

  get wheelDelta(): number {
    return -this.deltaY * 40;
  }

  get wheelDeltaX(): number {
    return -this.deltaX * 40;
  }

  get wheelDeltaY(): number {
    return -this.deltaY * 40;
  }
}
