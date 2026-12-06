"use client";

import type {
  NetworkNode,
  PacketEvent,
  ProtocolStep,
} from "@/lib/protocols/types";
import { IsometricNetwork } from "./iso/IsometricNetwork";

interface NetworkSceneProps {
  nodes: NetworkNode[];
  step: ProtocolStep;
  flyingPacket: PacketEvent | null;
  speed?: number;
  playing?: boolean;
}

export function NetworkScene({
  nodes,
  step,
  flyingPacket,
  speed = 0.5,
  playing = false,
}: NetworkSceneProps) {
  return (
    <div className="relative h-full min-h-0 w-full overflow-hidden">
      <IsometricNetwork
        nodes={nodes}
        step={step}
        flyingPacket={flyingPacket}
        speed={speed}
        playing={playing}
      />
    </div>
  );
}
