export const ReservedNodeIds = {
  NULL: 0,
  WINDOW: 1,
  DOCUMENT: 2,
  DOCUMENT_ELEMENT: 3,
  HEAD: 4,
  BODY: 5,
  NULL_NODE_ID: 0xffffffffffffffffn,
} as const;

let nextNodeId = 10;

export function allocNodeId() {
  return nextNodeId++;
}
