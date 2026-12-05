"use client";

import type { NodeId, SceneCallout } from "@/lib/protocols/types";

interface NodeBox {
  id: NodeId;
  cx: number;
  cy: number;
  hw: number;
  hh: number;
}

const CHAR_W = 6.2;
const PAD_X = 12;
const PAD_Y = 8;
const LINE = 13;
const GAP = 16;

function measure(callout: SceneCallout) {
  const titleW = callout.text.length * CHAR_W;
  const detailW = (callout.detail?.length ?? 0) * (CHAR_W - 0.6);
  const chrome = callout.variant === "browser";
  const width = Math.min(
    220,
    Math.max(chrome ? 148 : 108, titleW, detailW) + PAD_X * 2,
  );
  const height =
    (chrome ? 22 + PAD_Y : PAD_Y) + LINE + (callout.detail && !chrome ? LINE + 2 : 0) + PAD_Y;
  return { width, height };
}

function place(
  box: NodeBox,
  side: NonNullable<SceneCallout["side"]>,
  width: number,
  height: number,
) {
  switch (side) {
    case "below":
      return { x: box.cx - width / 2, y: box.cy + box.hh + 34, tip: "up" as const };
    case "left":
      return {
        x: box.cx - box.hw - GAP - width,
        y: box.cy - height / 2,
        tip: "right" as const,
      };
    case "right":
      return { x: box.cx + box.hw + GAP, y: box.cy - height / 2, tip: "left" as const };
    case "above":
    default:
      return {
        x: box.cx - width / 2,
        y: box.cy - box.hh - GAP - height,
        tip: "down" as const,
      };
  }
}

/** Bounding boxes of every callout — used to keep them inside the viewBox. */
export function calloutBounds(
  boxes: Map<NodeId, NodeBox>,
  callouts: SceneCallout[],
): Array<{ x0: number; y0: number; x1: number; y1: number }> {
  return callouts.flatMap((callout) => {
    const box = boxes.get(callout.at);
    if (!box) return [];
    const { width, height } = measure(callout);
    const side = callout.side ?? "above";
    const { x, y } = place(box, side, width, height);
    const tipExtra = 8;
    return [
      {
        x0: x - tipExtra,
        y0: y - tipExtra,
        x1: x + width + tipExtra,
        y1: y + height + tipExtra,
      },
    ];
  });
}

interface SceneCalloutsProps {
  boxes: Map<NodeId, NodeBox>;
  callouts: SceneCallout[];
}

export function SceneCallouts({ boxes, callouts }: SceneCalloutsProps) {
  if (callouts.length === 0) return null;

  return (
    <g className="iso-callouts" aria-hidden>
      {callouts.map((callout, index) => {
        const box = boxes.get(callout.at);
        if (!box) return null;
        const { width, height } = measure(callout);
        const side = callout.side ?? "above";
        const { x, y, tip } = place(box, side, width, height);
        const chrome = callout.variant === "browser";

        return (
          <g
            key={`${callout.at}-${index}`}
            className="iso-callout"
            transform={`translate(${x} ${y})`}
          >
            <LocalTip tip={tip} width={width} height={height} />
            <rect className="iso-callout-card" width={width} height={height} rx={10} ry={10} />
            {chrome ? (
              <>
                <rect
                  className="iso-callout-chrome"
                  x={PAD_X - 4}
                  y={PAD_Y - 2}
                  width={width - (PAD_X - 4) * 2}
                  height={18}
                  rx={5}
                />
                <circle cx={PAD_X + 4} cy={PAD_Y + 7} r={2.2} className="iso-callout-dot r" />
                <circle cx={PAD_X + 12} cy={PAD_Y + 7} r={2.2} className="iso-callout-dot y" />
                <circle cx={PAD_X + 20} cy={PAD_Y + 7} r={2.2} className="iso-callout-dot g" />
                <text className="iso-callout-url" x={PAD_X + 30} y={PAD_Y + 11}>
                  {truncate(callout.detail ?? "", Math.floor((width - 52) / 5.4))}
                </text>
                <text className="iso-callout-text" x={PAD_X} y={PAD_Y + 18 + LINE}>
                  {callout.text}
                </text>
              </>
            ) : (
              <>
                <text className="iso-callout-text" x={PAD_X} y={PAD_Y + LINE - 2}>
                  {callout.text}
                </text>
                {callout.detail && (
                  <text className="iso-callout-detail" x={PAD_X} y={PAD_Y + LINE * 2}>
                    {truncate(callout.detail, Math.floor((width - PAD_X * 2) / 5.5))}
                  </text>
                )}
              </>
            )}
          </g>
        );
      })}
    </g>
  );
}

function LocalTip({
  tip,
  width,
  height,
}: {
  tip: "up" | "down" | "left" | "right";
  width: number;
  height: number;
}) {
  const midX = width / 2;
  const midY = height / 2;
  const s = 6;
  let d = "";
  switch (tip) {
    case "up":
      d = `M ${midX - s} 0 L ${midX} -7 L ${midX + s} 0`;
      break;
    case "down":
      d = `M ${midX - s} ${height} L ${midX} ${height + 7} L ${midX + s} ${height}`;
      break;
    case "left":
      d = `M 0 ${midY - s} L -7 ${midY} L 0 ${midY + s}`;
      break;
    case "right":
      d = `M ${width} ${midY - s} L ${width + 7} ${midY} L ${width} ${midY + s}`;
      break;
  }
  return <path className="iso-callout-tip" d={d} />;
}

function truncate(value: string, max: number) {
  if (value.length <= max) return value;
  return `${value.slice(0, Math.max(0, max - 1))}…`;
}
