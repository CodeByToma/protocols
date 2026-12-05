import { describe, expect, it } from "vitest";
import { PROTOCOLS } from "./catalog";
import { sceneForStep } from "./scenes";

describe("sceneForStep", () => {
  it("covers every catalog step with at least one callout", () => {
    for (const protocol of PROTOCOLS) {
      for (const step of protocol.steps) {
        const scene = sceneForStep(step);
        expect(scene.length, `${protocol.id}/${step.id}`).toBeGreaterThan(0);
      }
    }
  });

  it("only anchors callouts to nodes that exist in the protocol", () => {
    for (const protocol of PROTOCOLS) {
      const nodeIds = new Set(protocol.nodes.map((n) => n.id));
      for (const step of protocol.steps) {
        for (const callout of sceneForStep(step)) {
          expect(
            nodeIds.has(callout.at),
            `${protocol.id}/${step.id} → ${callout.at}`,
          ).toBe(true);
          expect(callout.text.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("renders a browser chrome on the HTTP typing step", () => {
    const step = PROTOCOLS.find((p) => p.id === "http")!.steps[0];
    const scene = sceneForStep(step);
    expect(scene[0]).toMatchObject({
      at: "client",
      variant: "browser",
      detail: "http://www.example.com",
    });
  });
});
