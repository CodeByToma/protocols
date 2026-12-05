import { describe, expect, it } from "vitest";
import {
  computeStepDurationMs,
  nextAutoplayIndex,
  PACKET_BUDGET_PAD_MS,
  PACKET_GAP_MS,
  packetFlightMs,
  playStartIndex,
  STEP_DWELL_MS,
  STEP_TAIL_MS,
} from "./playback";
import type { PacketEvent } from "./types";

function pkt(
  partial: Partial<PacketEvent> & Pick<PacketEvent, "from" | "to">,
): PacketEvent {
  return {
    id: partial.id ?? "p",
    time: partial.time ?? 0,
    from: partial.from,
    to: partial.to,
    protocol: partial.protocol ?? "TEST",
    info: partial.info ?? "",
    size: partial.size ?? "0",
    kind: partial.kind ?? "data",
    lost: partial.lost,
  };
}

describe("packetFlightMs", () => {
  it("scales with hop count and speed", () => {
    const local = pkt({ from: "client", to: "router" }); // 1 hop
    const far = pkt({ from: "client", to: "dns" }); // 3 hops
    expect(packetFlightMs(far, 1)).toBeGreaterThan(packetFlightMs(local, 1));
    expect(packetFlightMs(local, 2)).toBeLessThan(packetFlightMs(local, 0.5));
  });

  it("shortens lost packets", () => {
    const ok = pkt({ from: "client", to: "server" });
    const lost = pkt({ from: "client", to: "server", lost: true });
    expect(packetFlightMs(lost, 1)).toBeLessThan(packetFlightMs(ok, 1));
  });
});

describe("computeStepDurationMs", () => {
  it("uses dwell time when there are no packets", () => {
    expect(computeStepDurationMs([], 1)).toBe(STEP_DWELL_MS[1]);
  });

  it("covers the full packet budget when flights are longer than dwell", () => {
    const packets = [
      pkt({ id: "a", from: "client", to: "dns" }),
      pkt({ id: "b", from: "dns", to: "client" }),
    ];
    const budget =
      packets.reduce(
        (sum, p) => sum + packetFlightMs(p, 0.5) + PACKET_BUDGET_PAD_MS,
        0,
      ) + STEP_TAIL_MS;
    expect(computeStepDurationMs(packets, 0.5)).toBe(
      Math.max(STEP_DWELL_MS[0.5], budget),
    );
  });

  it("is always at least long enough for each packet flight + gap", () => {
    const packets = [pkt({ from: "client", to: "server" })];
    const duration = computeStepDurationMs(packets, 1);
    expect(duration).toBeGreaterThanOrEqual(
      packetFlightMs(packets[0], 1) + PACKET_GAP_MS,
    );
  });
});

describe("autoplay index helpers", () => {
  it("nextAutoplayIndex advances until the last step", () => {
    expect(nextAutoplayIndex(0, 5)).toBe(1);
    expect(nextAutoplayIndex(3, 5)).toBe(4);
    expect(nextAutoplayIndex(4, 5)).toBeNull();
    expect(nextAutoplayIndex(0, 0)).toBeNull();
  });

  it("playStartIndex restarts from the beginning at the last step", () => {
    expect(playStartIndex(0, 5)).toBe(0);
    expect(playStartIndex(2, 5)).toBe(2);
    expect(playStartIndex(4, 5)).toBe(0);
    expect(playStartIndex(9, 5)).toBe(0);
  });
});
