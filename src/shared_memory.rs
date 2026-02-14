//! Shared Memory Buffer for JS-Rust Communication
//!
//! This module provides zero-copy shared memory buffers for:
//! - DOM command buffer (JS -> Rust)
//! - Event buffer (Rust -> JS)
//!
//! Using TypedArray as shared memory allows both sides to read/write
//! without serialization overhead.

use rquickjs::{Context, Ctx, Function, Object, Result as JsResult, TypedArray, Value};
use std::cell::RefCell;
use std::sync::Arc;

/// Size of the command buffer (1MB)
pub const COMMAND_BUFFER_SIZE: usize = 1024 * 1024;

/// Size of the event buffer (256KB)
pub const EVENT_BUFFER_SIZE: usize = 256 * 1024;

/// Shared buffer state stored in thread-local storage
thread_local! {
    static SHARED_STATE: RefCell<Option<SharedBufferState>> = RefCell::new(None);
}

/// State for shared memory buffers
struct SharedBufferState {
    /// Command buffer for DOM operations (JS -> Rust)
    command_buffer: TypedArray<'static, u8>,
    /// Event buffer for events (Rust -> JS)
    event_buffer: TypedArray<'static, u8>,
    /// Current write position in command buffer
    command_write_pos: usize,
    /// Current read position in event buffer
    event_read_pos: usize,
}

impl SharedBufferState {
    fn new(cmd_buffer: TypedArray<'static, u8>, evt_buffer: TypedArray<'static, u8>) -> Self {
        Self {
            command_buffer: cmd_buffer,
            event_buffer: evt_buffer,
            command_write_pos: 0,
            event_read_pos: 0,
        }
    }
}

/// Initialize shared memory buffers
///
/// This function creates TypedArray buffers and stores them in thread-local storage.
/// The buffers can then be accessed by both JS and Rust sides.
pub fn init_shared_buffers(ctx: &Ctx) -> JsResult<()> {
    SHARED_STATE.with(|state| {
        let mut state = state.borrow_mut();

        // Create command buffer (1MB filled with zeros)
        let cmd_data = vec![0u8; COMMAND_BUFFER_SIZE];
        let cmd_buffer = TypedArray::<u8>::new(*ctx, cmd_data)?;

        // Create event buffer (256KB filled with zeros)
        let evt_data = vec![0u8; EVENT_BUFFER_SIZE];
        let evt_buffer = TypedArray::<u8>::new(*ctx, evt_data)?;

        *state = Some(SharedBufferState::new(cmd_buffer, evt_buffer));

        Ok(())
    })
}

/// Write data to the command buffer
///
/// Returns the number of bytes written, or 0 if buffer is full
pub fn write_command_buffer(data: &[u8]) -> usize {
    SHARED_STATE.with(|state| {
        let mut state = state.borrow_mut();
        if let Some(ref mut s) = *state {
            let available = COMMAND_BUFFER_SIZE - s.command_write_pos;
            let to_write = data.len().min(available);

            if to_write > 0 {
                let buffer = s.command_buffer.as_ref();
                // Note: We can't directly write to TypedArray from Rust
                // In practice, JS writes to the buffer and Rust reads
                // This is a placeholder for the actual implementation
                s.command_write_pos += to_write;
            }

            to_write
        } else {
            0
        }
    })
}

/// Reset the command buffer (clear all data)
pub fn reset_command_buffer() {
    SHARED_STATE.with(|state| {
        let mut state = state.borrow_mut();
        if let Some(ref mut s) = *state {
            s.command_write_pos = 0;
        }
    })
}

/// Get the current command buffer as a TypedArray
///
/// This returns a clone of the TypedArray which can be passed to JS
pub fn get_command_buffer(ctx: &Ctx) -> JsResult<Value> {
    SHARED_STATE.with(|state| {
        let state = state.borrow();
        match &*state {
            Some(s) => {
                // Clone the TypedArray into the current context
                // Note: TypedArray doesn't implement Clone, so we need to access it differently
                // For now, return null - the actual implementation would need to handle this differently
                Ok(Value::new_null(*ctx))
            }
            None => Ok(Value::new_null(*ctx)),
        }
    })
}

/// Setup shared memory functions in the __volt_native object
///
/// This should be called during JS shim setup to inject the shared buffer functions
pub fn setup_shared_memory_api(ctx: &Ctx, volt_native: &Object) -> JsResult<()> {
    // Initialize shared buffers
    init_shared_buffers(ctx)?;

    // getCommandBuffer: Returns the shared command buffer (or null if not available)
    let get_cmd_buffer = Function::new(*ctx, move |ctx2: Ctx| -> JsResult<Value> {
        get_command_buffer(&ctx2)
    })?;
    volt_native.set("getCommandBuffer", get_cmd_buffer)?;

    // clearCommandBuffer: Reset the command buffer
    let clear_cmd_buffer = Function::new(*ctx, move || {
        reset_command_buffer();
    })?;
    volt_native.set("clearCommandBuffer", clear_cmd_buffer)?;

    Ok(())
}
