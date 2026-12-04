// spec: CITY-PLANET-R015.2
//! The modules `build.rs` and the kernel compile from the same files.

#[path = "decode.rs"]
pub mod decode;
#[path = "model.rs"]
pub mod model;
#[path = "registry.rs"]
pub mod registry;
