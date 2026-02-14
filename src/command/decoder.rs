use crate::id_mapping::IdMapping;
use blitz_dom::{ns, BaseDocument, QualName};

/// Log a command decoding event
macro_rules! log_cmd {
    ($($arg:tt)*) => {
        println!("[CMD-DECODER] {}", format!($($arg)*));
    };
}

/// Command decoder error types
#[derive(Debug)]
pub enum DecodeError {
    UnknownOpCode(u8),
    InvalidNodeId(u32),
    BufferTooShort,
    Utf8Error(std::str::Utf8Error),
    MissingIdMapping(u32),
}

impl std::fmt::Display for DecodeError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            DecodeError::UnknownOpCode(op) => write!(f, "Unknown opcode: 0x{:02X}", op),
            DecodeError::InvalidNodeId(id) => write!(f, "Invalid node ID: {}", id),
            DecodeError::BufferTooShort => write!(f, "Buffer too short"),
            DecodeError::Utf8Error(e) => write!(f, "UTF-8 error: {}", e),
            DecodeError::MissingIdMapping(id) => write!(f, "Missing ID mapping for JS ID: {}", id),
        }
    }
}

impl std::error::Error for DecodeError {}

/// Command decoder for JS-to-Rust DOM operations
pub struct CommandDecoder<'a> {
    buffer: &'a [u8],
    offset: usize,
}

impl<'a> CommandDecoder<'a> {
    pub fn new(buffer: &'a [u8]) -> Self {
        Self { buffer, offset: 0 }
    }

    /// Decode all commands in the buffer
    pub fn decode_all(
        &mut self,
        doc: &mut BaseDocument,
        id_mapping: &mut IdMapping,
    ) -> Result<(), DecodeError> {
        while self.offset < self.buffer.len() {
            self.decode_one(doc, id_mapping)?;
        }
        Ok(())
    }

    /// Decode a single command
    fn decode_one(
        &mut self,
        doc: &mut BaseDocument,
        id_mapping: &mut IdMapping,
    ) -> Result<(), DecodeError> {
        let opcode = self.read_u8()?;

        match opcode {
            0x01 => self.decode_create_element(doc, id_mapping),
            0x02 => self.decode_create_text(doc, id_mapping),
            0x10 => self.decode_append_child(doc, id_mapping),
            0x11 => self.decode_remove_child(doc, id_mapping),
            0x20 => self.decode_set_attribute(doc, id_mapping),
            0x30 => self.decode_set_style(doc, id_mapping),
            0x50 => self.decode_set_text_content(doc, id_mapping),
            _ => Err(DecodeError::UnknownOpCode(opcode)),
        }
    }

    /// CREATE_ELEMENT (0x01): [node_id: u32] [tag_len: u16] [tag_bytes...]
    fn decode_create_element(
        &mut self,
        doc: &mut BaseDocument,
        id_mapping: &mut IdMapping,
    ) -> Result<(), DecodeError> {
        log_cmd!("=== DECODE: CREATE_ELEMENT (0x01) ===");
        let js_id = self.read_u32()?;
        let tag_name = self.read_string()?;
        log_cmd!("  JS Node ID: {}", js_id);
        log_cmd!("  Tag Name: '{}'", tag_name);

        let qual_name = QualName::new(None, ns!(html), tag_name.into());
        let rust_id = doc.mutate().create_element(qual_name, vec![]);
        log_cmd!("  Created Rust Node ID: {}", rust_id);

        id_mapping.insert(js_id, rust_id);
        log_cmd!("  ID Mapping: JS {} -> Rust {}", js_id, rust_id);
        log_cmd!("=== END CREATE_ELEMENT ===\n");
        Ok(())
    }

    /// CREATE_TEXT (0x02): [node_id: u32] [text_len: u16] [text_bytes...]
    fn decode_create_text(
        &mut self,
        doc: &mut BaseDocument,
        id_mapping: &mut IdMapping,
    ) -> Result<(), DecodeError> {
        log_cmd!("=== DECODE: CREATE_TEXT (0x02) ===");
        let js_id = self.read_u32()?;
        let text = self.read_string()?;
        log_cmd!("  JS Node ID: {}", js_id);
        log_cmd!("  Text Content: '{}'", text);

        let rust_id = doc.mutate().create_text_node(&text);
        log_cmd!("  Created Rust Node ID: {}", rust_id);

        id_mapping.insert(js_id, rust_id);
        log_cmd!("  ID Mapping: JS {} -> Rust {}", js_id, rust_id);
        log_cmd!("=== END CREATE_TEXT ===\n");
        Ok(())
    }

    /// APPEND_CHILD (0x10): [parent_id: u32] [child_id: u32]
    fn decode_append_child(
        &mut self,
        doc: &mut BaseDocument,
        id_mapping: &IdMapping,
    ) -> Result<(), DecodeError> {
        log_cmd!("=== DECODE: APPEND_CHILD (0x10) ===");
        let parent_js_id = self.read_u32()?;
        let child_js_id = self.read_u32()?;
        log_cmd!("  Parent JS ID: {}", parent_js_id);
        log_cmd!("  Child JS ID: {}", child_js_id);

        let parent_rust_id = id_mapping
            .get(parent_js_id)
            .ok_or(DecodeError::MissingIdMapping(parent_js_id))?;
        let child_rust_id = id_mapping
            .get(child_js_id)
            .ok_or(DecodeError::MissingIdMapping(child_js_id))?;
        log_cmd!("  Parent Rust ID: {}", parent_rust_id);
        log_cmd!("  Child Rust ID: {}", child_rust_id);

        doc.mutate()
            .append_children(parent_rust_id, &[child_rust_id]);
        log_cmd!("  ✓ Child appended to parent");
        log_cmd!("=== END APPEND_CHILD ===\n");
        Ok(())
    }

    /// REMOVE_CHILD (0x11): [parent_id: u32] [child_id: u32]
    fn decode_remove_child(
        &mut self,
        doc: &mut BaseDocument,
        id_mapping: &mut IdMapping,
    ) -> Result<(), DecodeError> {
        let parent_js_id = self.read_u32()?;
        let child_js_id = self.read_u32()?;

        let _parent_rust_id = id_mapping
            .get(parent_js_id)
            .ok_or(DecodeError::MissingIdMapping(parent_js_id))?;
        let child_rust_id = id_mapping
            .get(child_js_id)
            .ok_or(DecodeError::MissingIdMapping(child_js_id))?;

        doc.mutate().remove_and_drop_node(child_rust_id);
        id_mapping.remove(child_js_id);
        Ok(())
    }

    /// SET_ATTRIBUTE (0x20): [node_id: u32] [name_len: u16] [name_bytes...] [value_len: u16] [value_bytes...]
    fn decode_set_attribute(
        &mut self,
        doc: &mut BaseDocument,
        id_mapping: &IdMapping,
    ) -> Result<(), DecodeError> {
        log_cmd!("=== DECODE: SET_ATTRIBUTE (0x20) ===");
        let js_id = self.read_u32()?;
        let name = self.read_string()?;
        let value = self.read_string()?;
        log_cmd!("  JS Node ID: {}", js_id);
        log_cmd!("  Attribute Name: '{}'", name);
        log_cmd!("  Attribute Value: '{}'", value);

        let rust_id = id_mapping
            .get(js_id)
            .ok_or(DecodeError::MissingIdMapping(js_id))?;
        log_cmd!("  Rust Node ID: {}", rust_id);

        let qual_name = QualName::new(None, ns!(), name.into());
        doc.mutate().set_attribute(rust_id, qual_name, &value);
        log_cmd!("  ✓ Attribute set successfully");
        log_cmd!("=== END SET_ATTRIBUTE ===\n");
        Ok(())
    }

    /// SET_STYLE (0x30): [node_id: u32] [property_len: u16] [property_bytes...] [value_len: u16] [value_bytes...]
    fn decode_set_style(
        &mut self,
        doc: &mut BaseDocument,
        id_mapping: &IdMapping,
    ) -> Result<(), DecodeError> {
        let js_id = self.read_u32()?;
        let property = self.read_string()?;
        let value = self.read_string()?;

        let rust_id = id_mapping
            .get(js_id)
            .ok_or(DecodeError::MissingIdMapping(js_id))?;

        // 使用 set_attribute 模拟样式设置
        let style_attr = QualName::new(None, ns!(), format!("style:{}", property).into());
        doc.mutate().set_attribute(rust_id, style_attr, &value);
        Ok(())
    }

    /// SET_TEXT_CONTENT (0x50): [node_id: u32] [text_len: u16] [text_bytes...]
    fn decode_set_text_content(
        &mut self,
        doc: &mut BaseDocument,
        id_mapping: &IdMapping,
    ) -> Result<(), DecodeError> {
        let js_id = self.read_u32()?;
        let text = self.read_string()?;

        let rust_id = id_mapping
            .get(js_id)
            .ok_or(DecodeError::MissingIdMapping(js_id))?;

        doc.mutate().set_node_text(rust_id, &text);
        Ok(())
    }

    // Helper methods for reading data

    fn read_u8(&mut self) -> Result<u8, DecodeError> {
        if self.offset >= self.buffer.len() {
            return Err(DecodeError::BufferTooShort);
        }
        let val = self.buffer[self.offset];
        self.offset += 1;
        Ok(val)
    }

    fn read_u32(&mut self) -> Result<u32, DecodeError> {
        if self.offset + 4 > self.buffer.len() {
            return Err(DecodeError::BufferTooShort);
        }
        let val = u32::from_le_bytes([
            self.buffer[self.offset],
            self.buffer[self.offset + 1],
            self.buffer[self.offset + 2],
            self.buffer[self.offset + 3],
        ]);
        self.offset += 4;
        Ok(val)
    }

    fn read_u16(&mut self) -> Result<u16, DecodeError> {
        if self.offset + 2 > self.buffer.len() {
            return Err(DecodeError::BufferTooShort);
        }
        let val = u16::from_le_bytes([self.buffer[self.offset], self.buffer[self.offset + 1]]);
        self.offset += 2;
        Ok(val)
    }

    fn read_string(&mut self) -> Result<String, DecodeError> {
        let len = self.read_u16()? as usize;
        if self.offset + len > self.buffer.len() {
            return Err(DecodeError::BufferTooShort);
        }
        let bytes = &self.buffer[self.offset..self.offset + len];
        let string = std::str::from_utf8(bytes).map_err(DecodeError::Utf8Error)?;
        self.offset += len;
        Ok(string.to_string())
    }
}

/// Decode a command buffer and apply to the document
pub fn decode_command_buffer(
    buffer: &[u8],
    doc: &mut BaseDocument,
    id_mapping: &mut IdMapping,
) -> Result<(), DecodeError> {
    let mut decoder = CommandDecoder::new(buffer);
    decoder.decode_all(doc, id_mapping)
}
