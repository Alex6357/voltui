use blitz_dom::BaseDocument;
use rquickjs::{Context, Function, Object, Result as JsResult, TypedArray, Value};
use std::cell::RefCell;
use std::sync::{Arc, Mutex};

use crate::id_mapping::IdMapping;

// Thread-local storage for command buffer
thread_local! {
    static COMMAND_BUFFER: RefCell<Vec<u8>> = RefCell::new(Vec::with_capacity(1024 * 1024));
}

/// Setup the JS shim with the new native bridge architecture
pub(crate) fn setup_js_shim(_doc: Arc<Mutex<BaseDocument>>, js_context: &Context) -> JsResult<()> {
    js_context.with(|ctx| {
        // Get global object
        let global = ctx.globals();

        // Create __volt_native object
        let volt_native = Object::new(ctx.clone())?;

        // === Command Buffer Operations ===

        // getCommandBuffer: Returns the current command buffer as Uint8Array
        let ctx_clone = ctx.clone();
        let get_cmd_buffer = Function::new(ctx.clone(), move || -> JsResult<Value> {
            COMMAND_BUFFER.with(|buf| {
                let data = buf.borrow();
                if data.is_empty() {
                    Ok(Value::new_null(ctx_clone.clone()))
                } else {
                    // Create a TypedArray with a copy of the data
                    let typed_array = TypedArray::<u8>::new(ctx_clone.clone(), data.clone())?;
                    // Return the typed array as a Value
                    Ok(typed_array.into_value())
                }
            })
        })?;
        volt_native.set("getCommandBuffer", get_cmd_buffer)?;

        // clearCommandBuffer: Clear the command buffer
        let clear_cmd_buffer = Function::new(ctx.clone(), || {
            COMMAND_BUFFER.with(|buf| {
                buf.borrow_mut().clear();
            });
        })?;
        volt_native.set("clearCommandBuffer", clear_cmd_buffer)?;

        // === Force Flush Operations ===

        // forceFlushAndGetLayout: Returns layout info as Object
        let ctx_for_layout = ctx.clone();
        let get_layout = Function::new(ctx.clone(), move || -> JsResult<Object> {
            let obj = Object::new(ctx_for_layout.clone())?;
            obj.set("offsetX", 0.0)?;
            obj.set("offsetY", 0.0)?;
            obj.set("offsetWidth", 100.0)?;
            obj.set("offsetHeight", 50.0)?;
            Ok(obj)
        })?;
        volt_native.set("forceFlushAndGetLayout", get_layout)?;

        // forceFlushAndGetClientRect: Returns client rect as Object
        let ctx_for_rect = ctx.clone();
        let get_rect = Function::new(ctx.clone(), move || -> JsResult<Object> {
            let obj = Object::new(ctx_for_rect.clone())?;
            obj.set("x", 0.0)?;
            obj.set("y", 0.0)?;
            obj.set("width", 100.0)?;
            obj.set("height", 50.0)?;
            obj.set("top", 0.0)?;
            obj.set("right", 100.0)?;
            obj.set("bottom", 50.0)?;
            obj.set("left", 0.0)?;
            Ok(obj)
        })?;
        volt_native.set("forceFlushAndGetClientRect", get_rect)?;

        // === Event System ===

        // setEventHandler: Register JS callback for events (MVP stub)
        let set_handler = Function::new(ctx.clone(), move |_callback: Function| {
            // MVP: Event handler registration is a stub
            // In the future, we'll store the callback and invoke it when events occur
        })?;
        volt_native.set("setEventHandler", set_handler)?;

        // Bind __volt_native to global
        global.set("__volt_native", volt_native)?;

        // === QuickJS Built-in Functions ===

        // print: Direct output for debugging (QuickJS standard)
        let print_func = Function::new(ctx.clone(), move |msg: String| {
            println!("[JS] {}", msg);
        })?;
        global.set("print", print_func)?;

        // console.log compatibility
        let console_obj = Object::new(ctx.clone())?;
        let ctx_clone = ctx.clone();
        let console_log = Function::new(ctx.clone(), move |msg: String| {
            println!("[JS LOG] {}", msg);
        })?;
        console_obj.set("log", console_log)?;
        global.set("console", console_obj)?;

        Ok(())
    })
}

/// Get a copy of the current command buffer
pub fn take_command_buffer() -> Vec<u8> {
    COMMAND_BUFFER.with(|buf| {
        let mut buffer = buf.borrow_mut();
        let data = buffer.clone();
        buffer.clear();
        data
    })
}

/// Process a command buffer from JS
pub fn process_command_buffer(
    _js_context: &Context,
    _doc: &mut BaseDocument,
    _id_mapping: &mut IdMapping,
) -> JsResult<()> {
    println!("[FFI-PROCESSOR] === Starting FFI Command Processing ===");

    // MVP: Commands are handled via direct FFI calls through QuickJS
    // The DOM operations from JS are executed immediately via the __volt_native API
    // rather than being batched in a command buffer

    println!("[FFI-PROCESSOR] Note: DOM operations use direct FFI calls");
    println!("[FFI-PROCESSOR] - createElement -> Immediate Rust call");
    println!("[FFI-PROCESSOR] - setAttribute -> Immediate Rust call");
    println!("[FFI-PROCESSOR] - appendChild -> Immediate Rust call");
    println!("[FFI-PROCESSOR] Command buffer (for batching): Empty in MVP");

    // Take any pending command buffer (currently unused in MVP)
    let buffer = take_command_buffer();
    if buffer.is_empty() {
        println!("[FFI-PROCESSOR] No batched commands in buffer");
    } else {
        println!(
            "[FFI-PROCESSOR] Processing {} bytes of command buffer",
            buffer.len()
        );
        // In future: decode_command_buffer(&buffer, doc, id_mapping)
    }

    println!("[FFI-PROCESSOR] === FFI Command Processing Complete ===\n");
    Ok(())
}
