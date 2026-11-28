# CITY-MAPPING — Data model

## Catalog entry types

| Type | Fields | Row |
|---|---|---|
| `RoleEntry` | `key: string`, `form: string`, `district: string`, `priority: 10 \| 15 \| 20 \| 25 \| 30`, `capabilityAnchors: string[]`, `classAnchors: { iri: string; weight: 2 \| 10 }[]` | `CITY-MAPPING-R001.1` |
| `CapabilityEntry` | `key: string`, `form: string`, `driver: { ops: string[]; streams: string[] }`, `encoding: { channel: string; rule: string }` | `CITY-MAPPING-R001.1` |
| `SceneryEntry` | `key: string`, `form: string` | `CITY-MAPPING-R002.26` |
| `ConnectorClasses` | `server: string`, `classes: string[]`, `closure: string[]`, `capabilities: string[]`, `toolCount: number` (one entry of `fleet.city.classes`) | `CITY-MAPPING-R001.3` |
| `CatalogError` | `code: 'UNKNOWN_FORM' \| 'SCHEMA_MISMATCH'`, `key: string` | `CITY-MAPPING-R001.2` |

## Scoring rule

`score(role) = 100 × |capabilities ∩ role.capabilityAnchors| + Σ weight(a) for each distinct a in closure ∩ role.classAnchors`. The highest score wins; ties go to the higher priority, then to the lower key. A score of 0 yields the generic lot.

## Fleet connector roles

The test fixture `tests/fixtures/fleet-classes.json` holds one entry per row. "Derived today" is the role the rule gives with the classes each connector declares now. "Target" is the role the fixture asserts. Where they differ, the connector's own content pack must make the closing change; the role test asserts the target only for connectors whose closing change has landed, and the derived role for the others.

| Connector | Derived today | Target | Closing change in the connector |
|---|---|---|---|
| `adguard-home-agent` | traffic-control | traffic-control | none |
| `ansible-tower-mcp` | maintenance-depot | maintenance-depot | none |
| `archimate-mcp` | planning-bureau | planning-bureau | none |
| `archivebox-api` | utility-works | library | declare `Snapshot` as a subclass of `core:WebCapture` |
| `aris-mcp` | planning-bureau | planning-bureau | none |
| `arr-mcp` | cinema | cinema | none |
| `atlassian-agent` | construction-yard | construction-yard | none |
| `audiobookshelf-mcp` | cinema | cinema | none |
| `audio-transcriber` | library | library | none |
| `bellwether-mcp` | unmapped | exchange | declare `core:providesCapability core:FinancialExchangeCapability` |
| `blender-connector` | unmapped | studio | declare `BlenderFile` and `Scene` as subclasses of `core:CreativeWork` (`CONN-BLENDER-CONNECTOR-CONTENT-R009`) |
| `caddy-mcp` | unmapped | traffic-control | declare `core:providesCapability core:ReverseProxyCapability` |
| `camunda-mcp` | planning-bureau | planning-bureau | none |
| `ciso-assistant-api` | police-court | police-court | none |
| `clarity-api` | observatory | observatory | none |
| `cloudflare-mcp` | university | traffic-control | declare `core:providesCapability core:DNSCapability` |
| `container-manager-mcp` | port | port | none |
| `craft-suite-api` | unmapped | studio | none: its classes already subclass `core:CreativeWork`; the extraction read no prefix |
| `data-science-mcp` | stadium-lab | stadium-lab | none |
| `dockerhub-api` | treasury | port | declare `core:providesCapability core:ContainerOrchestrationCapability` |
| `documentdb-mcp` | water-works | water-works | none |
| `egeria-mcp` | police-court | police-court | none |
| `emerald-exchange` | unmapped | exchange | declare `core:providesCapability core:FinancialExchangeCapability` |
| `erpnext-agent` | warehouse-factory | warehouse-factory | none |
| `fan-manager` | fire-watch | cooling-plant | declare `Fan` and `FanController` as subclasses of `core:CoolingUnit`; carry per-fan rpm in the inventory payload |
| `firefly-iii-mcp` | bank | bank | none |
| `freshrss-agent` | records-office | library | declare `RssFeed` as a subclass of `core:Feed` |
| `genius-agent` | unmapped | library | declare `core:providesCapability core:ResearchCapability` |
| `github-agent` | workshop | workshop | none |
| `gitlab-api` | workshop | workshop | none |
| `gramps-mcp` | heritage-museum | heritage-museum | none |
| `hdhomerun-mcp` | tv-tower | tv-tower | none |
| `home-assistant-agent` | suburbs | suburbs | none |
| `immich-api` | cinema | cinema | none |
| `jellyfin-mcp` | cinema | cinema | none |
| `jena-mcp` | maintenance-depot | maintenance-depot | none |
| `kafka-mcp` | water-works | water-works | none |
| `keycloak-agent` | passport-office | passport-office | none |
| `lakekeeper-mcp` | water-works | water-works | none |
| `langfuse-agent` | observatory | observatory | none |
| `leanix-agent` | university | planning-bureau | declare `core:providesCapability core:EnterpriseArchitectureCapability` |
| `lean-mcp` | university | university | none |
| `legal-peripherals-mcp` | police-court | police-court | none |
| `lgtm-mcp` | fire-watch | fire-watch | none |
| `listmonk-api` | post-office | post-office | none |
| `lucerna-mcp` | library | library | none |
| `mattermost-mcp` | radio-station | radio-station | none |
| `media-downloader` | studio | cinema | declare downloaded items as subclasses of `core:MediaFile` |
| `microsoft-agent` | studio | post-office | declare `Message` as a subclass of `core:Message` |
| `nextcloud-agent` | radio-station | radio-station | none |
| `objectstore-mcp` | storage-depot | storage-depot | none |
| `okta-agent` | passport-office | passport-office | none |
| `onetrust-api` | police-court | police-court | none |
| `openbao-mcp` | unmapped | treasury | declare `core:providesCapability core:SecretManagementCapability` |
| `owncast-agent` | unmapped | tv-tower | declare `Stream` as a subclass of `core:BroadcastChannel` |
| `paperless-ngx-mcp` | records-office | records-office | none |
| `plane-agent` | construction-yard | construction-yard | none |
| `portainer-agent` | port | port | none |
| `postiz-agent` | planning-bureau | billboards | declare `core:providesCapability core:SocialMediaCapability` |
| `pulselink-mcp` | unmapped | library | declare `core:providesCapability core:ResearchCapability` |
| `qbittorrent-agent` | library | cinema | declare torrent payload items as subclasses of `core:MediaFile` |
| `repository-manager` | unmapped | workshop | declare `core:providesCapability core:SourceControlCapability` |
| `rom-manager` | unmapped | arcade | declare `Game` as a subclass of `core:Game` |
| `salesforce-agent` | unmapped | office-towers | declare `core:providesCapability core:CRMCapability` |
| `scholarx` | library | library | none |
| `searxng-mcp` | records-office | library | declare `SearchResult`, `SearchQuery` and `SearchEngine` as subclasses of the core classes |
| `servicenow-api` | records-office | construction-yard | declare `core:providesCapability core:ITSMCapability` |
| `spark-mcp` | water-works | water-works | none |
| `sql-mcp` | unmapped | water-works | declare its table class as a subclass of `core:Table` |
| `stirlingpdf-agent` | university | records-office | declare `core:providesCapability core:DocumentManagementCapability` |
| `systems-manager` | unmapped | utility-works | declare `HardwareNode` as a subclass of `core:InfrastructureHost` and `DiskVolume` of `infrastructure:Volume` |
| `technitium-dns-mcp` | bank | traffic-control | declare `core:providesCapability core:DNSCapability` |
| `tunnel-manager` | utility-works | transit-tunnels | declare `core:providesCapability core:TransportCapability` and `Tunnel` as a subclass of `core:Tunnel` |
| `twenty-mcp` | unmapped | office-towers | declare `core:providesCapability core:CRMCapability` |
| `uptime-kuma-agent` | fire-watch | fire-watch | none |
| `vaultwarden-mcp` | treasury | treasury | none |
| `vector-mcp` | unmapped | library | declare its collection class as a subclass of `core:VectorIndex` |
| `webarchiver` | library | library | none |
| `wger-agent` | unmapped | gym-market | declare `WorkoutRoutine`, `WorkoutSession` and `Exercise` as subclasses of the core classes |
| `world-reference-mcp` | unmapped | university | declare its term class as a subclass of `core:ReferenceTerm` |
