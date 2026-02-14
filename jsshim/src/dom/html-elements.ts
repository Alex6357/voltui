import { Element } from "./element.js";
import type { DOMTokenList } from "./style.js";
import type { DocumentFragment } from "./document.js";

export class HTMLHtmlElement extends Element {
  constructor() {
    super("html");
  }

  get version(): string {
    return "";
  }
}

export class HTMLHeadElement extends Element {
  constructor() {
    super("head");
  }
}

export class HTMLBodyElement extends Element {
  constructor() {
    super("body");
  }
}

export class HTMLDivElement extends Element {
  constructor() {
    super("div");
  }

  get align(): string {
    return this.getAttribute("align") ?? "";
  }

  set align(value: string) {
    this.setAttribute("align", value);
  }
}

export class HTMLSpanElement extends Element {
  constructor() {
    super("span");
  }
}

export class HTMLParagraphElement extends Element {
  constructor() {
    super("p");
  }

  get align(): string {
    return this.getAttribute("align") ?? "";
  }

  set align(value: string) {
    this.setAttribute("align", value);
  }
}

export class HTMLHeadingElement extends Element {
  constructor(level: string) {
    super(level);
  }
}

export class HTMLUListElement extends Element {
  constructor() {
    super("ul");
  }
}

export class HTMLOListElement extends Element {
  constructor() {
    super("ol");
  }
}

export class HTMLLIElement extends Element {
  constructor() {
    super("li");
  }
}

export class HTMLAnchorElement extends Element {
  constructor() {
    super("a");
  }

  get href(): string {
    return this.getAttribute("href") ?? "";
  }

  set href(value: string) {
    this.setAttribute("href", value);
  }

  get target(): string {
    return this.getAttribute("target") ?? "";
  }

  set target(value: string) {
    this.setAttribute("target", value);
  }

  get download(): string {
    return this.getAttribute("download") ?? "";
  }

  set download(value: string) {
    this.setAttribute("download", value);
  }

  get rel(): string {
    return this.getAttribute("rel") ?? "";
  }

  set rel(value: string) {
    this.setAttribute("rel", value);
  }

  get relList(): DOMTokenList {
    return this.classList;
  }

  toString(): string {
    return this.href;
  }
}

export class HTMLImageElement extends Element {
  constructor() {
    super("img");
  }

  get src(): string {
    return this.getAttribute("src") ?? "";
  }

  set src(value: string) {
    this.setAttribute("src", value);
  }

  get alt(): string {
    return this.getAttribute("alt") ?? "";
  }

  set alt(value: string) {
    this.setAttribute("alt", value);
  }

  get width(): number {
    return parseInt(this.getAttribute("width") ?? "0", 10);
  }

  set width(value: number) {
    this.setAttribute("width", String(value));
  }

  get height(): number {
    return parseInt(this.getAttribute("height") ?? "0", 10);
  }

  set height(value: number) {
    this.setAttribute("height", String(value));
  }

  get naturalWidth(): number {
    return 0;
  }

  get naturalHeight(): number {
    return 0;
  }

  get complete(): boolean {
    return true;
  }
}

export class HTMLFormElement extends Element {
  constructor() {
    super("form");
  }

  get action(): string {
    return this.getAttribute("action") ?? "";
  }

  set action(value: string) {
    this.setAttribute("action", value);
  }

  get method(): string {
    return this.getAttribute("method") ?? "get";
  }

  set method(value: string) {
    this.setAttribute("method", value);
  }

  submit(): void {}
  reset(): void {}
}

export class HTMLInputElement extends Element {
  #value = "";
  #checked = false;

  constructor() {
    super("input");
  }

  get type(): string {
    return this.getAttribute("type") ?? "text";
  }

  set type(value: string) {
    this.setAttribute("type", value);
  }

  get name(): string {
    return this.getAttribute("name") ?? "";
  }

  set name(value: string) {
    this.setAttribute("name", value);
  }

  get value(): string {
    return this.#value;
  }

  set value(val: string) {
    this.#value = val;
  }

  get checked(): boolean {
    return this.#checked;
  }

  set checked(value: boolean) {
    this.#checked = value;
    this.toggleAttribute("checked", value);
  }

  get placeholder(): string {
    return this.getAttribute("placeholder") ?? "";
  }

  set placeholder(value: string) {
    this.setAttribute("placeholder", value);
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean) {
    this.toggleAttribute("disabled", value);
  }

  focus(): void {}
  blur(): void {}
  select(): void {}
  click(): void {}
}

export class HTMLTextAreaElement extends Element {
  #value = "";

  constructor() {
    super("textarea");
  }

  get value(): string {
    return this.#value;
  }

  set value(val: string) {
    this.#value = val;
  }

  get name(): string {
    return this.getAttribute("name") ?? "";
  }

  set name(value: string) {
    this.setAttribute("name", value);
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean) {
    this.toggleAttribute("disabled", value);
  }

  get rows(): number {
    return parseInt(this.getAttribute("rows") ?? "2", 10);
  }

  set rows(value: number) {
    this.setAttribute("rows", String(value));
  }

  get cols(): number {
    return parseInt(this.getAttribute("cols") ?? "20", 10);
  }

  set cols(value: number) {
    this.setAttribute("cols", String(value));
  }

  select(): void {}
}

export class HTMLSelectElement extends Element {
  constructor() {
    super("select");
  }

  get value(): string {
    const selected = this.querySelector("option:checked");
    return selected?.getAttribute("value") ?? "";
  }

  set value(val: string) {
    for (const option of this.querySelectorAll("option")) {
      option.toggleAttribute("selected", option.getAttribute("value") === val);
    }
  }

  get name(): string {
    return this.getAttribute("name") ?? "";
  }

  set name(value: string) {
    this.setAttribute("name", value);
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean) {
    this.toggleAttribute("disabled", value);
  }
}

export class HTMLOptionElement extends Element {
  constructor() {
    super("option");
  }

  get value(): string {
    return this.getAttribute("value") ?? this.textContent ?? "";
  }

  set value(val: string) {
    this.setAttribute("value", val);
  }

  get selected(): boolean {
    return this.hasAttribute("selected");
  }

  set selected(value: boolean) {
    this.toggleAttribute("selected", value);
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean) {
    this.toggleAttribute("disabled", value);
  }
}

export class HTMLButtonElement extends Element {
  constructor() {
    super("button");
  }

  get type(): string {
    return this.getAttribute("type") ?? "submit";
  }

  set type(value: string) {
    this.setAttribute("type", value);
  }

  get name(): string {
    return this.getAttribute("name") ?? "";
  }

  set name(value: string) {
    this.setAttribute("name", value);
  }

  get value(): string {
    return this.getAttribute("value") ?? "";
  }

  set value(val: string) {
    this.setAttribute("value", val);
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean) {
    this.toggleAttribute("disabled", value);
  }
}

export class HTMLLabelElement extends Element {
  constructor() {
    super("label");
  }

  get htmlFor(): string {
    return this.getAttribute("for") ?? "";
  }

  set htmlFor(value: string) {
    this.setAttribute("for", value);
  }
}

export class HTMLCanvasElement extends Element {
  #context: CanvasRenderingContext2D | null = null;

  constructor() {
    super("canvas");
  }

  get width(): number {
    return parseInt(this.getAttribute("width") ?? "300", 10);
  }

  set width(value: number) {
    this.setAttribute("width", String(value));
  }

  get height(): number {
    return parseInt(this.getAttribute("height") ?? "150", 10);
  }

  set height(value: number) {
    this.setAttribute("height", String(value));
  }

  getContext(contextId: "2d"): CanvasRenderingContext2D | null;
  getContext(_contextId: string): unknown | null {
    if (_contextId === "2d") {
      if (!this.#context) {
        this.#context = new CanvasRenderingContext2D(this);
      }
      return this.#context;
    }
    return null;
  }

  toDataURL(_type = "image/png", _quality?: number): string {
    return "";
  }

  toBlob(_callback: BlobCallback, _type?: string, _quality?: number): void {}
}

export class HTMLScriptElement extends Element {
  constructor() {
    super("script");
  }

  get src(): string {
    return this.getAttribute("src") ?? "";
  }

  set src(value: string) {
    this.setAttribute("src", value);
  }

  get type(): string {
    return this.getAttribute("type") ?? "";
  }

  set type(value: string) {
    this.setAttribute("type", value);
  }

  get async(): boolean {
    return this.hasAttribute("async");
  }

  set async(value: boolean) {
    this.toggleAttribute("async", value);
  }

  get defer(): boolean {
    return this.hasAttribute("defer");
  }

  set defer(value: boolean) {
    this.toggleAttribute("defer", value);
  }

  get text(): string {
    return this.textContent ?? "";
  }

  set text(value: string) {
    this.textContent = value;
  }
}

export class HTMLStyleElement extends Element {
  constructor() {
    super("style");
  }

  get media(): string {
    return this.getAttribute("media") ?? "";
  }

  set media(value: string) {
    this.setAttribute("media", value);
  }

  get type(): string {
    return this.getAttribute("type") ?? "text/css";
  }

  set type(value: string) {
    this.setAttribute("type", value);
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean) {
    this.toggleAttribute("disabled", value);
  }
}

export class HTMLTemplateElement extends Element {
  readonly #content: DocumentFragment;

  constructor() {
    super("template");
    this.#content = null as unknown as DocumentFragment;
  }

  get content(): DocumentFragment {
    return this.#content;
  }
}

type BlobCallback = (blob: Blob | null) => void;

export class CanvasRenderingContext2D {
  #canvas: HTMLCanvasElement;

  fillStyle: string | CanvasGradient | CanvasPattern = "#000000";
  strokeStyle: string | CanvasGradient | CanvasPattern = "#000000";
  lineWidth = 1;
  lineCap: CanvasLineCap = "butt";
  lineJoin: CanvasLineJoin = "miter";
  miterLimit = 10;
  lineDashOffset = 0;
  font = "10px sans-serif";
  textAlign: CanvasTextAlign = "start";
  textBaseline: CanvasTextBaseline = "alphabetic";
  direction: CanvasDirection = "inherit";
  globalAlpha = 1;
  globalCompositeOperation: GlobalCompositeOperation = "source-over";
  shadowBlur = 0;
  shadowColor = "transparent";
  shadowOffsetX = 0;
  shadowOffsetY = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.#canvas = canvas;
  }

  get canvas(): HTMLCanvasElement {
    return this.#canvas;
  }

  beginPath(): void {}
  closePath(): void {}
  moveTo(_x: number, _y: number): void {}
  lineTo(_x: number, _y: number): void {}
  bezierCurveTo(
    _cp1x: number,
    _cp1y: number,
    _cp2x: number,
    _cp2y: number,
    _x: number,
    _y: number
  ): void {}
  quadraticCurveTo(_cpx: number, _cpy: number, _x: number, _y: number): void {}
  arc(
    _x: number,
    _y: number,
    _radius: number,
    _startAngle: number,
    _endAngle: number,
    _counterclockwise?: boolean
  ): void {}
  arcTo(_x1: number, _y1: number, _x2: number, _y2: number, _radius: number): void {}
  ellipse(
    _x: number,
    _y: number,
    _radiusX: number,
    _radiusY: number,
    _rotation: number,
    _startAngle: number,
    _endAngle: number,
    _counterclockwise?: boolean
  ): void {}
  rect(_x: number, _y: number, _w: number, _h: number): void {}
  roundRect(
    _x: number,
    _y: number,
    _w: number,
    _h: number,
    _radii?: number | DOMPointInit | (number | DOMPointInit)[]
  ): void {}
  fill(_path?: Path2D, _fillRule?: CanvasFillRule): void {}
  stroke(_path?: Path2D): void {}
  clip(_path?: Path2D, _fillRule?: CanvasFillRule): void {}
  isPointInPath(_x: number, _y: number, _fillRule?: CanvasFillRule): boolean;
  isPointInPath(_path: Path2D, _x: number, _y: number, _fillRule?: CanvasFillRule): boolean;
  isPointInPath(
    _pathOrX?: unknown,
    _xOrY?: unknown,
    _yOrFillRule?: unknown,
    _fillRule?: unknown
  ): boolean {
    return false;
  }
  isPointInStroke(_x: number, _y: number): boolean;
  isPointInStroke(_path: Path2D, _x: number, _y: number): boolean;
  isPointInStroke(_pathOrX?: unknown, _xOrY?: unknown, _y?: unknown): boolean {
    return false;
  }
  clearRect(_x: number, _y: number, _w: number, _h: number): void {}
  fillRect(_x: number, _y: number, _w: number, _h: number): void {}
  strokeRect(_x: number, _y: number, _w: number, _h: number): void {}
  fillText(_text: string, _x: number, _y: number, _maxWidth?: number): void {}
  strokeText(_text: string, _x: number, _y: number, _maxWidth?: number): void {}
  measureText(_text: string): TextMetrics {
    return {
      width: _text.length * 10,
      actualBoundingBoxLeft: 0,
      actualBoundingBoxRight: _text.length * 10,
      actualBoundingBoxAscent: 10,
      actualBoundingBoxDescent: 2,
      fontBoundingBoxAscent: 10,
      fontBoundingBoxDescent: 2,
      emHeightAscent: 10,
      emHeightDescent: 2,
      hangingBaseline: 8,
      alphabeticBaseline: 0,
      ideographicBaseline: -2,
    };
  }
  getTransform(): DOMMatrix {
    return new DOMMatrix();
  }
  setTransform(_transform?: DOMMatrix2DInit): void;
  setTransform(_a: number, _b: number, _c: number, _d: number, _e: number, _f: number): void;
  setTransform(
    _aOrTransform?: unknown,
    _b?: number,
    _c?: number,
    _d?: number,
    _e?: number,
    _f?: number
  ): void {}
  resetTransform(): void {}
  rotate(_angle: number): void {}
  scale(_x: number, _y: number): void {}
  translate(_x: number, _y: number): void {}
  transform(_a: number, _b: number, _c: number, _d: number, _e: number, _f: number): void {}
  drawImage(_image: CanvasImageSource, _dx: number, _dy: number): void;
  drawImage(_image: CanvasImageSource, _dx: number, _dy: number, _dw: number, _dh: number): void;
  drawImage(
    _image: CanvasImageSource,
    _sx: number,
    _sy: number,
    _sw: number,
    _sh: number,
    _dx: number,
    _dy: number,
    _dw: number,
    _dh: number
  ): void;
  drawImage(
    _image: unknown,
    _sx: number,
    _sy: number,
    _sw?: number,
    _sh?: number,
    _dx?: number,
    _dy?: number,
    _dw?: number,
    _dh?: number
  ): void {}
  save(): void {}
  restore(): void {}
}
