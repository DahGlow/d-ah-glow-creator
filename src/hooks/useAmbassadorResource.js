import { useCallback, useEffect, useRef, useState } from "react";
import { ambassador, friendlyMessage } from "@/lib/creatorApi";

/**
 * Reads one ambassador API action. All data comes from the live backend.
 */
export default function useAmbassadorResource(action, payload) {
  const key = JSON.stringify(payload || {});
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const inFlight = useRef(false);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    // One request per resource at a time: a repeat call (double mount, retry
    // while loading) must not fire a second request for the same data.
    if (inFlight.current) return;
    inFlight.current = true;

    setState((prev) => ({ ...prev, loading: true, error: null }));
    const result = await ambassador.action(action, JSON.parse(key));
    inFlight.current = false;

    if (!alive.current) return;

    if (result.status === 401) {
      window.location.assign("/login");
      return;
    }

    if (!result.ok || result.data?.success === false) {
      setState({ data: result.data || null, loading: false, error: friendlyMessage(result.data) });
      return;
    }

    setState({ data: result.data, loading: false, error: null });
  }, [action, key]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}