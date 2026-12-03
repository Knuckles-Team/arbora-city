/**
 * @file fleetClasses.ts
 * @description The `fleet.city.classes` entries of the bundled demo fleet
 * (CITY-SOURCE-R011.2): the ontology classes and declared capabilities each
 * demo connector serves, so `roleFor` derives the same roles the live fleet
 * would. Data only; a connector left out serves no role class.
 */
// spec: CITY-SOURCE-R011.2
import { FLEET_SNAPSHOT } from '../../engine/core/ecosystem'
import { ONTOLOGY_BASE } from '../../engine/mapping/iri'
import type { ConnectorClassEntry } from '../../engine/mapping/roles'

const core = (name: string): string => `${ONTOLOGY_BASE}core#${name}`

/** Server -> [classes, declared capabilities], by local name under the core namespace. */
const CLASSES: Readonly<Record<string, readonly [readonly string[], readonly string[]]>> = {
  'ansible-tower-mcp': [['Job', 'WorkflowDefinition'], []],
  'archimate-mcp': [['ArchiMateElement'], ['EnterpriseArchitectureCapability']],
  'archivebox-mcp': [['WebCapture'], []],
  'aris-mcp': [['ProcessModel'], []],
  'arr-mcp': [['MediaItem', 'Series'], []],
  'atlassian-mcp': [['Issue', 'Iteration'], ['ITSMCapability']],
  'audio-transcriber-mcp': [['Transcript'], []],
  'audiobookshelf-mcp': [['Book', 'MediaLibrary'], []],
  'caddy-mcp': [['ProxyRoute', 'ReverseProxy'], ['ReverseProxyCapability']],
  'camunda-mcp': [['WorkflowDefinition', 'BpmnFlowElement'], []],
  'ciso-assistant-mcp': [['Assessment', 'GovernanceRule'], []],
  'cloudflare-mcp': [['DnsZone', 'DnsRecord'], ['DNSCapability']],
  'container-manager-mcp': [['Container', 'Pod', 'Node'], ['ContainerOrchestrationCapability']],
  'data-science-mcp': [['Experiment', 'Model'], []],
  'dockerhub-mcp': [['Container'], ['ContainerOrchestrationCapability']],
  'documentdb-mcp': [['Database'], []],
  'egeria-mcp': [['GlossaryTerm', 'DataCatalog'], []],
  'emerald-exchange-mcp': [['Order', 'ExchangeBackend'], ['FinancialExchangeCapability']],
  'erpnext-mcp': [['SupplyChainItem', 'Supplier'], ['ERPCapability']],
  'fan-manager-mcp': [['CoolingUnit'], []],
  'firefly-iii-mcp': [['Account', 'LedgerTransaction', 'Budget'], []],
  'freshrss-mcp': [['Feed'], []],
  'github-mcp': [['Commit', 'MergeRequest', 'PipelineRun'], ['SourceControlCapability']],
  'gitlab-mcp': [['Commit', 'MergeRequest', 'PipelineRun'], ['SourceControlCapability', 'CICDCapability']],
  'gramps-mcp': [['Family'], []],
  'home-assistant-mcp': [['Device', 'Entity'], []],
  'jellyfin-mcp': [['MediaItem', 'MediaLibrary'], []],
  'jena-mcp': [['Dataset'], []],
  'kafka-mcp': [['Topic', 'Partition'], []],
  'keycloak-mcp': [['IdentityUser', 'IdentityGroup'], ['AuthenticationCapability']],
  'lakekeeper-mcp': [['Warehouse', 'Table'], []],
  'langfuse-mcp': [['EvaluationRun'], []],
  'leanix-mcp': [['ArchiMateElement'], []],
  'legal-peripherals-mcp': [['Regulation', 'LegalEntity'], []],
  'lgtm-mcp': [['Alert', 'Dashboard', 'Metric'], ['MonitoringCapability']],
  'listmonk-mcp': [['EmailCampaign', 'MailingList'], ['MailingCapability']],
  'mattermost-mcp': [['ChatMessage', 'MessageChannel'], ['CollaborationCapability']],
  'mealie-mcp': [['Recipe'], []],
  'media-downloader-mcp': [['MediaFile'], []],
  'nextcloud-mcp': [['Document', 'File'], ['DocumentManagementCapability']],
  'objectstore-mcp': [['StorageContainer', 'Volume'], []],
  'okta-mcp': [['IdentityUser', 'IdentityGroup'], ['AuthenticationCapability']],
  'onetrust-mcp': [['Assessment', 'Regulation'], []],
  'openbao-mcp': [['Credential'], ['SecretManagementCapability']],
  'owncast-mcp': [['BroadcastChannel'], []],
  'paperless-ngx-mcp': [['Document'], ['DocumentManagementCapability']],
  'plane-mcp': [['WorkItem', 'Issue', 'Iteration'], ['ITSMCapability']],
  'portainer-mcp': [['Container', 'Service'], ['ContainerOrchestrationCapability']],
  'postiz-mcp': [['SocialPost'], ['SocialMediaCapability']],
  'qbittorrent-mcp': [['MediaFile'], []],
  'rom-manager-mcp': [['Game', 'GameSystem'], []],
  'salesforce-mcp': [['Opportunity', 'Customer'], ['CRMCapability']],
  'scholarx-mcp': [['ResearchPaper', 'PaperSource'], ['ResearchCapability']],
  'searxng-mcp': [['SearchEngine', 'SearchResult'], ['ResearchCapability']],
  'servicenow-mcp': [['WorkItem', 'Issue'], ['ITSMCapability']],
  'spark-mcp': [['Transformation', 'TransformationRun'], []],
  'sql-mcp': [['Database', 'Table'], []],
  'stirlingpdf-mcp': [['Document'], []],
  'systems-manager-mcp': [['InfrastructureHost', 'Host'], []],
  'technitium-dns-mcp': [['DnsZone', 'DnsRecord', 'DNSService'], ['DNSCapability']],
  'tunnel-manager-mcp': [['Tunnel'], ['TransportCapability']],
  'uptime-mcp': [['Monitor', 'Heartbeat'], ['UptimeMonitoringCapability']],
  'vaultwarden-mcp': [['Credential'], ['SecretManagementCapability']],
  'vector-mcp': [['VectorIndex', 'SearchIndex'], []],
  'webarchiver-mcp': [['WebCapture', 'WebResource'], []],
  'wger-mcp': [['WorkoutRoutine', 'Exercise'], []],
}

/** The classes entries of the bundled fleet, one per server, in fleet order. */
export const DEMO_FLEET_CLASSES: readonly ConnectorClassEntry[] = FLEET_SNAPSHOT.map((server) => {
  const [classes, capabilities] = CLASSES[server.server] ?? [[], []]
  const iris = classes.map(core)
  return { server: server.server, classes: iris, closure: iris, capabilities: capabilities.map(core), toolCount: server.toolCount }
})
