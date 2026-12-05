"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Billboard,
  ContactShadows,
  Float,
  Grid,
  Line,
  Text,
} from "@react-three/drei";
import type { Group, Mesh } from "three";
import type {
  NetworkNode,
  NodeId,
  PacketEvent,
  ProtocolStep,
} from "@/lib/protocols/types";
import { KIND_COLOR } from "@/lib/protocols/colors";
import { DeviceModel } from "./DeviceModels";
import { linkCurve, nodeWorld, toWorld } from "./coords";

function buildLinks(nodes: NetworkNode[]): Array<[NodeId, NodeId]> {
  const pairs = new Set<string>();
  const result: Array<[NodeId, NodeId]> = [];
  const add = (a: NodeId, b: NodeId) => {
    const key = [a, b].sort().join("|");
    if (pairs.has(key)) return;
    pairs.add(key);
    result.push([a, b]);
  };
  const ids = new Set(nodes.map((n) => n.id));
  if (ids.has("client") && ids.has("router")) add("client", "router");
  if (ids.has("router") && ids.has("internet")) add("router", "internet");
  if (ids.has("internet") && ids.has("dns")) add("internet", "dns");
  if (ids.has("internet") && ids.has("server")) add("internet", "server");
  if (ids.has("internet") && ids.has("broker")) add("internet", "broker");
  if (ids.has("router") && ids.has("server") && !ids.has("internet")) {
    add("router", "server");
  }
  return result;
}

function LinkLine({
  from,
  to,
  active,
  nodes,
}: {
  from: NodeId;
  to: NodeId;
  active: boolean;
  nodes: NetworkNode[];
}) {
  const points = useMemo(() => {
    const curve = linkCurve(nodeWorld(nodes, from), nodeWorld(nodes, to));
    return curve.getPoints(28);
  }, [from, to, nodes]);

  const lineRef = useRef<{ material?: { dashOffset: number } }>(null);
  useFrame((_, delta) => {
    if (!active || !lineRef.current?.material) return;
    lineRef.current.material.dashOffset -= delta * 2.2;
  });

  return (
    <Line
      ref={lineRef as never}
      points={points}
      color={active ? "#1f5fe0" : "#9db5e6"}
      lineWidth={active ? 2.4 : 1.2}
      transparent
      opacity={active ? 0.95 : 0.45}
      dashed
      dashSize={active ? 0.22 : 0.16}
      gapSize={active ? 0.14 : 0.18}
    />
  );
}

function FlyingPacket({
  packet,
  nodes,
}: {
  packet: PacketEvent;
  nodes: NetworkNode[];
}) {
  const ref = useRef<Group>(null);
  const trail = useRef<Mesh>(null);
  const body = useRef<Mesh>(null);
  const progress = useRef(0);

  const curve = useMemo(
    () => linkCurve(nodeWorld(nodes, packet.from), nodeWorld(nodes, packet.to)),
    [packet.from, packet.to, nodes],
  );

  const color = KIND_COLOR[packet.kind];

  useEffect(() => {
    progress.current = 0;
  }, [packet.id]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const cap = packet.lost ? 0.55 : 1;
    progress.current = Math.min(cap, progress.current + delta * 0.9);
    const p = curve.getPoint(progress.current);
    ref.current.position.copy(p);

    const faded = Boolean(packet.lost && progress.current >= 0.48);
    const opacity = faded ? 0.22 : 1;
    if (trail.current) {
      const s = 1 + Math.sin(progress.current * Math.PI) * 0.35;
      trail.current.scale.setScalar(s);
      const mat = trail.current.material;
      if (mat && "opacity" in mat) {
        mat.transparent = true;
        mat.opacity = opacity;
        if ("emissiveIntensity" in mat) {
          mat.emissiveIntensity = faded ? 0.15 : 1.5;
        }
      }
    }
    if (body.current) {
      const mat = body.current.material;
      if (mat && "opacity" in mat) {
        mat.transparent = true;
        mat.opacity = opacity;
      }
    }
  });

  return (
    <group ref={ref}>
      <mesh ref={trail}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.5}
          transparent
          opacity={1}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={body}>
        <boxGeometry args={[0.55, 0.2, 0.2]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.7}
          metalness={0.25}
          roughness={0.35}
          transparent
          opacity={1}
        />
      </mesh>
      <Billboard position={[0, 0.38, 0]}>
        <Text
          fontSize={0.2}
          color="#0b1220"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.04}
          outlineColor={color}
        >
          {packet.lost ? `${packet.protocol} LOST` : packet.protocol}
        </Text>
      </Billboard>
    </group>
  );
}

interface NetworkWorldProps {
  nodes: NetworkNode[];
  step: ProtocolStep;
  flyingPacket: PacketEvent | null;
}

export function NetworkWorld({
  nodes,
  step,
  flyingPacket,
}: NetworkWorldProps) {
  const links = useMemo(() => buildLinks(nodes), [nodes]);
  const activeSet = useMemo(
    () => new Set(step.activeLinks.map(([a, b]) => [a, b].sort().join("|"))),
    [step.activeLinks],
  );
  const highlight = useMemo(() => new Set(step.highlight), [step.highlight]);

  return (
    <>
      <color attach="background" args={["#eef3fb"]} />
      <fog attach="fog" args={["#eef3fb", 14, 30]} />

      <ambientLight intensity={0.85} />
      <directionalLight position={[6, 10, 4]} intensity={1.05} color="#ffffff" />
      <pointLight position={[-4, 4, -2]} intensity={0.35} color="#7db0ff" />
      <pointLight position={[5, 3, 3]} intensity={0.25} color="#6fd3b0" />

      <Grid
        position={[0, -0.01, 0]}
        args={[24, 24]}
        cellSize={0.6}
        cellThickness={0.55}
        cellColor="#c8d6ec"
        sectionSize={3}
        sectionThickness={1}
        sectionColor="#9db5e6"
        fadeDistance={20}
        fadeStrength={1.1}
        infiniteGrid
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[9, 64]} />
        <meshStandardMaterial
          color="#f8fbff"
          metalness={0.05}
          roughness={0.95}
          transparent
          opacity={0.85}
        />
      </mesh>

      <ContactShadows
        position={[0, 0, 0]}
        opacity={0.28}
        scale={18}
        blur={2.4}
        far={5}
        frames={1}
        color="#4a66a4"
      />

      {links.map(([a, b]) => {
        const key = [a, b].sort().join("|");
        return (
          <LinkLine
            key={key}
            from={a}
            to={b}
            active={activeSet.has(key)}
            nodes={nodes}
          />
        );
      })}

      {nodes.map((node) => {
        const [x, , z] = toWorld(node.x, node.y);
        const active = highlight.has(node.id);
        const dimmed = highlight.size > 0 && !active;
        return (
          <group key={node.id} position={[x, 0, z]}>
            <Float
              speed={active ? 1.6 : 1}
              rotationIntensity={0.05}
              floatIntensity={active ? 0.25 : 0.1}
            >
              <DeviceModel node={node} active={active} dimmed={dimmed} />
            </Float>
          </group>
        );
      })}

      {flyingPacket && (
        <FlyingPacket
          key={flyingPacket.id}
          packet={flyingPacket}
          nodes={nodes}
        />
      )}
    </>
  );
}
