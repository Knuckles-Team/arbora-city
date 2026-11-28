# Arbora City

Arbora City shows an agent platform as a living city. Every building, road, vehicle and person in the city stands for a real fact of the platform: a connector, a machine, a run, an ingest job, an admission, a release gate, an alert. Activity on the platform becomes traffic in the city.

This repository holds the city engine and its asset kit. Host applications embed the engine and give it data.

## Packages

One npm package, `@knuckles-team/arbora-city`, with three entry points:

| Entry point | Content |
|---|---|
| `@knuckles-team/arbora-city/engine` | The simulation core, layout, roads, world generation, the 3D and 2D renderers and the visual encoding table. Pure TypeScript. `three` is a peer dependency. |
| `@knuckles-team/arbora-city/source` | The `CitySource` interface, the zod schemas of every payload, the Arbora-backed source over an injected transport, and the labelled demo source. It holds no network code. |
| `@knuckles-team/arbora-city/embed` | A prebuilt ES module and an `index.html` page for hosts that embed a web view. |

The asset kit (GLB models, the catalog and `assets.lock.json`) is a versioned release artifact. Hosts fetch it at build time with the `arbora-city-kit` command and verify each file by SHA-256. No host commits the kit.

## Data

The city reads data only through Arbora, the platform's one door. The host injects a transport that forwards an Arbora operation and returns its result. The engine never opens a socket and never names a connector: it maps ontology classes, business roles and event streams to city forms.

Without a transport, the city runs the demo source. Every demo element carries a visible `DEMO` label.

## Development

```bash
pnpm install
pnpm run typecheck
pnpm run lint
pnpm test
pnpm run build
```

The kit builds headless with a pinned Blender version:

```bash
pnpm run kit:build
pnpm run kit:validate
```

## Specifications

The requirements live in [`specs/`](specs/README.md) and follow the organization [spec standard](https://github.com/Knuckles-Team/pipelines/blob/main/reference/spec-standard.md). The repository rules are in the [constitution](.specify/memory/constitution.md).

## License

MIT. See [LICENSE](LICENSE).
