"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "./useAppStore";

/**
 * Returns true once the persisted Zustand store has rehydrated from
 * localStorage. Always false during SSR; flips to true on the client after
 * rehydration completes.
 */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const api = useAppStore.persist;
    if (!api) return;
    if (api.hasHydrated()) {
      setHydrated(true);
      return;
    }
    const unsub = api.onFinishHydration(() => setHydrated(true));
    return () => unsub();
  }, []);
  return hydrated;
}
