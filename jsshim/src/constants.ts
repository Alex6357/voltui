/**
 * Core Constants
 *
 * Centralized constants aligned with DOM spec
 */

/** Node type constants (DOM spec) */
export const NodeType = {
  ELEMENT_NODE: 1,
  ATTRIBUTE_NODE: 2,
  TEXT_NODE: 3,
  CDATA_SECTION_NODE: 4,
  ENTITY_REFERENCE_NODE: 5,
  ENTITY_NODE: 6,
  PROCESSING_INSTRUCTION_NODE: 7,
  COMMENT_NODE: 8,
  DOCUMENT_NODE: 9,
  DOCUMENT_TYPE_NODE: 10,
  DOCUMENT_FRAGMENT_NODE: 11,
  NOTATION_NODE: 12,
} as const;

/** Document position constants */
export const DocumentPosition = {
  DISCONNECTED: 0x01,
  PRECEDING: 0x02,
  FOLLOWING: 0x04,
  CONTAINS: 0x08,
  CONTAINED_BY: 0x10,
  IMPLEMENTATION_SPECIFIC: 0x20,
} as const;

/** Event phase constants */
export const EventPhase = {
  NONE: 0,
  CAPTURING_PHASE: 1,
  AT_TARGET: 2,
  BUBBLING_PHASE: 3,
} as const;

/** Reserved node IDs for well-known nodes */
export const ReservedNodeId = {
  NULL: 0,
  WINDOW: 1,
  DOCUMENT: 2,
  DOCUMENT_ELEMENT: 3,
  HEAD: 4,
  BODY: 5,
  FIRST_DYNAMIC: 10,
} as const;

/** Keyboard locations */
export const KeyLocation = {
  STANDARD: 0,
  LEFT: 1,
  RIGHT: 2,
  NUMPAD: 3,
} as const;

/** Mouse buttons */
export const MouseButton = {
  PRIMARY: 0,
  SECONDARY: 1,
  AUXILIARY: 2,
  BACK: 3,
  FORWARD: 4,
} as const;
