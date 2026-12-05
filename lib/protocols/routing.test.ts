import { describe, expect, it } from "vitest";
import { expandRoute, hopCount, routeLinks } from "./routing";

describe("expandRoute", () => {
  it("returns a single node when from === to", () => {
    expect(expandRoute("client", "client")).toEqual(["client"]);
  });

  it("expands client → dns through the LAN and Internet", () => {
    expect(expandRoute("client", "dns")).toEqual([
      "client",
      "router",
      "internet",
      "dns",
    ]);
  });

  it("reverses the chain for the return path", () => {
    expect(expandRoute("dns", "client")).toEqual([
      "dns",
      "internet",
      "router",
      "client",
    ]);
  });

  it("handles adjacent hops", () => {
    expect(expandRoute("client", "router")).toEqual(["client", "router"]);
    expect(expandRoute("internet", "server")).toEqual(["internet", "server"]);
  });

  it("falls back to a direct pair for unknown chains", () => {
    expect(expandRoute("stun", "signal")).toEqual(["stun", "signal"]);
  });
});

describe("routeLinks", () => {
  it("yields consecutive undirected hops", () => {
    expect(routeLinks("client", "dns")).toEqual([
      ["client", "router"],
      ["router", "internet"],
      ["internet", "dns"],
    ]);
  });
});

describe("hopCount", () => {
  it("counts edges on the expanded route", () => {
    expect(hopCount("client", "client")).toBe(1);
    expect(hopCount("client", "router")).toBe(1);
    expect(hopCount("client", "dns")).toBe(3);
  });
});
