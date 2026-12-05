import { hopCount } from "./routing";
import type { PacketEvent } from "./types";

export type PlaybackSpeed = 0.5 | 1 | 1.5 | 2;

/** Minimum dwell time on a step while autoplaying (ms), by speed. */
export const STEP_DWELL_MS: Record<PlaybackSpeed, number> = {
  0.5: 4200,
  1: 2800,
  1.5: 1800,
  2: 1200,
};

/** Time for one packet to finish its multi-hop flight (ms). */
export function packetFlightMs(
  packet: PacketEvent,
  speed: PlaybackSpeed,
): number {
  const hops = hopCount(packet.from, packet.to);
  const base = packet.lost ? 900 + hops * 420 : 1200 + hops * 560;
  return Math.round(base / speed);
}

/** Gap after a packet lands before the next one takes off (ms). */
export const PACKET_GAP_MS = 220;

/** Extra margin after the last packet before advancing the step (ms). */
export const STEP_TAIL_MS = 400;

/** Per-packet overhead used when budgeting a full step (flight gap + settle). */
export const PACKET_BUDGET_PAD_MS = 280;

/**
 * How long autoplay should stay on a step before moving to the next one.
 * Long enough for every packet to finish flying at the chosen speed.
 */
export function computeStepDurationMs(
  packets: PacketEvent[],
  speed: PlaybackSpeed,
): number {
  if (!packets.length) return STEP_DWELL_MS[speed];
  const flightBudget = packets.reduce(
    (sum, pkt) => sum + packetFlightMs(pkt, speed) + PACKET_BUDGET_PAD_MS,
    0,
  );
  return Math.max(STEP_DWELL_MS[speed], flightBudget + STEP_TAIL_MS);
}

/** Next step index while autoplaying, or `null` when the run should stop. */
export function nextAutoplayIndex(
  stepIndex: number,
  stepCount: number,
): number | null {
  if (stepCount <= 0) return null;
  if (stepIndex >= stepCount - 1) return null;
  return stepIndex + 1;
}

/** Where to resume when pressing play at (or past) the last step. */
export function playStartIndex(stepIndex: number, stepCount: number): number {
  if (stepCount <= 0) return 0;
  if (stepIndex >= stepCount - 1) return 0;
  return stepIndex;
}
