import { MouseEvent, type MouseEventInit } from "./mouse-event.js";

export interface PointerEventInit extends MouseEventInit {
  pointerId?: number;
  width?: number;
  height?: number;
  pressure?: number;
  tangentialPressure?: number;
  tiltX?: number;
  tiltY?: number;
  twist?: number;
  pointerType?: string;
  isPrimary?: boolean;
}

export class PointerEvent extends MouseEvent {
  readonly pointerId: number;
  readonly width: number;
  readonly height: number;
  readonly pressure: number;
  readonly tangentialPressure: number;
  readonly tiltX: number;
  readonly tiltY: number;
  readonly twist: number;
  readonly pointerType: string;
  readonly isPrimary: boolean;

  constructor(type: string, eventInitDict: PointerEventInit = {}) {
    super(type, eventInitDict);
    this.pointerId = eventInitDict.pointerId ?? 0;
    this.width = eventInitDict.width ?? 1;
    this.height = eventInitDict.height ?? 1;
    this.pressure = eventInitDict.pressure ?? 0;
    this.tangentialPressure = eventInitDict.tangentialPressure ?? 0;
    this.tiltX = eventInitDict.tiltX ?? 0;
    this.tiltY = eventInitDict.tiltY ?? 0;
    this.twist = eventInitDict.twist ?? 0;
    this.pointerType = eventInitDict.pointerType ?? "";
    this.isPrimary = eventInitDict.isPrimary ?? false;
  }

  getCoalescedEvents(): PointerEvent[] {
    return [];
  }

  getPredictedEvents(): PointerEvent[] {
    return [];
  }
}
