"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { SOUNDS, SOUND_BY_ID, type SoundId } from "@/content/sounds";
import { KEYS, readJSON, writeJSON } from "@/lib/storage";
import { getEngine } from "./engine";

type SoundState = {
  supported: boolean;
  active: SoundId[];
  paused: boolean;
  master: number;
  layerVolumes: Record<SoundId, number>;
  sleepEndsAt: number | null;
  toggle: (id: SoundId) => void;
  play: (id: SoundId) => void;
  stop: (id: SoundId) => void;
  stopAll: () => void;
  /** replace the current mix with exactly these sounds (environments) */
  setMix: (ids: SoundId[]) => void;
  pause: () => void;
  resume: () => void;
  setMaster: (v: number) => void;
  setLayerVolume: (id: SoundId, v: number) => void;
  setSleep: (minutes: number | null) => void;
  bell: (freq?: number) => void;
  getAnalyser: () => AnalyserNode | null;
};

const Ctx = createContext<SoundState | null>(null);

const defaultLayers = Object.fromEntries(SOUNDS.map((s) => [s.id, 0.7])) as Record<SoundId, number>;

export function SoundProvider({ children }: { children: ReactNode }) {
  const engine = getEngine();
  const [supported, setSupported] = useState(true);
  const [active, setActive] = useState<SoundId[]>([]);
  const [paused, setPaused] = useState(false);
  const [master, setMasterState] = useState(0.8);
  const [layerVolumes, setLayerVolumes] = useState<Record<SoundId, number>>(defaultLayers);
  const [sleepEndsAt, setSleepEndsAt] = useState<number | null>(null);
  const sleepTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const layerRef = useRef(layerVolumes);

  // restore remembered volumes (client only)
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- hydrate from storage once, after mount */
    setSupported(engine.supported);
    const m = readJSON<number>(KEYS.volume, 0.8);
    const safe = Number.isFinite(m) ? Math.min(1, Math.max(0, m)) : 0.8;
    setMasterState(safe);
    engine.setMasterVolume(safe);
    const stored = readJSON<Partial<Record<SoundId, number>>>(KEYS.layerVolumes, {});
    const merged = { ...defaultLayers, ...stored };
    layerRef.current = merged;
    setLayerVolumes(merged);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [engine]);

  const refreshMediaSession = useCallback((ids: SoundId[], isPaused: boolean) => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    try {
      if (!ids.length) {
        navigator.mediaSession.metadata = null;
        navigator.mediaSession.playbackState = "none";
        return;
      }
      navigator.mediaSession.metadata = new MediaMetadata({
        title: ids.map((id) => SOUND_BY_ID[id].name).join(" · "),
        artist: "SUKUN",
        album: "Tabiat tovushlari",
      });
      navigator.mediaSession.playbackState = isPaused ? "paused" : "playing";
    } catch {
      /* ignore */
    }
  }, []);

  const play = useCallback(
    (id: SoundId) => {
      engine.start(id, layerRef.current[id] ?? 0.7, SOUND_BY_ID[id].file);
      void engine.resume();
      setPaused(false);
      setActive((prev) => (prev.includes(id) ? prev : [...prev, id]));
    },
    [engine],
  );

  const stop = useCallback(
    (id: SoundId) => {
      engine.stop(id);
      setActive((prev) => prev.filter((x) => x !== id));
    },
    [engine],
  );

  const toggle = useCallback(
    (id: SoundId) => {
      if (engine.isPlaying(id)) stop(id);
      else play(id);
    },
    [engine, play, stop],
  );

  const clearSleep = useCallback(() => {
    if (sleepTimer.current) clearTimeout(sleepTimer.current);
    sleepTimer.current = null;
    setSleepEndsAt(null);
  }, []);

  const stopAll = useCallback(() => {
    engine.stopAll();
    setActive([]);
    setPaused(false);
    clearSleep();
  }, [engine, clearSleep]);

  const setMix = useCallback(
    (ids: SoundId[]) => {
      for (const id of SOUNDS.map((s) => s.id)) {
        if (!ids.includes(id) && engine.isPlaying(id)) engine.stop(id);
      }
      for (const id of ids) if (!engine.isPlaying(id)) engine.start(id, layerRef.current[id] ?? 0.7, SOUND_BY_ID[id].file);
      void engine.resume();
      setPaused(false);
      setActive(ids);
    },
    [engine],
  );

  const pause = useCallback(() => {
    void engine.suspend();
    setPaused(true);
  }, [engine]);

  const resume = useCallback(() => {
    engine.ensure();
    void engine.resume();
    setPaused(false);
  }, [engine]);

  const setMaster = useCallback(
    (v: number) => {
      setMasterState(v);
      engine.setMasterVolume(v);
      writeJSON(KEYS.volume, v);
    },
    [engine],
  );

  const setLayerVolume = useCallback(
    (id: SoundId, v: number) => {
      const next = { ...layerRef.current, [id]: v };
      layerRef.current = next;
      setLayerVolumes(next);
      engine.setLayerVolume(id, v);
      writeJSON(KEYS.layerVolumes, next);
    },
    [engine],
  );

  const setSleep = useCallback(
    (minutes: number | null) => {
      clearSleep();
      if (!minutes) return;
      const ms = minutes * 60_000;
      setSleepEndsAt(Date.now() + ms);
      // begin a 30 second fade before the end
      sleepTimer.current = setTimeout(
        () => {
          engine.fadeOutAll(30, () => {
            setActive([]);
            setSleepEndsAt(null);
          });
        },
        Math.max(0, ms - 30_000),
      );
    },
    [engine, clearSleep],
  );

  const bell = useCallback((freq?: number) => engine.bell(freq), [engine]);
  const getAnalyser = useCallback(() => engine.analyser, [engine]);

  useEffect(() => {
    refreshMediaSession(active, paused);
  }, [active, paused, refreshMediaSession]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.setActionHandler("pause", pause);
      navigator.mediaSession.setActionHandler("play", resume);
      navigator.mediaSession.setActionHandler("stop", stopAll);
    } catch {
      /* some actions unsupported */
    }
  }, [pause, resume, stopAll]);

  useEffect(() => () => clearSleep(), [clearSleep]);

  const value = useMemo<SoundState>(
    () => ({
      supported,
      active,
      paused,
      master,
      layerVolumes,
      sleepEndsAt,
      toggle,
      play,
      stop,
      stopAll,
      setMix,
      pause,
      resume,
      setMaster,
      setLayerVolume,
      setSleep,
      bell,
      getAnalyser,
    }),
    [supported, active, paused, master, layerVolumes, sleepEndsAt, toggle, play, stop, stopAll, setMix, pause, resume, setMaster, setLayerVolume, setSleep, bell, getAnalyser],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSound() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSound must be used inside <SoundProvider>");
  return ctx;
}
