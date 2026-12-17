"use client";

import { useCallback, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** True after hydration. Server render and first client render both see false. */
export function useIsClient() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

const EVENT = "q-local-flag";

/** Boolean persisted in localStorage, hydration-safe (server snapshot is false). */
export function useLocalFlag(key: string): [boolean, (next: boolean) => void] {
  const subscribe = useCallback((cb: () => void) => {
    window.addEventListener("storage", cb);
    window.addEventListener(EVENT, cb);
    return () => {
      window.removeEventListener("storage", cb);
      window.removeEventListener(EVENT, cb);
    };
  }, []);
  const value = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key) === "1",
    () => false
  );
  const set = useCallback(
    (next: boolean) => {
      localStorage.setItem(key, next ? "1" : "0");
      window.dispatchEvent(new Event(EVENT));
    },
    [key]
  );
  return [value, set];
}
