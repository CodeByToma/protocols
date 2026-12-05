"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getProtocol, PROTOCOLS } from "@/lib/protocols/catalog";
import type { PacketEvent, ProtocolDefinition } from "@/lib/protocols/types";

export type ViewMode = "network" | "sequence";
export type Speed = 0.5 | 1 | 1.5 | 2;

const STEP_MS: Record<Speed, number> = {
  0.5: 2200,
  1: 1400,
  1.5: 900,
  2: 600,
};

export function useExplorer() {
  const [protocolId, setProtocolId] = useState(PROTOCOLS[0].id);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>(1);
  const [view, setView] = useState<ViewMode>("network");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [flyingPacket, setFlyingPacket] = useState<PacketEvent | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const protocol: ProtocolDefinition = useMemo(
    () => getProtocol(protocolId),
    [protocolId],
  );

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

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const selectProtocol = useCallback((id: string) => {
    clearTimer();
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
    clearTimer();
    setPlaying(false);
    setStepIndex(0);
    setFlyingPacket(null);
  }, []);

  const stepForward = useCallback(() => {
    if (stepIndex >= protocol.steps.length - 1) {
      setPlaying(false);
      return;
    }
    goToStep(stepIndex + 1);
  }, [goToStep, protocol.steps.length, stepIndex]);

  const stepBack = useCallback(() => {
    if (stepIndex <= 0) return;
    goToStep(stepIndex - 1);
  }, [goToStep, stepIndex]);

  const togglePlay = useCallback(() => {
    if (stepIndex >= protocol.steps.length - 1) {
      setStepIndex(0);
      setFlyingPacket(protocol.steps[0]?.packets[0] ?? null);
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  }, [protocol.steps, stepIndex]);

  useEffect(() => {
    clearTimer();
    if (!playing) return;

    timerRef.current = setTimeout(() => {
      if (stepIndex >= protocol.steps.length - 1) {
        setPlaying(false);
        return;
      }
      goToStep(stepIndex + 1);
    }, STEP_MS[speed]);

    return clearTimer;
  }, [playing, stepIndex, speed, protocol.steps.length, goToStep]);

  useEffect(() => {
    const packets = step.packets;
    if (!packets.length) {
      setFlyingPacket(null);
      return;
    }
    setFlyingPacket(packets[0]);
    if (packets.length === 1) return;

    const timers = packets.slice(1).map((pkt, i) =>
      setTimeout(() => setFlyingPacket(pkt), (i + 1) * 320),
    );
    return () => timers.forEach(clearTimeout);
  }, [step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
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
    flyingPacket,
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
