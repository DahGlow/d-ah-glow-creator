import { useCallback, useEffect, useState } from "react";
import { ambassador, friendlyMessage } from "@/lib/creatorApi";

/**
 * Reads one ambassador API action. All data comes from the live backend.
 */
export default function useAmbassadorResource(action, payload) {
  const key = JSON.stringify(payload || {});
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const load = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    const result = await ambassador.action(action, JSON.parse(key));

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