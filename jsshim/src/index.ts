/**
 * Global Injection Entry Point
 *
 * Injects all DOM APIs into the global scope (window/globalThis).
 */

// Import all types to inject into global scope
import { Event } from "./events/event.js";
import { CustomEvent } from "./events/custom-event.js";
import { EventTarget } from "./dom/event-target.js";
import { UIEvent } from "./events/ui-event.js";
import { MouseEvent } from "./events/mouse-event.js";
import { KeyboardEvent } from "./events/keyboard-event.js";
import { FocusEvent } from "./events/focus-event.js";
import { InputEvent } from "./events/input-event.js";
import { PointerEvent } from "./events/pointer-event.js";
import { WheelEvent } from "./events/wheel-event.js";
import { Node, Text, Comment, CDATASection, ProcessingInstruction } from "./dom/node.js";
import { DOMException } from "./dom/dom-exception.js";
import { NodeList } from "./dom/node-list.js";
import { Element, Attr, NamedNodeMap, HTMLCollection } from "./dom/element.js";
import { Document, DocumentFragment } from "./dom/document.js";
import { CSSStyleDeclaration, DOMTokenList } from "./dom/style.js";
import {
  HTMLHtmlElement,
  HTMLHeadElement,
  HTMLBodyElement,
  HTMLDivElement,
  HTMLSpanElement,
  HTMLParagraphElement,
  HTMLHeadingElement,
  HTMLUListElement,
  HTMLOListElement,
  HTMLLIElement,
  HTMLAnchorElement,
  HTMLImageElement,
  HTMLFormElement,
  HTMLInputElement,
  HTMLTextAreaElement,
  HTMLSelectElement,
  HTMLOptionElement,
  HTMLButtonElement,
  HTMLLabelElement,
  HTMLCanvasElement,
  HTMLScriptElement,
  HTMLStyleElement,
  HTMLTemplateElement,
  CanvasRenderingContext2D,
} from "./dom/html-elements.js";
import { Window, Location, Navigator, History, Storage } from "./webapi/window.js";
import { console as voltConsole } from "./webapi/console.js";
import {
  fetch as voltFetch,
  Response,
  Headers,
  Request,
  AbortController,
  AbortSignal,
} from "./webapi/fetch.js";
import {
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  queueMicrotask,
  requestAnimationFrame,
  cancelAnimationFrame,
} from "./webapi/timers.js";
import { NodeType, DocumentPosition, EventPhase } from "./constants.js";

// Create global scope object first
declare var globalThis: Record<string, unknown>;

// Inject all APIs into global scope FIRST (before creating window/document)
// This ensures EventTarget and other base classes are available

// Event APIs
globalThis.Event = Event;
globalThis.CustomEvent = CustomEvent;
globalThis.EventTarget = EventTarget;

// DOM Core APIs
globalThis.Node = Node;
globalThis.Text = Text;
globalThis.Comment = Comment;
globalThis.NodeList = NodeList;
globalThis.DOMException = DOMException;
globalThis.CDATASection = CDATASection;
globalThis.ProcessingInstruction = ProcessingInstruction;

// Element APIs
globalThis.Element = Element;
globalThis.Attr = Attr;
globalThis.NamedNodeMap = NamedNodeMap;
globalThis.HTMLCollection = HTMLCollection;
globalThis.CSSStyleDeclaration = CSSStyleDeclaration;
globalThis.DOMTokenList = DOMTokenList;

// Document APIs
globalThis.Document = Document;
globalThis.DocumentFragment = DocumentFragment;
globalThis.HTMLHtmlElement = HTMLHtmlElement;
globalThis.HTMLHeadElement = HTMLHeadElement;
globalThis.HTMLBodyElement = HTMLBodyElement;
globalThis.HTMLDivElement = HTMLDivElement;
globalThis.HTMLSpanElement = HTMLSpanElement;
globalThis.HTMLParagraphElement = HTMLParagraphElement;
globalThis.HTMLAnchorElement = HTMLAnchorElement;
globalThis.HTMLImageElement = HTMLImageElement;
globalThis.HTMLInputElement = HTMLInputElement;
globalThis.HTMLButtonElement = HTMLButtonElement;
globalThis.HTMLCanvasElement = HTMLCanvasElement;
globalThis.HTMLScriptElement = HTMLScriptElement;
globalThis.HTMLStyleElement = HTMLStyleElement;
globalThis.HTMLTemplateElement = HTMLTemplateElement;
globalThis.HTMLTextAreaElement = HTMLTextAreaElement;
globalThis.HTMLSelectElement = HTMLSelectElement;
globalThis.HTMLOptionElement = HTMLOptionElement;
globalThis.HTMLFormElement = HTMLFormElement;
globalThis.HTMLLabelElement = HTMLLabelElement;
globalThis.HTMLLIElement = HTMLLIElement;
globalThis.HTMLUListElement = HTMLUListElement;
globalThis.HTMLOListElement = HTMLOListElement;
globalThis.HTMLHeadingElement = HTMLHeadingElement;
globalThis.CanvasRenderingContext2D = CanvasRenderingContext2D;

// Web API
globalThis.Window = Window;
globalThis.Location = Location;
globalThis.Navigator = Navigator;
globalThis.History = History;
globalThis.Storage = Storage;

// Console API
globalThis.console = voltConsole;

// Fetch API
globalThis.fetch = voltFetch;
globalThis.Response = Response;
globalThis.Headers = Headers;
globalThis.Request = Request;
globalThis.AbortController = AbortController;
globalThis.AbortSignal = AbortSignal;

// Timers
globalThis.setTimeout = setTimeout;
globalThis.clearTimeout = clearTimeout;
globalThis.setInterval = setInterval;
globalThis.clearInterval = clearInterval;
globalThis.queueMicrotask = queueMicrotask;
globalThis.requestAnimationFrame = requestAnimationFrame;
globalThis.cancelAnimationFrame = cancelAnimationFrame;

// Constants
globalThis.NodeType = NodeType;
globalThis.DocumentPosition = DocumentPosition;
globalThis.EventPhase = EventPhase;

// Event classes (additional)
globalThis.UIEvent = UIEvent;
globalThis.MouseEvent = MouseEvent;
globalThis.KeyboardEvent = KeyboardEvent;
globalThis.FocusEvent = FocusEvent;
globalThis.InputEvent = InputEvent;
globalThis.PointerEvent = PointerEvent;
globalThis.WheelEvent = WheelEvent;

// Now create window and document (AFTER all APIs are injected)
const window = new Window();
const document = window.document;

// Initialize document structure
function initDocument(): void {
  const html = document.createElement("html");
  const head = document.createElement("head");
  const body = document.createElement("body");

  html.appendChild(head);
  html.appendChild(body);
  document.appendChild(html);

  document.documentElement = html;
  document.head = head;
  document.body = body;
}

initDocument();

// Set window and document as globals
globalThis.window = window;
globalThis.document = document;
globalThis.self = window;
globalThis.top = window;
globalThis.parent = window;

// Export for module usage
export {
  window,
  document,
  Window,
  Document,
  Event,
  EventTarget,
  Element,
  Node,
  // ... etc
};

// Default export
export default {
  window,
  document,
  Window,
  Document,
};
