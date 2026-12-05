"use client";

import dynamic from "next/dynamic";
import type {
  NetworkNode,
  PacketEvent,
  ProtocolStep,
} from "@/lib/protocols/types";

const SceneCanvas = dynamic(() => import("./scene3d/SceneCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#eef3fb]">
      <div className="text-center">
        <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-2 border-[var(--line)] border-t-[var(--accent)]" />
        <p className="font-mono text-xs tracking-wider text-[var(--ink-muted)]">
          Chargement scène 3D…
        </p>
      </div>
    </div>
  ),
});

interface NetworkSceneProps {
  nodes: NetworkNode[];
  step: ProtocolStep;
  flyingPacket: PacketEvent | null;
}

export function NetworkScene({
  nodes,
  step,
  flyingPacket,
}: NetworkSceneProps) {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <SceneCanvas
        nodes={nodes}
        step={step}
        flyingPacket={flyingPacket}
      />
      <div className="pointer-events-none absolute bottom-20 left-4 rounded border border-[var(--line)] bg-white/90 px-2 py-1 font-mono text-[10px] text-[var(--ink-muted)] shadow-sm">
        drag · zoom — scène 3D
      </div>
    </div>
  );
}
