import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { soundscape } from "./soundscape";

interface SoundApi {
  lofiOn: boolean;
  lofiVol: number;
  toggleLofi: () => void;
  setLofiVol: (v: number) => void;
  blip: typeof soundscape.blip;
}

const SoundContext = createContext<SoundApi | null>(null);

/**
 * SoundProvider — the generative lofi channel + UI blips.
 * (The old rain/thunder bus and its storm bridges were removed with
 * the storm world; the site is quiet unless the visitor opts in.)
 */
export function SoundProvider({ children }: { children: ReactNode }) {
  const [lofiOn, setLofiOn] = useState(() => soundscape.lofiOn);
  const [lofiVol, setLofiVolState] = useState(() => soundscape.lofiVolume);

  const toggleLofi = useCallback(() => {
    soundscape.toggleLofi().then((on) => setLofiOn(on));
  }, []);

  const setLofiVol = useCallback((v: number) => {
    soundscape.setVolume(v);
    setLofiVolState(v);
  }, []);

  const value = useMemo<SoundApi>(
    () => ({
      lofiOn,
      lofiVol,
      toggleLofi,
      setLofiVol,
      blip: (kind?: "hover" | "click" | "toggle" | "success") =>
        soundscape.blip(kind ?? "hover"),
    }),
    [lofiOn, lofiVol, toggleLofi, setLofiVol]
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound() {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    // Safe no-op fallback so components work outside the provider too.
    return {
      lofiOn: false,
      lofiVol: 0.8,
      toggleLofi: () => {},
      setLofiVol: () => {},
      blip: (() => {}) as typeof soundscape.blip,
    } satisfies SoundApi;
  }
  return ctx;
}
