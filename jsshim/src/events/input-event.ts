import { UIEvent, type UIEventInit } from "./ui-event.js";

export interface InputEventInit extends UIEventInit {
  data?: string | null;
  isComposing?: boolean;
  inputType?: string;
}

export class InputEvent extends UIEvent {
  readonly data: string | null;
  readonly isComposing: boolean;
  readonly inputType: string;

  constructor(type: string, eventInitDict: InputEventInit = {}) {
    super(type, eventInitDict);
    this.data = eventInitDict.data ?? null;
    this.isComposing = eventInitDict.isComposing ?? false;
    this.inputType = eventInitDict.inputType ?? "";
  }
}
