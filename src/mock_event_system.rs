//! 模拟事件系统
//!
//! 用于测试按钮点击事件处理，从 Rust 侧假装触发事件
//! 通过 setEventHandler 回调将事件发送到 JS

use rquickjs::{Context, Function, Object, Value};
use std::collections::HashMap;
use tracing::{trace, warn};

/// 模拟事件系统
///
/// 管理按钮点击处理器的注册和模拟触发
pub struct MockEventSystem {
    /// 按钮 ID 到处理器列表的映射
    click_handlers: HashMap<String, Vec<Function>>,

    /// 事件上下文（用于创建事件对象）
    context: Context,

    /// 事件日志（用于验证）
    event_log: Vec<String>,
}

impl MockEventSystem {
    /// 创建新的模拟事件系统
    ///
    /// # 参数
    /// - `context`: QuickJS 上下文，用于创建事件对象
    pub fn new(context: Context) -> Self {
        trace!("mock_event_system: Creating new MockEventSystem");

        Self {
            click_handlers: HashMap::new(),
            context,
            event_log: Vec::new(),
        }
    }

    /// 注册按钮点击处理器
    ///
    /// # 参数
    /// - `element_id`: 按钮元素 ID
    /// - `callback`: JS 回调函数
    pub fn register_click_handler(&mut self, element_id: &str, callback: Function) {
        trace!(
            "mock_event_system: Registering click handler for element_id='{}'",
            element_id
        );

        let handlers = self
            .click_handlers
            .entry(element_id.to_string())
            .or_default();

        let handler_count_before = handlers.len();
        handlers.push(callback);
        let handler_count_after = handlers.len();

        trace!(
            "mock_event_system: Handler registered. Total handlers for '{}': {} (was {})",
            element_id,
            handler_count_after,
            handler_count_before
        );

        let log = format!(
            "REGISTER_CLICK_HANDLER element_id={} total_handlers={}",
            element_id, handler_count_after
        );
        self.event_log.push(log);
    }

    /// 模拟按钮点击（Rust 侧假装触发）
    ///
    /// # 参数
    /// - `button_id`: 按钮元素 ID
    pub fn simulate_button_click(&self, button_id: &str) {
        trace!("");
        trace!("=================================================================");
        trace!(
            "mock_event_system: === SIMULATING BUTTON CLICK: '{}' ===",
            button_id
        );
        trace!("=================================================================");

        // 记录到事件日志
        let log = format!("SIMULATE_BUTTON_CLICK button_id={}", button_id);
        self.event_log.push(log.clone());

        // 查找处理器
        let handlers = match self.click_handlers.get(button_id) {
            Some(h) => {
                trace!(
                    "mock_event_system: Found {} registered handler(s) for button '{}'",
                    h.len(),
                    button_id
                );
                h
            }
            None => {
                warn!(
                    "mock_event_system: No click handlers registered for button '{}'",
                    button_id
                );
                trace!("mock_event_system: === BUTTON CLICK SIMULATION COMPLETE (no handlers) ===");
                return;
            }
        };

        // 调用每个处理器
        for (idx, handler) in handlers.iter().enumerate() {
            trace!("");
            trace!(
                "mock_event_system: [Handler {}/{}] Invoking...",
                idx + 1,
                handlers.len()
            );

            // 创建模拟的 MouseEvent 对象
            trace!(
                "mock_event_system: [Handler {}/{}] Creating MouseEvent object",
                idx + 1,
                handlers.len()
            );

            let event_obj =
                Object::new(self.context.clone()).expect("Failed to create event object");

            // 设置事件属性
            event_obj.set("type", "click").expect("Failed to set type");
            event_obj
                .set("target", button_id)
                .expect("Failed to set target");
            event_obj
                .set("currentTarget", button_id)
                .expect("Failed to set currentTarget");
            event_obj.set("button", 0).expect("Failed to set button"); // 左键
            event_obj
                .set("clientX", 100.0)
                .expect("Failed to set clientX");
            event_obj
                .set("clientY", 50.0)
                .expect("Failed to set clientY");
            event_obj
                .set("screenX", 100.0)
                .expect("Failed to set screenX");
            event_obj
                .set("screenY", 50.0)
                .expect("Failed to set screenY");
            event_obj
                .set("bubbles", true)
                .expect("Failed to set bubbles");
            event_obj
                .set("cancelable", true)
                .expect("Failed to set cancelable");
            event_obj
                .set("defaultPrevented", false)
                .expect("Failed to set defaultPrevented");
            event_obj
                .set("timeStamp", 0.0)
                .expect("Failed to set timeStamp");

            trace!(
                "mock_event_system: [Handler {}/{}] Event object created: type='click', target='{}', button=0",
                idx + 1,
                handlers.len(),
                button_id
            );

            // 调用 JS 回调
            trace!(
                "mock_event_system: [Handler {}/{}] Calling JS handler with event object...",
                idx + 1,
                handlers.len()
            );

            match handler.call::<_, ()>((event_obj,)) {
                Ok(_) => {
                    trace!(
                        "mock_event_system: [Handler {}/{}] ✓ JS handler completed successfully",
                        idx + 1,
                        handlers.len()
                    );
                }
                Err(e) => {
                    warn!(
                        "mock_event_system: [Handler {}/{}] ✗ JS handler failed: {:?}",
                        idx + 1,
                        handlers.len(),
                        e
                    );
                }
            }
        }

        trace!("");
        trace!("=================================================================");
        trace!("mock_event_system: === BUTTON CLICK SIMULATION COMPLETE ===");
        trace!("=================================================================");
        trace!("");
    }

    /// 获取事件日志（用于验证）
    pub fn get_event_log(&self) -> &[String] {
        &self.event_log
    }

    /// 清空事件日志
    pub fn clear_event_log(&mut self) {
        self.event_log.clear();
    }

    /// 获取已注册的处理器数量
    pub fn get_handler_count(&self, element_id: &str) -> usize {
        self.click_handlers
            .get(element_id)
            .map(|h| h.len())
            .unwrap_or(0)
    }

    /// 获取所有已注册的元素 ID
    pub fn get_registered_elements(&self) -> Vec<&String> {
        self.click_handlers.keys().collect()
    }
}
