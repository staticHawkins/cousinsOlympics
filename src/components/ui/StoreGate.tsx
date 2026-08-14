"use client";

import { useEffect, useState } from "react";
import { useOlympicsStore } from "@/store/useOlympicsStore";

/**
 * Delays rendering the app until the persisted store has rehydrated from
 * localStorage. The store uses `skipHydration`, so on the server and the
 * first client render it holds initial state (matching HTML). We trigger
 * rehydration on mount and reveal the app once it finishes — no flash of
 * default data, no hydration mismatch.
 */
export default function StoreGate({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = useOlympicsStore.persist.onFinishHydration(() => setReady(true));
    void useOlympicsStore.persist.rehydrate();
    if (useOlympicsStore.persist.hasHydrated()) setReady(true);
    return unsub;
  }, []);

  if (!ready) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-3" style={{ backgroundColor: "var(--ink)" }}>
        <div className="text-5xl animate-bounce">🏆</div>
        <p className="eyebrow text-[var(--gold)]">Cousins Olympics</p>
      </div>
    );
  }

  return <>{children}</>;
}
