import { useEffect, useState } from "react";

const KEY = "dg_getstarted";

function readFlags() {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/** Records that a step was done in this browser and notifies the checklist. */
export function markStarted(step) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...readFlags(), [step]: true }));
  } catch {
    return;
  }
  window.dispatchEvent(new Event("dg-getstarted"));
}

export function useStartedFlags() {
  const [flags, setFlags] = useState({});

  useEffect(() => {
    const sync = () => setFlags(readFlags());
    sync();
    window.addEventListener("dg-getstarted", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("dg-getstarted", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return flags;
}