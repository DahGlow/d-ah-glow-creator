import { createContext, useContext, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "dg_plain_appearance";

const AppearanceContext = createContext({ reduceMotion: false, setReduceMotion: () => {} });

/**
 * "Reduce motion & plain background": turns off every animation and replaces
 * the background video with a plain white background. The choice is kept in
 * this browser so it survives reloads.
 */
export function AppearanceProvider({ children }) {
  const [reduceMotion, setReduceMotion] = useState(false);
  const loaded = useRef(false);

  // Read the saved choice after mount so the server and first client render match.
  useEffect(() => {
    try {
      setReduceMotion(window.localStorage.getItem(STORAGE_KEY) === "1");
    } catch {
      setReduceMotion(false);
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("plain-mode", reduceMotion);
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, reduceMotion ? "1" : "0");
    } catch {
      // Storage can be unavailable in private mode: the choice lasts this visit.
    }
  }, [reduceMotion]);

  return (
    <AppearanceContext.Provider value={{ reduceMotion, setReduceMotion }}>
      {children}
    </AppearanceContext.Provider>
  );
}

export function useAppearance() {
  return useContext(AppearanceContext);
}