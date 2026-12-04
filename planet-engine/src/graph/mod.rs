// spec: CITY-PLANET-R015.2
//! Terrain recipes are committed noise node graphs, decoded at build time and evaluated here in
//! scalar Rust (`CITY-PLANET-R015`).

pub mod embedded;
pub mod eval;
#[cfg(any(test, feature = "registry"))]
pub mod manifest;
mod shared;
#[cfg(test)]
pub mod testing;

pub use shared::{decode, model, registry};
