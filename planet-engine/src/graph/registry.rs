// spec: CITY-PLANET-R015.2
//! The metadata order of FastNoise2 1.1.1 for the supported nodes.
//!
//! The encoded tree names a node by its index in the metadata list of the tool version that wrote
//! it, so the index is part of the format. `tools/fn2-reference/fixtures/metadata-1.1.1.txt` is the
//! list as the pinned library reports it; a unit test compares this table with it.

use super::model::{MAX_HYBRIDS, MAX_SOURCES, MAX_VARS, NodeKind};

/// The type of a member variable.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum VarType {
    Float,
    Int,
    /// An enum with the given largest value.
    Enum(u32),
}

/// One member variable: its type and the default value as raw bits.
#[derive(Debug, Clone, Copy)]
pub struct VarSpec {
    pub ty: VarType,
    pub default: u32,
}

/// The members of one supported node.
#[derive(Debug)]
pub struct NodeSpec {
    pub kind: NodeKind,
    pub name: &'static str,
    pub vars: &'static [VarSpec],
    pub sources: usize,
    pub hybrids: &'static [f32],
}

const fn float(value: f32) -> VarSpec {
    VarSpec {
        ty: VarType::Float,
        default: value.to_bits(),
    }
}

const fn int(value: i32) -> VarSpec {
    VarSpec {
        ty: VarType::Int,
        default: value as u32,
    }
}

const fn choice(max: u32, value: u32) -> VarSpec {
    VarSpec {
        ty: VarType::Enum(max),
        default: value,
    }
}

/// Every node name of 1.1.1 by metadata index, supported or not, so a refusal can name the node.
pub const METADATA_NAMES: [&str; 47] = [
    "Constant",
    "White",
    "Checkerboard",
    "SineWave",
    "Gradient",
    "DistanceToPoint",
    "Simplex",
    "SuperSimplex",
    "Perlin",
    "Value",
    "CellularValue",
    "CellularDistance",
    "CellularLookup",
    "FractalFBm",
    "PingPong",
    "FractalRidged",
    "DomainWarpSimplex",
    "DomainWarpSuperSimplex",
    "DomainWarpGradient",
    "DomainWarpFractalProgressive",
    "DomainWarpFractalIndependent",
    "Add",
    "Subtract",
    "Multiply",
    "Divide",
    "Abs",
    "Min",
    "Max",
    "MinSmooth",
    "MaxSmooth",
    "SignedSquareRoot",
    "PowFloat",
    "PowInt",
    "DomainScale",
    "DomainOffset",
    "DomainRotate",
    "DomainAxisScale",
    "SeedOffset",
    "ConvertRGBA8",
    "GeneratorCache",
    "Fade",
    "Remap",
    "Terrace",
    "AddDimension",
    "RemoveDimension",
    "Modulus",
    "DomainRotatePlane",
];

const COHERENT: &[VarSpec] = &[float(100.0), int(0), float(-1.0), float(1.0)];
const FRACTAL: &[VarSpec] = &[int(3), float(2.0)];
const WARP: &[VarSpec] = &[
    float(100.0),
    int(0),
    float(1.0),
    float(1.0),
    float(1.0),
    float(1.0),
];
const CELLULAR_VALUE: &[VarSpec] = &[
    float(100.0),
    int(0),
    float(-1.0),
    float(1.0),
    choice(5, 1),
    int(0),
];
const CELLULAR_DISTANCE: &[VarSpec] = &[
    float(100.0),
    int(0),
    float(-1.0),
    float(1.0),
    choice(5, 1),
    int(0),
    int(1),
    choice(4, 0),
];

/// The supported nodes with their metadata index.
pub const SUPPORTED: [(u8, NodeSpec); 29] = [
    (
        0,
        NodeSpec {
            kind: NodeKind::Constant,
            name: "Constant",
            vars: &[float(1.0)],
            sources: 0,
            hybrids: &[],
        },
    ),
    (
        6,
        NodeSpec {
            kind: NodeKind::Simplex,
            name: "Simplex",
            vars: COHERENT,
            sources: 0,
            hybrids: &[],
        },
    ),
    (
        7,
        NodeSpec {
            kind: NodeKind::SuperSimplex,
            name: "SuperSimplex",
            vars: COHERENT,
            sources: 0,
            hybrids: &[],
        },
    ),
    (
        8,
        NodeSpec {
            kind: NodeKind::Perlin,
            name: "Perlin",
            vars: COHERENT,
            sources: 0,
            hybrids: &[],
        },
    ),
    (
        9,
        NodeSpec {
            kind: NodeKind::Value,
            name: "Value",
            vars: COHERENT,
            sources: 0,
            hybrids: &[],
        },
    ),
    (
        10,
        NodeSpec {
            kind: NodeKind::CellularValue,
            name: "CellularValue",
            vars: CELLULAR_VALUE,
            sources: 0,
            hybrids: &[1.5, 1.0, 0.0],
        },
    ),
    (
        11,
        NodeSpec {
            kind: NodeKind::CellularDistance,
            name: "CellularDistance",
            vars: CELLULAR_DISTANCE,
            sources: 0,
            hybrids: &[1.5, 1.0, 0.0],
        },
    ),
    (
        13,
        NodeSpec {
            kind: NodeKind::FractalFBm,
            name: "FractalFBm",
            vars: FRACTAL,
            sources: 1,
            hybrids: &[0.5, 0.0],
        },
    ),
    (
        14,
        NodeSpec {
            kind: NodeKind::PingPong,
            name: "PingPong",
            vars: &[],
            sources: 1,
            hybrids: &[2.0],
        },
    ),
    (
        15,
        NodeSpec {
            kind: NodeKind::FractalRidged,
            name: "FractalRidged",
            vars: FRACTAL,
            sources: 1,
            hybrids: &[0.5, 0.0],
        },
    ),
    (
        18,
        NodeSpec {
            kind: NodeKind::DomainWarpGradient,
            name: "DomainWarpGradient",
            vars: WARP,
            sources: 1,
            hybrids: &[50.0],
        },
    ),
    (
        19,
        NodeSpec {
            kind: NodeKind::DomainWarpFractalProgressive,
            name: "DomainWarpFractalProgressive",
            vars: FRACTAL,
            sources: 1,
            hybrids: &[0.5, 0.0],
        },
    ),
    (
        20,
        NodeSpec {
            kind: NodeKind::DomainWarpFractalIndependent,
            name: "DomainWarpFractalIndependent",
            vars: FRACTAL,
            sources: 1,
            hybrids: &[0.5, 0.0],
        },
    ),
    (
        21,
        NodeSpec {
            kind: NodeKind::Add,
            name: "Add",
            vars: &[],
            sources: 1,
            hybrids: &[0.0],
        },
    ),
    (
        22,
        NodeSpec {
            kind: NodeKind::Subtract,
            name: "Subtract",
            vars: &[],
            sources: 0,
            hybrids: &[0.0, 0.0],
        },
    ),
    (
        23,
        NodeSpec {
            kind: NodeKind::Multiply,
            name: "Multiply",
            vars: &[],
            sources: 1,
            hybrids: &[0.0],
        },
    ),
    (
        24,
        NodeSpec {
            kind: NodeKind::Divide,
            name: "Divide",
            vars: &[],
            sources: 0,
            hybrids: &[0.0, 0.0],
        },
    ),
    (
        25,
        NodeSpec {
            kind: NodeKind::Abs,
            name: "Abs",
            vars: &[],
            sources: 1,
            hybrids: &[],
        },
    ),
    (
        26,
        NodeSpec {
            kind: NodeKind::Min,
            name: "Min",
            vars: &[],
            sources: 1,
            hybrids: &[0.0],
        },
    ),
    (
        27,
        NodeSpec {
            kind: NodeKind::Max,
            name: "Max",
            vars: &[],
            sources: 1,
            hybrids: &[0.0],
        },
    ),
    (
        28,
        NodeSpec {
            kind: NodeKind::MinSmooth,
            name: "MinSmooth",
            vars: &[],
            sources: 1,
            hybrids: &[0.0, 0.1],
        },
    ),
    (
        29,
        NodeSpec {
            kind: NodeKind::MaxSmooth,
            name: "MaxSmooth",
            vars: &[],
            sources: 1,
            hybrids: &[0.0, 0.1],
        },
    ),
    (
        33,
        NodeSpec {
            kind: NodeKind::DomainScale,
            name: "DomainScale",
            vars: &[float(1.0)],
            sources: 1,
            hybrids: &[],
        },
    ),
    (
        34,
        NodeSpec {
            kind: NodeKind::DomainOffset,
            name: "DomainOffset",
            vars: &[],
            sources: 1,
            hybrids: &[0.0, 0.0, 0.0, 0.0],
        },
    ),
    (
        35,
        NodeSpec {
            kind: NodeKind::DomainRotate,
            name: "DomainRotate",
            vars: &[float(0.0), float(0.0), float(0.0)],
            sources: 1,
            hybrids: &[],
        },
    ),
    (
        36,
        NodeSpec {
            kind: NodeKind::DomainAxisScale,
            name: "DomainAxisScale",
            vars: &[float(1.0), float(1.0), float(1.0), float(1.0)],
            sources: 1,
            hybrids: &[],
        },
    ),
    (
        40,
        NodeSpec {
            kind: NodeKind::Fade,
            name: "Fade",
            vars: &[choice(2, 0)],
            sources: 2,
            hybrids: &[0.0, -1.0, 1.0],
        },
    ),
    (
        41,
        NodeSpec {
            kind: NodeKind::Remap,
            name: "Remap",
            vars: &[choice(1, 0)],
            sources: 1,
            hybrids: &[-1.0, 1.0, 0.0, 1.0],
        },
    ),
    (
        42,
        NodeSpec {
            kind: NodeKind::Terrace,
            name: "Terrace",
            vars: &[float(1.0)],
            sources: 1,
            hybrids: &[0.0],
        },
    ),
];

/// The spec of the node with this metadata index, or `None` when it is not supported.
pub fn supported(id: u8) -> Option<&'static NodeSpec> {
    SUPPORTED
        .iter()
        .find(|(index, _)| *index == id)
        .map(|(_, spec)| spec)
}

/// The name of any 1.1.1 node, or `None` past the end of the list.
pub fn name_of(id: u8) -> Option<&'static str> {
    METADATA_NAMES.get(usize::from(id)).copied()
}

const _: () = {
    assert!(MAX_VARS >= 8);
    assert!(MAX_SOURCES >= 2);
    assert!(MAX_HYBRIDS >= 4);
};
