import type { NetworkNode, NodeId } from "@/lib/protocols/types";
import { QuadraticBezierCurve3, Vector3 } from "three";

/** Map catalog percent coords → diorama world space. */
export function toWorld(x: number, y: number): [number, number, number] {
  const wx = (x / 100) * 14 - 7;
  const wz = (y / 100) * 9 - 3.5;
  return [wx, 0, wz];
}

export function nodeWorld(
  nodes: NetworkNode[],
  id: NodeId,
): [number, number, number] {
  const n = nodes.find((x) => x.id === id);
  if (!n) return [0, 0, 0];
  return toWorld(n.x, n.y);
}

export function linkCurve(
  a: [number, number, number],
  b: [number, number, number],
) {
  const start = new Vector3(a[0], 0.35, a[2]);
  const end = new Vector3(b[0], 0.35, b[2]);
  const mid = start.clone().lerp(end, 0.5);
  mid.y = 1.1 + start.distanceTo(end) * 0.12;
  return new QuadraticBezierCurve3(start, mid, end);
}
