use std::collections::HashMap;

/// ID Mapping between JS and Rust node IDs
///
/// MVP uses simple单向映射 (JS ID -> Rust ID)
/// Future versions may implement双向映射
pub struct IdMapping {
    js_to_rust: HashMap<u32, usize>,
}

impl IdMapping {
    pub fn new() -> Self {
        Self {
            js_to_rust: HashMap::new(),
        }
    }

    /// Register a mapping from JS ID to Rust ID
    pub fn insert(&mut self, js_id: u32, rust_id: usize) {
        self.js_to_rust.insert(js_id, rust_id);
    }

    /// Get Rust ID from JS ID
    pub fn get(&self, js_id: u32) -> Option<usize> {
        self.js_to_rust.get(&js_id).copied()
    }

    /// Remove a mapping
    pub fn remove(&mut self, js_id: u32) -> Option<usize> {
        self.js_to_rust.remove(&js_id)
    }

    /// Check if a JS ID is mapped
    pub fn contains_key(&self, js_id: u32) -> bool {
        self.js_to_rust.contains_key(&js_id)
    }

    /// Get the number of mappings
    pub fn len(&self) -> usize {
        self.js_to_rust.len()
    }

    /// Check if the mapping is empty
    pub fn is_empty(&self) -> bool {
        self.js_to_rust.is_empty()
    }

    /// Clear all mappings
    pub fn clear(&mut self) {
        self.js_to_rust.clear();
    }
}

impl Default for IdMapping {
    fn default() -> Self {
        Self::new()
    }
}
