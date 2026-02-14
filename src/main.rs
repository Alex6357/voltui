use blitz_dom::{BaseDocument, DocumentConfig};
use rquickjs::{Context as JsContext, Runtime as JsRuntime, Value};
use std::sync::{Arc, Mutex};

mod command;
mod id_mapping;
mod jsshim;
mod layout_query;

fn main() -> rquickjs::Result<()> {
    // Initialize QuickJS
    let js_runtime = JsRuntime::new().unwrap();
    let js_context = JsContext::full(&js_runtime).unwrap();

    // Create Blitz-DOM document
    let doc = Arc::new(Mutex::new(BaseDocument::new(DocumentConfig::default())));
    let id_mapping = Arc::new(Mutex::new(id_mapping::IdMapping::new()));

    // Setup JS shim
    jsshim::setup_js_shim(doc.clone(), &js_context)?;

    // Load and execute JS shim
    let js_shim = include_str!("../jsshim/dist/global.js");
    let _ = js_context.with(|ctx| {
        if let Err(e) = ctx.eval::<(), _>(js_shim) {
            eprintln!("[Volt] Error loading JS shim:");
            handle_js_error(ctx, e);
            return Ok::<(), rquickjs::Error>(());
        }

        eprintln!("JS shim loaded successfully");

        // Load and execute the interop and timing test
        let test_js = include_str!("../examples/test-interop-timing.js");

        if let Err(e) = ctx.eval::<(), _>(test_js) {
            eprintln!("[Volt] Error executing interop test:");
            handle_js_error(ctx, e);
            return Ok::<(), rquickjs::Error>(());
        }

        println!("[Volt] Interop test suite completed");

        // Now simulate the button click
        println!("[Volt] Simulating button click...");

        // Get the button element by ID
        let result: rquickjs::Result<Value> = ctx.eval(
            r#"
            // Get the button element by ID (use a different variable name to avoid redeclaration)
            const __test_btn = document.getElementById('test-btn');
            if (!__test_btn) {
                print('ERROR: Button with id "test-btn" not found!');
                null
            } else {
                print('Button found, creating click event...');
                // Create a click event
                const __click_event = new MouseEvent('click', {
                    bubbles: true,
                    cancelable: true,
                    button: 0,
                    clientX: 100,
                    clientY: 50
                });
                // Dispatch the event
                __test_btn.dispatchEvent(__click_event);
                print('Click event dispatched successfully!');
                true
            }
        "#,
        );

        match result {
            Ok(_) => println!("[Volt] Button click simulation completed"),
            Err(e) => {
                eprintln!("[Volt] Error simulating button click:");
                handle_js_error(ctx, e);
            }
        }

        Ok(())
    });

    // MVP: Process command buffer once after JS execution
    {
        println!("\n========================================");
        println!("[CMD-PROCESSOR] Starting command processing");
        println!("========================================\n");

        let mut doc_guard = doc.lock().unwrap();
        let mut id_guard = id_mapping.lock().unwrap();

        println!("[CMD-PROCESSOR] Locked document and ID mapping");

        match jsshim::process_command_buffer(&js_context, &mut *doc_guard, &mut *id_guard) {
            Ok(_) => {
                println!("[CMD-PROCESSOR] ✓ Command buffer processed successfully");
            }
            Err(e) => {
                eprintln!("[CMD-PROCESSOR] ✗ Failed to process command buffer: {}", e);
            }
        }

        // Resolve styles and layout
        println!("\n[CMD-PROCESSOR] Resolving document styles and layout...");
        doc_guard.resolve(0.0);

        // Debug: Print document structure
        println!("[CMD-PROCESSOR] Document resolved");
        println!(
            "[CMD-PROCESSOR] Node count: {}",
            doc_guard.root_node().children.len()
        );

        println!("\n========================================");
        println!("[CMD-PROCESSOR] Command processing complete");
        println!("========================================\n");
    }

    // MVP: Single frame execution - no event loop yet
    println!("[Volt] MVP execution complete");

    Ok(())
}

fn handle_js_error(ctx: rquickjs::Ctx, e: rquickjs::Error) {
    eprintln!("[Volt] JavaScript Error:");

    if e.is_exception() {
        eprintln!("  Type: JavaScript Exception");

        let exc = ctx.catch();

        if let Some(obj) = exc.as_object() {
            // Try to get message property
            if let Ok(msg) = obj.get::<_, String>("message") {
                eprintln!("  Message: {}", msg);
            }
            if let Ok(name) = obj.get::<_, String>("name") {
                eprintln!("  Name: {}", name);
            }
            if let Ok(stack) = obj.get::<_, String>("stack") {
                eprintln!("  Stack:");
                eprintln!("{}", stack);
            }
        } else if let Some(str_val) = exc.as_string() {
            eprintln!("  Exception: {:?}", str_val);
        } else {
            eprintln!("  Exception: {:?}", exc);
        }
    } else {
        eprintln!("  Type: Rust Error");
        eprintln!("  Details: {}", e);
    }
}
