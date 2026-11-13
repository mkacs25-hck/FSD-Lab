export type Mode = "light" | "dark" | "system";

export interface Palette {
  id: string;
  label: string;
  hue: number | null; // null = original green theme
}

export const PALETTES: Palette[] = [
  { id: "default", label: "Forest", hue: null },
  { id: "ocean", label: "Ocean", hue: 230 },
  { id: "violet", label: "Violet", hue: 300 },
  { id: "rose", label: "Rose", hue: 5 },
  { id: "sunset", label: "Sunset", hue: 50 },
];

export interface ThemeState {
  mode: Mode;
  paletteId: string;
  customHue: number;
}

const KEY = "theme-state";
export const DEFAULT_STATE: ThemeState = { mode: "dark", paletteId: "default", customHue: 200 };

export function loadTheme(): ThemeState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return DEFAULT_STATE;
}

function resolveHue(state: ThemeState): number | null {
  if (state.paletteId === "custom") return state.customHue;
  return PALETTES.find((p) => p.id === state.paletteId)?.hue ?? null;
}

export function applyTheme(state: ThemeState): boolean {
  const root = document.documentElement;

  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = state.mode === "dark" || (state.mode === "system" && systemDark);
  root.classList.toggle("dark", isDark);

  const hue = resolveHue(state);
  if (hue === null) {
    root.removeAttribute("data-tinted");
    root.style.removeProperty("--hue");
  } else {
    root.setAttribute("data-tinted", "");
    root.style.setProperty("--hue", String(hue));
  }

  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  return isDark;
}