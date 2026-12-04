// spec: CITY-PLANET-R015.2
//! The decoded noise graph: an arena of nodes with one root.

use std::borrow::Cow;
use std::fmt;

/// A graph holds at most this many nodes.
pub const MAX_NODES: usize = 256;
/// A graph is at most this deep.
pub const MAX_DEPTH: usize = 32;
/// The most member variables of any supported node.
pub const MAX_VARS: usize = 8;
/// The most source inputs of any supported node.
pub const MAX_SOURCES: usize = 2;
/// The most hybrid inputs of any supported node.
pub const MAX_HYBRIDS: usize = 4;
/// Values a node derives from its members when they are set.
pub const MAX_DERIVED: usize = 16;

/// A typed refusal of a graph. The code is the first word of every message.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum GraphError {
    /// A node, or a node option, is outside the supported set. Carries its name.
    Unsupported(String),
    /// The graph has too many nodes or is too deep.
    Limit(String),
    /// The encoded string does not follow the format.
    Malformed(String),
}

impl GraphError {
    /// The stable refusal code.
    pub fn code(&self) -> &'static str {
        match self {
            GraphError::Unsupported(_) => "NOISE_GRAPH_UNSUPPORTED",
            GraphError::Limit(_) => "NOISE_GRAPH_LIMIT",
            GraphError::Malformed(_) => "NOISE_GRAPH_MALFORMED",
        }
    }
}

impl fmt::Display for GraphError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let detail = match self {
            GraphError::Unsupported(text)
            | GraphError::Limit(text)
            | GraphError::Malformed(text) => text,
        };
        write!(f, "{} {}", self.code(), detail)
    }
}

impl std::error::Error for GraphError {}

/// The supported nodes, named as the metadata of the pinned tool version names them.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum NodeKind {
    Constant,
    Value,
    Perlin,
    Simplex,
    SuperSimplex,
    CellularValue,
    CellularDistance,
    FractalFBm,
    FractalRidged,
    PingPong,
    DomainScale,
    DomainOffset,
    DomainRotate,
    DomainAxisScale,
    DomainWarpGradient,
    DomainWarpFractalProgressive,
    DomainWarpFractalIndependent,
    Add,
    Subtract,
    Multiply,
    Divide,
    Min,
    Max,
    MinSmooth,
    MaxSmooth,
    Abs,
    Fade,
    Remap,
    Terrace,
}

/// A hybrid input: a constant or the output of an earlier node.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Hybrid {
    Const(f32),
    Node(u16),
}

/// The members of a node, as the tool stores them.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Params {
    /// Float, integer and enum members as raw 32-bit values, in metadata order.
    pub vars: [u32; MAX_VARS],
    /// Source inputs as arena indexes, in metadata order.
    pub sources: [u16; MAX_SOURCES],
    /// Hybrid inputs, in metadata order.
    pub hybrids: [Hybrid; MAX_HYBRIDS],
    /// Values the tool computes when a member is set (frequency, output range, rotation).
    pub derived: [f32; MAX_DERIVED],
}

/// One node of the arena.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Node {
    pub kind: NodeKind,
    pub params: Params,
}

/// A decoded graph: an arena with one root, and the registry values that place it on a body.
#[derive(Debug, Clone, PartialEq)]
pub struct NodeGraph<'a> {
    /// Children come before parents, so the root is the last node.
    pub nodes: Cow<'a, [Node]>,
    /// Arena index of the root.
    pub root: usize,
    /// The input point is the unit direction times this.
    pub frequency: f32,
    /// The output is scaled by this, in metres.
    pub amplitude_m: f32,
    /// Added to the world seed.
    pub seed_offset: i32,
}
