"use client";

import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  PerspectiveCamera,
} from "@react-three/drei";
import type {
  NetworkNode,
  PacketEvent,
  ProtocolStep,
} from "@/lib/protocols/types";
import { NetworkWorld } from "./NetworkWorld";

interface SceneCanvasProps {
  nodes: NetworkNode[];
  step: ProtocolStep;
  flyingPacket: PacketEvent | null;
}

export default function SceneCanvas({
  nodes,
  step,
  flyingPacket,
}: SceneCanvasProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      className="h-full w-full touch-none"
    >
      <PerspectiveCamera makeDefault position={[0, 7.5, 11]} fov={42} />
      <NetworkWorld
        nodes={nodes}
        step={step}
        flyingPacket={flyingPacket}
      />
      <OrbitControls
        makeDefault
        enablePan={false}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2.15}
        minDistance={7}
        maxDistance={18}
        target={[0, 0.4, 0.5]}
        enableDamping
        dampingFactor={0.08}
      />
    </Canvas>
  );
}
