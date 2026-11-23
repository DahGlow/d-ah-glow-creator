import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { creatorAuth } from "@/lib/creatorApi";

const CreatorSessionContext = createContext(null);

export function CreatorSessionProvider({ children }) {
  const [state, setState] = useState({ loading: true, authenticated: false, session: null });

  const refresh = useCallback(async () => {
    const result = await creatorAuth.session();
    const data = result.data || {};
    const next = {
      loading: false,
      authenticated: Boolean(data.authenticated),
      session: data.authenticated ? data : null,
    };
    setState(next);
    return next;
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const setSession = useCallback((session) => {
    setState({ loading: false, authenticated: true, session });
  }, []);

  return (
    <CreatorSessionContext.Provider value={{ ...state, refresh, setSession }}>
      {children}
    </CreatorSessionContext.Provider>
  );
}

export function useCreatorSession() {
  const value = useContext(CreatorSessionContext);
  if (!value) throw new Error("useCreatorSession must be used inside CreatorSessionProvider");
  return value;
}