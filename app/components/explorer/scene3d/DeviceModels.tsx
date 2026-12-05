"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Text } from "@react-three/drei";
import type { Mesh } from "three";
import type { NetworkNode } from "@/lib/protocols/types";

const TEAL = "#1f5fe0";
const SLATE = "#8495b2";
const BODY = "#334155";
const DARK = "#1e293b";

interface DeviceProps {
  node: NetworkNode;
  active: boolean;
  dimmed: boolean;
}

function usePulse(active: boolean) {
  const ref = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const mat = ref.current.material;
    if (mat && "opacity" in mat) {
      mat.opacity = active ? 0.25 + Math.sin(clock.elapsedTime * 2.4) * 0.12 : 0;
    }
    const s = active ? 1.15 + Math.sin(clock.elapsedTime * 2.4) * 0.08 : 1;
    ref.current.scale.setScalar(s);
  });
  return ref;
}

function Halo({ active }: { active: boolean }) {
  const ref = usePulse(active);
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
      <ringGeometry args={[0.55, 0.72, 48]} />
      <meshBasicMaterial
        color={TEAL}
        transparent
        opacity={0}
        depthWrite={false}
      />
    </mesh>
  );
}

function DeviceLabel({
  label,
  subtitle,
  dimmed,
}: {
  label: string;
  subtitle: string;
  dimmed: boolean;
}) {
  const opacity = dimmed ? 0.35 : 1;
  return (
    <Billboard position={[0, 1.35, 0]}>
      <Text
        fontSize={0.22}
        color="#0b2b86"
        anchorX="center"
        anchorY="bottom"
        outlineWidth={0.018}
        outlineColor="#f8fbff"
        fillOpacity={opacity}
        outlineOpacity={opacity}
      >
        {label}
      </Text>
      <Text
        position={[0, -0.18, 0]}
        fontSize={0.14}
        color="#4a66a4"
        anchorX="center"
        anchorY="top"
        outlineWidth={0.014}
        outlineColor="#f8fbff"
        fillOpacity={opacity}
        outlineOpacity={opacity}
      >
        {subtitle}
      </Text>
    </Billboard>
  );
}

function LaptopModel({ accent }: { accent: string }) {
  return (
    <group>
      {/* base */}
      <mesh position={[0, 0.08, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.06, 0.75]} />
        <meshStandardMaterial color={BODY} metalness={0.4} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.12, 0.05]}>
        <boxGeometry args={[1.0, 0.01, 0.65]} />
        <meshStandardMaterial color={DARK} metalness={0.2} roughness={0.6} />
      </mesh>
      {/* screen */}
      <group position={[0, 0.12, -0.32]} rotation={[-0.35, 0, 0]}>
        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[1.05, 0.72, 0.05]} />
          <meshStandardMaterial color={BODY} metalness={0.35} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.4, 0.03]}>
          <boxGeometry args={[0.92, 0.58, 0.01]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={0.55}
            metalness={0.1}
            roughness={0.25}
          />
        </mesh>
      </group>
    </group>
  );
}

function RouterModel({ accent }: { accent: string }) {
  const ledRefs = useRef<Mesh[]>([]);
  useFrame(({ clock }) => {
    ledRefs.current.forEach((led, i) => {
      if (!led) return;
      const mat = led.material;
      if (mat && "emissiveIntensity" in mat) {
        mat.emissiveIntensity =
          0.4 + Math.sin(clock.elapsedTime * 3 + i * 1.2) * 0.4;
      }
    });
  });

  return (
    <group>
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.95, 0.32, 0.55]} />
        <meshStandardMaterial color={BODY} metalness={0.5} roughness={0.35} />
      </mesh>
      {[-0.25, 0, 0.25].map((x, i) => (
        <mesh
          key={x}
          ref={(el) => {
            if (el) ledRefs.current[i] = el;
          }}
          position={[x, 0.28, 0.22]}
        >
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={0.6}
          />
        </mesh>
      ))}
      {[-0.22, 0.22].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.55, -0.1]}>
            <cylinderGeometry args={[0.02, 0.02, 0.55, 8]} />
            <meshStandardMaterial color={SLATE} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[x, 0.85, -0.1]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CloudModel({ accent }: { accent: string }) {
  const blobs = useMemo(
    () =>
      [
        [0, 0.45, 0, 0.42],
        [-0.35, 0.35, 0.1, 0.32],
        [0.38, 0.38, -0.05, 0.34],
        [0.1, 0.55, -0.2, 0.28],
        [-0.15, 0.28, -0.25, 0.26],
      ] as const,
    [],
  );

  return (
    <group>
      {blobs.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <sphereGeometry args={[r, 24, 24]} />
          <meshStandardMaterial
            color="#334155"
            metalness={0.15}
            roughness={0.55}
            transparent
            opacity={0.92}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.45, 0.15]}>
        <torusGeometry args={[0.22, 0.035, 12, 32]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.45}
        />
      </mesh>
      <mesh position={[0, 0.45, 0.15]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.22, 0.02, 8, 32]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
}

function RackModel({
  accent,
  units = 3,
}: {
  accent: string;
  units?: number;
}) {
  const height = 0.28 * units + 0.1;
  const ledRefs = useRef<Mesh[]>([]);

  useFrame(({ clock }) => {
    ledRefs.current.forEach((led, i) => {
      if (!led) return;
      const mat = led.material;
      if (mat && "emissiveIntensity" in mat) {
        mat.emissiveIntensity =
          0.35 + Math.abs(Math.sin(clock.elapsedTime * 2.5 + i)) * 0.65;
      }
    });
  });

  return (
    <group>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, height, 0.55]} />
        <meshStandardMaterial color={DARK} metalness={0.55} roughness={0.4} />
      </mesh>
      {Array.from({ length: units }).map((_, i) => {
        const y = 0.18 + i * 0.28;
        return (
          <group key={i}>
            <mesh position={[0, y, 0.28]}>
              <boxGeometry args={[0.55, 0.18, 0.04]} />
              <meshStandardMaterial color={BODY} metalness={0.4} roughness={0.45} />
            </mesh>
            <mesh
              ref={(el) => {
                if (el) ledRefs.current[i] = el;
              }}
              position={[0.2, y, 0.31]}
            >
              <sphereGeometry args={[0.03, 10, 10]} />
              <meshStandardMaterial
                color={accent}
                emissive={accent}
                emissiveIntensity={0.5}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function PhoneModel({ accent }: { accent: string }) {
  return (
    <group>
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[0.35, 0.7, 0.06]} />
        <meshStandardMaterial color={BODY} metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.55, 0.035]}>
        <boxGeometry args={[0.28, 0.58, 0.01]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.4}
        />
      </mesh>
    </group>
  );
}

export function DeviceModel({ node, active, dimmed }: DeviceProps) {
  const accent = active ? TEAL : SLATE;

  const model = (() => {
    switch (node.kind) {
      case "laptop":
        return <LaptopModel accent={accent} />;
      case "router":
        return <RouterModel accent={accent} />;
      case "cloud":
        return <CloudModel accent={accent} />;
      case "dns":
        return <RackModel accent={accent} units={3} />;
      case "server":
        return <RackModel accent={accent} units={4} />;
      case "phone":
        return <PhoneModel accent={accent} />;
      case "broker":
        return <RackModel accent={accent} units={2} />;
      default:
        return <LaptopModel accent={accent} />;
    }
  })();

  return (
    <group scale={dimmed ? 0.9 : 1}>
      {model}
      <Halo active={active} />
      <DeviceLabel
        label={node.label}
        subtitle={node.subtitle}
        dimmed={dimmed}
      />
    </group>
  );
}
