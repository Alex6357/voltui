//! 极简 Mock DOM 实现
//!
//! 用于验证 JS-Rust 互操作性，不替代 blitz-dom
//! 仅支持5个核心操作：create_element, create_text, append_child, set_attribute, set_style

use std::collections::HashMap;
use tracing::{debug, trace};

/// Mock DOM 节点
#[derive(Debug, Clone)]
pub struct MockNode {
    /// 节点 ID（Rust 侧）
    pub id: u64,

    /// 节点类型
    pub node_type: MockNodeType,

    /// 父节点 ID（None 表示根节点）
    pub parent: Option<u64>,

    /// 子节点 ID 列表
    pub children: Vec<u64>,

    /// 属性映射
    pub attributes: HashMap<String, String>,

    /// 样式映射（新增）
    pub styles: HashMap<String, String>,
}

#[derive(Debug, Clone)]
pub enum MockNodeType {
    Element { tag: String },
    Text { content: String },
}

/// 节点信息（返回给 Rust 测试代码）
#[derive(Debug)]
pub struct NodeInfo {
    pub id: u64,
    pub tag: Option<String>,
    pub text_content: Option<String>,
    pub child_count: usize,
    pub attribute_names: Vec<String>,
    pub style_properties: Vec<String>, // 新增
}

/// Mock DOM 文档
pub struct MockDocument {
    /// 所有节点存储
    nodes: HashMap<u64, MockNode>,

    /// 根节点 ID
    root_id: u64,

    /// 下一个可用 ID
    next_id: u64,

    /// 操作日志（用于验证时序）
    operation_log: Vec<String>,
}

impl MockDocument {
    pub fn new() -> Self {
        let mut doc = Self {
            nodes: HashMap::new(),
            root_id: 0,
            next_id: 1,
            operation_log: Vec::new(),
        };

        // 创建根节点
        let root = MockNode {
            id: 0,
            node_type: MockNodeType::Element {
                tag: "document".to_string(),
            },
            parent: None,
            children: Vec::new(),
            attributes: HashMap::new(),
            styles: HashMap::new(),
        };
        doc.nodes.insert(0, root);
        doc.root_id = 0;

        trace!("mock_dom: Initialized with root node (id=0)");
        doc
    }

    /// 创建元素节点
    pub fn create_element(&mut self, tag: &str) -> u64 {
        let id = self.next_id;
        self.next_id += 1;

        let node = MockNode {
            id,
            node_type: MockNodeType::Element {
                tag: tag.to_string(),
            },
            parent: None,
            children: Vec::new(),
            attributes: HashMap::new(),
            styles: HashMap::new(),
        };

        self.nodes.insert(id, node);

        let log = format!("CREATE_ELEMENT id={} tag={}", id, tag);
        trace!("mock_dom: {}", log);
        self.operation_log.push(log);

        id
    }

    /// 创建文本节点
    pub fn create_text_node(&mut self, content: &str) -> u64 {
        let id = self.next_id;
        self.next_id += 1;

        let node = MockNode {
            id,
            node_type: MockNodeType::Text {
                content: content.to_string(),
            },
            parent: None,
            children: Vec::new(),
            attributes: HashMap::new(),
            styles: HashMap::new(),
        };

        self.nodes.insert(id, node);

        let log = format!("CREATE_TEXT id={} content={}", id, content);
        trace!("mock_dom: {}", log);
        self.operation_log.push(log);

        id
    }

    /// 追加子节点
    pub fn append_child(&mut self, parent_id: u64, child_id: u64) {
        // 从 parent 的 children 中移除 child（如果存在）
        if let Some(child) = self.nodes.get(&child_id) {
            if let Some(old_parent_id) = child.parent {
                if let Some(old_parent) = self.nodes.get_mut(&old_parent_id) {
                    old_parent.children.retain(|&id| id != child_id);
                }
            }
        }

        // 更新 child 的 parent
        if let Some(child) = self.nodes.get_mut(&child_id) {
            child.parent = Some(parent_id);
        }

        // 添加到新 parent 的 children
        if let Some(parent) = self.nodes.get_mut(&parent_id) {
            parent.children.push(child_id);
        }

        let log = format!("APPEND_CHILD parent={} child={}", parent_id, child_id);
        trace!("mock_dom: {}", log);
        self.operation_log.push(log);
    }

    /// 设置属性
    pub fn set_attribute(&mut self, node_id: u64, name: &str, value: &str) {
        if let Some(node) = self.nodes.get_mut(&node_id) {
            node.attributes.insert(name.to_string(), value.to_string());
        }

        let log = format!(
            "SET_ATTRIBUTE node={} name={} value={}",
            node_id, name, value
        );
        trace!("mock_dom: {}", log);
        self.operation_log.push(log);
    }

    /// 设置样式（新增）
    pub fn set_style(&mut self, node_id: u64, property: &str, value: &str) {
        if let Some(node) = self.nodes.get_mut(&node_id) {
            node.styles.insert(property.to_string(), value.to_string());
        }

        let log = format!(
            "SET_STYLE node={} property={} value={}",
            node_id, property, value
        );
        trace!("mock_dom: {}", log);
        self.operation_log.push(log);
    }

    /// 获取节点信息（用于验证）
    pub fn get_node_info(&self, node_id: u64) -> Option<NodeInfo> {
        self.nodes.get(&node_id).map(|node| {
            let (tag, text_content) = match &node.node_type {
                MockNodeType::Element { tag } => (Some(tag.clone()), None),
                MockNodeType::Text { content } => (None, Some(content.clone())),
            };

            NodeInfo {
                id: node.id,
                tag,
                text_content,
                child_count: node.children.len(),
                attribute_names: node.attributes.keys().cloned().collect(),
                style_properties: node.styles.keys().cloned().collect(),
            }
        })
    }

    /// 获取操作日志（用于验证时序）
    pub fn get_operation_log(&self) -> &[String] {
        &self.operation_log
    }

    /// 清空操作日志
    pub fn clear_operation_log(&mut self) {
        self.operation_log.clear();
    }

    /// 打印整个 DOM 树（用于调试）
    pub fn print_tree(&self, node_id: u64, indent: usize) {
        if let Some(node) = self.nodes.get(&node_id) {
            let indent_str = "  ".repeat(indent);
            match &node.node_type {
                MockNodeType::Element { tag } => {
                    debug!("{}{} (#{})", indent_str, tag, node_id);
                }
                MockNodeType::Text { content } => {
                    debug!("{}\"{}\" (#{})", indent_str, content, node_id);
                }
            }
            for &child_id in &node.children {
                self.print_tree(child_id, indent + 1);
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_create_element() {
        let mut doc = MockDocument::new();
        let id = doc.create_element("div");

        assert_eq!(id, 1); // 第一个非根节点
        assert_eq!(doc.next_id, 2);

        let node_info = doc.get_node_info(id).unwrap();
        assert_eq!(node_info.tag, Some("div".to_string()));
        assert_eq!(node_info.child_count, 0);
    }

    #[test]
    fn test_append_child() {
        let mut doc = MockDocument::new();
        let parent = doc.create_element("div");
        let child = doc.create_element("span");

        doc.append_child(parent, child);

        let parent_info = doc.get_node_info(parent).unwrap();
        assert_eq!(parent_info.child_count, 1);

        let child_info = doc.get_node_info(child).unwrap();
        assert_eq!(child_info.id, child);
    }

    #[test]
    fn test_set_style() {
        let mut doc = MockDocument::new();
        let id = doc.create_element("div");

        doc.set_style(id, "width", "100px");
        doc.set_style(id, "height", "200px");

        let node_info = doc.get_node_info(id).unwrap();
        assert!(node_info.style_properties.contains(&"width".to_string()));
        assert!(node_info.style_properties.contains(&"height".to_string()));
    }
}
