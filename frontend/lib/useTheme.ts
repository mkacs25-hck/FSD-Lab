"use client";

import { useCallback, useEffect, useState } from "react";
import { ThemeState, applyTheme, loadTheme, DEFAULT_STATE } from "./theme";

export function useTheme() {
  const [state, setState] = useState<ThemeState>(DEFAULT_STATE);
  const [ready, setReady] = useState(false);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    setState(loadTheme());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) setIsDark(applyTheme(state));
  }, [state, ready]);

  useEffect(() => {
    if (!ready || state.mode !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setIsDark(applyTheme(state));
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [state, ready]);

  const update = useCallback(
    (patch: Partial<ThemeState>) => setState((s) => ({ ...s, ...patch })),
    []
  );

  return { state, update, isDark };
}