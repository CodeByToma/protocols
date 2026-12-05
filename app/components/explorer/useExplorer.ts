"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getProtocol, PROTOCOLS } from "@/lib/protocols/catalog";
import {
  computeStepDurationMs,
  nextAutoplayIndex,
  PACKET_GAP_MS,
  packetFlightMs,
  playStartIndex,
  type PlaybackSpeed,
} from "@/lib/protocols/playback";
import type { PacketEvent, ProtocolDefinition } from "@/lib/protocols/types";

export type ViewMode = "network" | "sequence";
export type Speed = PlaybackSpeed;

/** @deprecated Prefer importing from `@/lib/protocols/playback`. */
export { packetFlightMs };

export function useExplorer() {
  const [protocolId, setProtocolId] = useState(PROTOCOLS[0].id);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>(0.5);
  const [view, setView] = useState<ViewMode>("network");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [flyingPacket, setFlyingPacket] = useState<PacketEvent | null>(null);

  const stepIndexRef = useRef(stepIndex);

  const protocol: ProtocolDefinition = useMemo(
    () => getProtocol(protocolId),
    [protocolId],
  );

  useEffect(() => {
    stepIndexRef.current = stepIndex;
  }, [stepIndex]);

  const step = protocol.steps[stepIndex] ?? protocol.steps[0];

  const visiblePackets = useMemo(() => {
    const all: PacketEvent[] = [];
    for (let i = 0; i <= stepIndex; i++) {
      all.push(...protocol.steps[i].packets);
    }
    return all;
  }, [protocol, stepIndex]);

  const filteredProtocols = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return PROTOCOLS;
    return PROTOCOLS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q),
    );
  }, [search]);

  const selectProtocol = useCallback((id: string) => {
    setPlaying(false);
    setProtocolId(id);
    setStepIndex(0);
    setFlyingPacket(null);
  }, []);

  const goToStep = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(index, protocol.steps.length - 1));
      setStepIndex(next);
      const packets = protocol.steps[next]?.packets ?? [];
      setFlyingPacket(packets[0] ?? null);
    },
    [protocol],
  );

  const reset = useCallback(() => {
    setPlaying(false);
    setStepIndex(0);
    setFlyingPacket(null);
  }, []);

  const stepForward = useCallback(() => {
    setPlaying(false);
    if (stepIndexRef.current >= protocol.steps.length - 1) return;
    goToStep(stepIndexRef.current + 1);
  }, [goToStep, protocol.steps.length]);

  const stepBack = useCallback(() => {
    setPlaying(false);
    if (stepIndexRef.current <= 0) return;
    goToStep(stepIndexRef.current - 1);
  }, [goToStep]);

  /** Start or pause autoplay — steps advance on their own while playing. */
  const togglePlay = useCallback(() => {
    if (playing) {
      setPlaying(false);
      return;
    }
    const start = playStartIndex(stepIndexRef.current, protocol.steps.length);
    if (start !== stepIndexRef.current) {
      setStepIndex(start);
      setFlyingPacket(protocol.steps[start]?.packets[0] ?? null);
    }
    setPlaying(true);
  }, [playing, protocol.steps]);

  // Autoplay: after the step's packets have had time to fly, go to the next step.
  useEffect(() => {
    if (!playing) return;

    const wait = computeStepDurationMs(step.packets, speed);
    const timer = setTimeout(() => {
      const next = nextAutoplayIndex(
        stepIndexRef.current,
        protocol.steps.length,
      );
      if (next === null) {
        setPlaying(false);
        return;
      }
      goToStep(next);
    }, wait);

    return () => clearTimeout(timer);
  }, [playing, stepIndex, speed, protocol.steps.length, goToStep, step.packets]);

  // Animate packets for the current step, one after another.
  useEffect(() => {
    const packets = step.packets;
    if (!packets.length) return;

    let cancelled = false;
    const timers: Array<ReturnType<typeof setTimeout>> = [];

    const playSequence = async () => {
      for (let i = 0; i < packets.length; i++) {
        if (cancelled) return;
        const pkt = packets[i];
        setFlyingPacket(pkt);
        const wait = packetFlightMs(pkt, speed) + PACKET_GAP_MS;
        await new Promise<void>((resolve) => {
          const id = setTimeout(resolve, wait);
          timers.push(id);
        });
      }
    };

    void playSequence();
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [step, speed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        stepForward();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        stepBack();
      } else if (e.code === "KeyR") {
        reset();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePlay, stepForward, stepBack, reset]);

  return {
    protocol,
    protocolId,
    step,
    stepIndex,
    playing,
    speed,
    view,
    sidebarOpen,
    search,
    flyingPacket: step.packets.length === 0 ? null : flyingPacket,
    visiblePackets,
    filteredProtocols,
    setSpeed,
    setView,
    setSidebarOpen,
    setSearch,
    selectProtocol,
    goToStep,
    reset,
    stepForward,
    stepBack,
    togglePlay,
  };
}

export type ExplorerState = ReturnType<typeof useExplorer>;
