"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getProtocol, PROTOCOLS } from "@/lib/protocols/catalog";
import {
  computeStepDurationMs,
  nextAutoplayIndex,
  PACKET_GAP_MS,
  packetFlightMs,
  playStartIndex,
  STEP_TAIL_MS,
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
  const [packetIndex, setPacketIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>(0.5);
  const [view, setView] = useState<ViewMode>("network");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [flyingPacket, setFlyingPacket] = useState<PacketEvent | null>(null);

  const stepIndexRef = useRef(stepIndex);
  const packetIndexRef = useRef(packetIndex);
  const playingRef = useRef(playing);
  /** Elapsed ms on the current packet slot (flight + gap), for pause/resume. */
  const packetElapsedRef = useRef(0);
  const packetSlotStartedAtRef = useRef<number | null>(null);

  const protocol: ProtocolDefinition = useMemo(
    () => getProtocol(protocolId),
    [protocolId],
  );

  useEffect(() => {
    stepIndexRef.current = stepIndex;
  }, [stepIndex]);

  useEffect(() => {
    packetIndexRef.current = packetIndex;
  }, [packetIndex]);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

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

  const showPacketAt = useCallback(
    (stepIdx: number, pktIdx: number) => {
      const packets = protocol.steps[stepIdx]?.packets ?? [];
      if (!packets.length) {
        setFlyingPacket(null);
        setPacketIndex(0);
        return;
      }
      const nextPkt = Math.max(0, Math.min(pktIdx, packets.length - 1));
      setPacketIndex(nextPkt);
      setFlyingPacket(packets[nextPkt] ?? null);
    },
    [protocol.steps],
  );

  const selectProtocol = useCallback((id: string) => {
    setPlaying(false);
    setProtocolId(id);
    setStepIndex(0);
    setPacketIndex(0);
    setFlyingPacket(null);
    packetElapsedRef.current = 0;
    packetSlotStartedAtRef.current = null;
  }, []);

  const goToStep = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(index, protocol.steps.length - 1));
      setStepIndex(next);
      packetElapsedRef.current = 0;
      packetSlotStartedAtRef.current = null;
      showPacketAt(next, 0);
    },
    [protocol.steps.length, showPacketAt],
  );

  const reset = useCallback(() => {
    setPlaying(false);
    setStepIndex(0);
    setPacketIndex(0);
    setFlyingPacket(null);
    packetElapsedRef.current = 0;
    packetSlotStartedAtRef.current = null;
  }, []);

  const stepForward = useCallback(() => {
    setPlaying(false);
    packetElapsedRef.current = 0;
    packetSlotStartedAtRef.current = null;
    if (stepIndexRef.current >= protocol.steps.length - 1) return;
    goToStep(stepIndexRef.current + 1);
  }, [goToStep, protocol.steps.length]);

  const stepBack = useCallback(() => {
    setPlaying(false);
    packetElapsedRef.current = 0;
    packetSlotStartedAtRef.current = null;
    if (stepIndexRef.current <= 0) return;
    goToStep(stepIndexRef.current - 1);
  }, [goToStep]);

  /** Start or pause autoplay — steps and packets only move while playing. */
  const togglePlay = useCallback(() => {
    if (playingRef.current) {
      // Freeze: bank elapsed time on the current packet slot.
      if (packetSlotStartedAtRef.current != null) {
        packetElapsedRef.current +=
          performance.now() - packetSlotStartedAtRef.current;
        packetSlotStartedAtRef.current = null;
      }
      setPlaying(false);
      return;
    }

    const start = playStartIndex(stepIndexRef.current, protocol.steps.length);
    if (start !== stepIndexRef.current) {
      setStepIndex(start);
      packetElapsedRef.current = 0;
      showPacketAt(start, 0);
    } else {
      const packets = protocol.steps[start]?.packets ?? [];
      if (packets.length > 0) {
        showPacketAt(start, packetIndexRef.current);
      }
    }
    setPlaying(true);
  }, [protocol.steps, showPacketAt]);

  // Autoplay: advance packets (then steps) only while playing. Pause freezes.
  useEffect(() => {
    if (!playing) return;

    const packets = step.packets;
    const stepCount = protocol.steps.length;

    const advanceStep = () => {
      const next = nextAutoplayIndex(stepIndexRef.current, stepCount);
      packetElapsedRef.current = 0;
      packetSlotStartedAtRef.current = null;
      if (next === null) {
        setPlaying(false);
        return;
      }
      setStepIndex(next);
      showPacketAt(next, 0);
    };

    // Empty step: dwell, then move on.
    if (!packets.length) {
      const full = computeStepDurationMs([], speed);
      const remaining = Math.max(0, full - packetElapsedRef.current);
      packetSlotStartedAtRef.current = performance.now();
      const timer = setTimeout(() => {
        packetElapsedRef.current = 0;
        packetSlotStartedAtRef.current = null;
        advanceStep();
      }, remaining);
      return () => {
        clearTimeout(timer);
        if (packetSlotStartedAtRef.current != null) {
          packetElapsedRef.current +=
            performance.now() - packetSlotStartedAtRef.current;
          packetSlotStartedAtRef.current = null;
        }
      };
    }

    const idx = Math.min(packetIndex, packets.length - 1);
    const pkt = packets[idx];
    setFlyingPacket(pkt);

    const flight = packetFlightMs(pkt, speed);
    const isLast = idx >= packets.length - 1;
    const full = flight + PACKET_GAP_MS + (isLast ? STEP_TAIL_MS : 0);
    const remaining = Math.max(0, full - packetElapsedRef.current);

    packetSlotStartedAtRef.current = performance.now();
    const timer = setTimeout(() => {
      packetElapsedRef.current = 0;
      packetSlotStartedAtRef.current = null;
      if (!isLast) {
        const nextIdx = idx + 1;
        setPacketIndex(nextIdx);
        setFlyingPacket(packets[nextIdx] ?? null);
        return;
      }
      advanceStep();
    }, remaining);

    return () => {
      clearTimeout(timer);
      if (packetSlotStartedAtRef.current != null) {
        packetElapsedRef.current +=
          performance.now() - packetSlotStartedAtRef.current;
        packetSlotStartedAtRef.current = null;
      }
    };
  }, [playing, packetIndex, stepIndex, speed, step.packets, protocol.steps.length, showPacketAt]);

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
