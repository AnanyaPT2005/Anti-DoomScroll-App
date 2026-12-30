import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { getVersion, subscribe } from "./db";

/**
 * Loads data from the database and loads it again after every write. Returns undefined until the first load, and
 * keeps the last value while a newer one loads, so a screen never flashes empty.
 */
export function useLive<T>(load: () => Promise<T>, deps: readonly unknown[] = []): T | undefined {
  const version = useSyncExternalStore(subscribe, getVersion, getVersion);
  const [value, setValue] = useState<T | undefined>(undefined);
  const loader = useRef(load);
  loader.current = load;
  useEffect(() => {
    let live = true;
    loader.current().then(
      (next) => {
        if (live) setValue(next);
      },
      () => {},
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, ...deps]);
  return value;
}
