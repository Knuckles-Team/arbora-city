// GAME-SERVER-BROWSING-R003 — Server search

import type { ServerInfo } from './browser.js';

/** Full-text search across server attributes */
export class ServerSearch {
  /** Search servers by keyword across name, description, and version */
  static search(servers: ServerInfo[], query: string): ServerInfo[] {
    if (!query.trim()) return servers;
    const terms = query.toLowerCase().split(/\s+/);
    return servers.filter((server) => {
      const searchable = `${server.name} ${server.description} ${server.version} ${server.mapName}`.toLowerCase();
      return terms.every((term) => searchable.includes(term));
    });
  }

  /** Search with prefix matching on server name */
  static searchByName(servers: ServerInfo[], prefix: string): ServerInfo[] {
    if (!prefix.trim()) return servers;
    const lowerPrefix = prefix.toLowerCase();
    return servers.filter((server) =>
      server.name.toLowerCase().startsWith(lowerPrefix),
    );
  }

  /** Get suggestion completions from server names */
  static getSuggestions(servers: ServerInfo[], prefix: string): string[] {
    if (!prefix.trim()) return [];
    const lowerPrefix = prefix.toLowerCase();
    const suggestions: Set<string> = new Set();
    for (const server of servers) {
      if (server.name.toLowerCase().startsWith(lowerPrefix) && suggestions.size < 10) {
        suggestions.add(server.name);
      }
    }
    return Array.from(suggestions);
  }

  /** Filter by fuzzy name match */
  static fuzzyMatch(servers: ServerInfo[], query: string): ServerInfo[] {
    if (!query.trim()) return servers;
    const lowerQuery = query.toLowerCase();
    return servers.filter((server) => {
      const name = server.name.toLowerCase();
      // Check if all chars of query appear in order in the name
      let qi = 0;
      for (let i = 0; i < name.length && qi < lowerQuery.length; i++) {
        if (name[i] === lowerQuery[qi]) qi++;
      }
      return qi === lowerQuery.length;
    });
  }
}
