"use client";

import { Moon, Palette, Sun } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { PALETTES } from "@/lib/theme";
import { useTheme } from "@/lib/useTheme";

export function ThemeSwitcher() {
  const { state, update, isDark } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Theme settings"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Palette className="size-4" />
      </Button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 space-y-4 rounded-xl border border-border bg-popover p-4 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Mode</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => update({ mode: isDark ? "light" : "dark" })}
            >
              {isDark ? <Sun className="mr-1.5 size-4" /> : <Moon className="mr-1.5 size-4" />}
              {isDark ? "Light" : "Dark"}
            </Button>
          </div>

          <div className="space-y-2">
            <span className="text-sm font-medium">Palette</span>
            <div className="flex gap-2">
              {PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  title={p.label}
                  aria-label={`${p.label} theme`}
                  onClick={() => update({ paletteId: p.id })}
                  style={{
                    background:
                      p.hue === null
                        ? "oklch(0.5234 0.1347 144.1672)"
                        : `oklch(0.75 0.12 ${p.hue})`,
                  }}
                  className={`size-6 rounded-full border-2 ${
                    state.paletteId === p.id ? "border-foreground" : "border-transparent"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-sm font-medium">Custom hue</span>
            <input
              type="range"
              min={0}
              max={360}
              value={state.customHue}
              onChange={(e) =>
                update({ paletteId: "custom", customHue: Number(e.target.value) })
              }
              aria-label="Custom background hue"
              className="w-full"
            />
          </div>
        </div>
      )}
    </div>
  );
}