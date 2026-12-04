// spec: CITY-PLANET-R015.2
//! Builds encoded node trees the way the node editor does, for tests.

/// A node of a tree to encode.
pub enum Tree {
    Node {
        id: u8,
        /// Member variables that differ from their default: index and raw value.
        vars: Vec<(u8, u32)>,
        /// Whether the node type has a source list, and its sources.
        sources: Option<Vec<Tree>>,
        /// Hybrid members that differ from their default.
        hybrids: Vec<(u8, Hybrid)>,
    },
    /// A node written before, by the order in which nodes ended.
    Reference(u16),
}

pub enum Hybrid {
    Value(f32),
    Node(Tree),
}

#[derive(Default)]
struct Stream {
    bytes: Vec<u8>,
    ends: u8,
}

impl Stream {
    fn flush(&mut self) {
        if self.ends > 0 {
            let tag = 4 | ((self.ends - 1) << 3);
            self.ends = 0;
            self.bytes.push(tag);
        }
    }

    fn push(&mut self, bytes: &[u8]) {
        self.flush();
        self.bytes.extend_from_slice(bytes);
    }

    fn write(&mut self, tree: &Tree, ended: &mut u16) {
        match tree {
            Tree::Reference(index) => {
                self.push(&[u8::MAX]);
                self.push(&index.to_le_bytes());
            }
            Tree::Node {
                id,
                vars,
                sources,
                hybrids,
            } => {
                self.push(&[*id]);
                for (index, value) in vars {
                    self.push(&[*index << 3]);
                    self.push(&value.to_le_bytes());
                }
                if let Some(sources) = sources {
                    self.push(&[1 | ((sources.len() as u8) << 3)]);
                    for source in sources {
                        self.write(source, ended);
                    }
                }
                for (index, hybrid) in hybrids {
                    match hybrid {
                        Hybrid::Value(value) => {
                            self.push(&[3 | (*index << 3)]);
                            self.push(&value.to_le_bytes());
                        }
                        Hybrid::Node(node) => {
                            self.push(&[2 | (*index << 3)]);
                            self.write(node, ended);
                        }
                    }
                }
                self.ends += 1;
                if self.ends >= 32 {
                    self.flush();
                }
                *ended += 1;
            }
        }
    }
}

const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

fn base64(bytes: &[u8]) -> String {
    let mut text = String::new();
    for group in bytes.chunks(3) {
        let triple = group.iter().enumerate().fold(0u32, |acc, (index, byte)| {
            acc | (u32::from(*byte) << (16 - 8 * index))
        });
        for slot in 0..4 {
            if slot <= group.len() {
                text.push(char::from(
                    TABLE[((triple >> (18 - 6 * slot)) & 63) as usize],
                ));
            } else {
                text.push('=');
            }
        }
    }
    text
}

/// The encoded text of a tree.
pub fn encode(tree: &Tree) -> String {
    let mut stream = Stream::default();
    stream.write(tree, &mut 0);
    stream.flush();
    base64(&stream.bytes)
}

/// A node without members.
pub fn leaf(id: u8) -> Tree {
    Tree::Node {
        id,
        vars: Vec::new(),
        sources: None,
        hybrids: Vec::new(),
    }
}

/// A `Constant` node.
pub fn constant(value: f32) -> Tree {
    Tree::Node {
        id: 0,
        vars: vec![(0, value.to_bits())],
        sources: None,
        hybrids: Vec::new(),
    }
}

/// A tree with exactly `count` nodes, built from `Add` (two inputs), `Abs` (one) and `Constant`.
pub fn with_nodes(count: usize) -> Tree {
    assert!(count >= 1);
    if count == 1 {
        return constant(0.5);
    }
    if count.is_multiple_of(2) {
        return Tree::Node {
            id: 25,
            vars: Vec::new(),
            sources: Some(vec![with_nodes(count - 1)]),
            hybrids: Vec::new(),
        };
    }
    let left = ((count - 1) / 2) | 1;
    Tree::Node {
        id: 21,
        vars: Vec::new(),
        sources: Some(vec![with_nodes(left)]),
        hybrids: vec![(0, Hybrid::Node(with_nodes(count - 1 - left)))],
    }
}

/// An `Add` node over two constants, so a tree of `2^depth` leaves has `2^(depth + 1) - 1` nodes.
pub fn adds(depth: u32) -> Tree {
    if depth == 0 {
        return constant(0.5);
    }
    Tree::Node {
        id: 21,
        vars: Vec::new(),
        sources: Some(vec![adds(depth - 1)]),
        hybrids: vec![(0, Hybrid::Node(adds(depth - 1)))],
    }
}
