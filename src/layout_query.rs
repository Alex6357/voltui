use crate::id_mapping::IdMapping;
use blitz_dom::BaseDocument;

/// Layout information for a node
#[derive(Debug, Clone)]
pub struct LayoutInfo {
    pub offset_x: f64,
    pub offset_y: f64,
    pub offset_width: f64,
    pub offset_height: f64,
}

/// Client rect information
#[derive(Debug, Clone)]
pub struct ClientRect {
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    pub top: f64,
    pub right: f64,
    pub bottom: f64,
    pub left: f64,
}

/// Force flush pending commands and get layout info for a node
pub fn force_flush_and_get_layout(
    js_id: u32,
    doc: &mut BaseDocument,
    id_mapping: &IdMapping,
) -> Option<LayoutInfo> {
    // Get the Rust node ID
    let rust_id = id_mapping.get(js_id)?;

    // Get the node
    let node = doc.get_node(rust_id)?;
    let layout = &node.final_layout;

    // Calculate offset (position relative to offsetParent)
    // For MVP, we use the layout location as offset
    let offset_x = layout.location.x as f64;
    let offset_y = layout.location.y as f64;

    Some(LayoutInfo {
        offset_x,
        offset_y,
        offset_width: layout.size.width as f64,
        offset_height: layout.size.height as f64,
    })
}

/// Force flush pending commands and get client rect for a node
pub fn force_flush_and_get_client_rect(
    js_id: u32,
    doc: &mut BaseDocument,
    id_mapping: &IdMapping,
) -> Option<ClientRect> {
    // Get the Rust node ID
    let rust_id = id_mapping.get(js_id)?;

    // Get the node
    let node = doc.get_node(rust_id)?;
    let layout = &node.final_layout;

    // Get absolute position
    let abs_pos = node.absolute_position(0.0, 0.0);
    let x = abs_pos.x as f64;
    let y = abs_pos.y as f64;
    let width = layout.size.width as f64;
    let height = layout.size.height as f64;

    Some(ClientRect {
        x,
        y,
        width,
        height,
        top: y,
        right: x + width,
        bottom: y + height,
        left: x,
    })
}
