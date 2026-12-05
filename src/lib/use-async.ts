"use client";

import { useCallback, useEffect, useState } from "react";

type State<T> = { data: T | undefined; error: boolean; loading: boolean };

/** Runs an async loader after mount (static pages fill in live data in the browser). */
export function useAsync<T>(load: () => Promise<T>, deps: readonly unknown[] = []) {
  const [state, setState] = useState<State<T>>({ data: undefined, error: false, loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    load().then(
      (data) => active && setState({ data, error: false, loading: false }),
      (err) => {
        console.error(err);
        if (active) setState({ data: undefined, error: true, loading: false });
      },
    );
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- callers pass explicit deps
  }, [attempt, ...deps]);

  const retry = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: false }));
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, retry };
}
