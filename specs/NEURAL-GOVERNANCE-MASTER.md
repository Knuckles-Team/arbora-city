# Spec: Neural Governance & Procedural Planet — Master Summary

## Overview

This document summarizes the full architecture for:
1. **Procedural Planet Generation** — Real-world elevation mapping (Everest to Mariana Trench)
2. **Neural Governance System** — Multi-settlement AI governors with online learning

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        Arbora City Engine                               │
│                                                                         │
│  ┌─────────────────────┐  ┌─────────────────────┐  ┌────────────────┐ │
│  │  Planet Generation   │  │  Neural Governance  │  │  Settlement    │ │
│  │                     │  │                     │  │  Simulation    │ │
│  │  ┌───────────────┐  │  │  ┌───────────────┐  │  │                │ │
│  │  │ Noise 3D (FBM) │  │  │  │ Actor NN (xN) │  │  │  Economy       │ │
│  │  │ Simplex Noise  │  │  │  │ 32→64→64→64→10│  │  │  Workers       │ │
│  │  │ Multi-octave   │  │  │  │ Softmax       │  │  │ Allocation     │ │
│  │  │ FBM            │  │  │  │               │  │  │                │ │
│  │  └───────────────┘  │  │  │ Critic NN     │  │  │                │ │
│  │                     │  │  │ Shared (train) │  │  │                │ │
│  │  ┌───────────────┐  │  │  │               │  │  │                │ │
│  │  │ Biome Mapping │  │  │  │ PPO Trainer   │  │  │                │ │
│  │  │ Elevation→Color│  │  │  │ Online update │  │  │                │ │
│  │  │ 12 Biomes     │  │  │  │ every 100 ticks│  │  │                │ │
│  │  └───────────────┘  │  │  └───────────────┘  │  │                │ │
│  │                     │  │                     │  │                │ │
│  │  ┌───────────────┐  │  │                     │  │                │ │
│  │  │ Elevation Map │  │  │                     │  │                │ │
│  │  │ Mariana: -11k │  │  │                     │  │                │ │
│  │  │ Everest:  8.8k │  │  │                     │  │                │ │
│  │  └───────────────┘  │  │                     │  │                │ │
│  └─────────────────────┘  │  └─────────────────────┘  │                │ │
│                           │                           │                │ │
│  ┌────────────────────────────────────────────────────────────────┐  │ │
│  │                    PRIORITY VECTOR (10 dims)                   │  │ │
│  │  food, housing, military, trade, tech, infrastructure,         │  │ │
│  │  explore, defend, research, trade                              │  │ │
│  └────────────────────────────────────────────────────────────────┘  │ │
│                              ↓                                        │ │
│  ┌────────────────────────────────────────────────────────────────┐  │ │
│  │                    WORKER ALLOCATOR                            │  │ │
│  │  priority vector → concrete worker distribution                │  │ │
│  │  constrained by: available workers, resources, terrain         │  │ │
│  └────────────────────────────────────────────────────────────────┘  │ │
│                              ↓                                        │ │
│  ┌────────────────────────────────────────────────────────────────┐  │ │
│  │                    SETTLEMENT LOOP                             │  │ │
│  │  state → actor → priority → allocator → workers → buildings    │  │ │
│  └────────────────────────────────────────────────────────────────┘  │ │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                     VISUALIZATION PANEL (toggleable)             │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐   │  │
│  │  │ Priority │  │  Weights │  │ Learning │  │ Workforce  │   │  │
│  │  │   Bars   │  │ Heatmap  │  │  Curves  │  │  Allocation│   │  │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────────┘   │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                     TERRAIN MODIFIERS                            │  │
│  │  Forest → +food bonus | Mountain → +military bonus              │  │
│  │  Ocean → +trade bonus    | Desert → +luxury bonus                │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

## Key Design Decisions

### 1. MAPPO over MADDPG
- **MAPPO** (Multi-Agent Proximal Policy Optimization) is the 2026 default for cooperative multi-agent RL
- Centralized training + decentralized execution (CTDE)
- PPO clipping ensures learning stability
- Each settlement has its own Actor (decentralized), shares one Critic (centralized for training only)

### 2. Custom Matrix Math over TensorFlow.js
- Sub-50μs inference per settlement
- No external dependencies
- Full control over architecture
- Easier to visualize/inspect weights
- Better for browser deployment (smaller bundle)

### 3. Priority Vector (not direct orders)
- Governor says "prioritize food" not "build farm at (x,y)"
- Worker Allocator maps priorities to concrete allocations
- Deterministic mapping (not neural) — easier to debug
- Settlement-specific modifiers (terrain, resources) applied

### 4. Online Learning (not batch training)
- PPO updates every 100 ticks
- Settlemen
