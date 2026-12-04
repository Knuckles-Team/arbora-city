// spec: CITY-PLANET-R015.4
//! The graphs of `graphs/graphs.json`, decoded by `build.rs` and embedded as constants.

use std::borrow::Cow;

use super::model::{Hybrid, Node, NodeGraph, NodeKind, Params};

impl<'a> NodeGraph<'a> {
    /// A graph over borrowed nodes, usable in a constant.
    pub const fn from_static(
        nodes: &'a [Node],
        root: usize,
        frequency: f32,
        amplitude_m: f32,
        seed_offset: i32,
    ) -> NodeGraph<'a> {
        NodeGraph {
            nodes: Cow::Borrowed(nodes),
            root,
            frequency,
            amplitude_m,
            seed_offset,
        }
    }
}

include!(concat!(env!("OUT_DIR"), "/graphs.rs"));
