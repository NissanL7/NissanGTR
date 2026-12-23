import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode } from "react";
import { AudioEngine } from "./AudioEngine";

interface AudioValue {
  enabled: boolean;
  supported: boolean;
  toggle: () => Promise<void>;
  updateEngine: (rpm: number, throttle: number) => void;
  setAtmosphere: (amount: number) => void;
  relay: () => void;
}

const AudioContextValue = createContext<AudioValue | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const engine = useRef<AudioEngine | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    engine.current = new AudioEngine();
    setSupported(Boolean(window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext));
    return () => { void engine.current?.dispose(); };
  }, []);

  const toggle = useCallback(async () => {
    if (!engine.current) return;
    if (enabled) {
      await engine.current.stop();
      setEnabled(false);
    } else {
      try {
        await engine.current.start();
        engine.current.setAtmosphere(0.55);
        setEnabled(true);
      } catch {
        setSupported(false);
      }
    }
  }, [enabled]);

  const value = useMemo<AudioValue>(() => ({
    enabled,
    supported,
    toggle,
    updateEngine: (rpm, throttle) => engine.current?.updateEngine(rpm, throttle),
    setAtmosphere: (amount) => engine.current?.setAtmosphere(amount),
    relay: () => engine.current?.relay(),
  }), [enabled, supported, toggle]);

  return <AudioContextValue.Provider value={value}>{children}</AudioContextValue.Provider>;
}

export function useAudio() {
  const value = useContext(AudioContextValue);
  if (!value) throw new Error("useAudio must be used inside AudioProvider");
  return value;
}
