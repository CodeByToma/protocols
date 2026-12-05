import type { NodeId } from "./types";

/** Physical hop chains on the diorama (undirected keys). */
const CHAINS: Record<string, NodeId[]> = {
  "client|router": ["client", "router"],
  "router|internet": ["router", "internet"],
  "internet|dns": ["internet", "dns"],
  "internet|server": ["internet", "server"],
  "internet|broker": ["internet", "broker"],
  "internet|peer": ["internet", "peer"],
  "client|dns": ["client", "router", "internet", "dns"],
  "client|server": ["client", "router", "internet", "server"],
  "client|broker": ["client", "router", "internet", "broker"],
  "client|peer": ["client", "router", "internet", "peer"],
  "client|internet": ["client", "router", "internet"],
  "router|dns": ["router", "internet", "dns"],
  "router|server": ["router", "internet", "server"],
  "dns|server": ["dns", "internet", "server"],
  "dns|broker": ["dns", "internet", "broker"],
};

function undirectedKey(a: NodeId, b: NodeId) {
  return [a, b].sort().join("|");
}

/** Expand a logical packet endpoint pair into the on-wire hop sequence. */
export function expandRoute(from: NodeId, to: NodeId): NodeId[] {
  if (from === to) return [from];
  const chain = CHAINS[undirectedKey(from, to)];
  if (!chain || chain.length < 2) return [from, to];
  if (chain[0] === from && chain[chain.length - 1] === to) return chain;
  if (chain[0] === to && chain[chain.length - 1] === from) {
    return [...chain].reverse();
  }
  return [from, to];
}

/** Adjacent link pairs along a route (for highlighting). */
export function routeLinks(from: NodeId, to: NodeId): Array<[NodeId, NodeId]> {
  const route = expandRoute(from, to);
  const links: Array<[NodeId, NodeId]> = [];
  for (let i = 0; i < route.length - 1; i++) {
    links.push([route[i], route[i + 1]]);
  }
  return links;
}

export function hopCount(from: NodeId, to: NodeId): number {
  return Math.max(1, expandRoute(from, to).length - 1);
}
