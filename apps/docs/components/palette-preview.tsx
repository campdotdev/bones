"use client";

import { createContext, use, useEffect, useId, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import "./palette-preview.css";

const colors = ["Catppuccin", "Blueprint", "Juniper", "Ember", "Mulberry"];
const neutrals = ["Mono", "Paper", "Stone", "Slate", "Graphite", "Bones"];
const palettes = [...colors, ...neutrals];
const storageKey = "bones-palette-v2";
const Palette = createContext<{ name: string; select: (name: string) => void } | null>(null);

// Apply the saved palette before the page paints, alongside the site's light/dark mode.
const restore = `try {
  const previous = localStorage.getItem("bones-palette");
  const name = localStorage.getItem("${storageKey}") ?? (previous === "Graphite" ? "Mono" : previous);
  if (${JSON.stringify(palettes.slice(1))}.includes(name)) document.documentElement.dataset.palette = name;
} catch {}`;

export function PalettePreview({ children }: { children: ReactNode }) {
  const [name, setName] = useState(palettes[0]);
  useEffect(() => {
    setName(document.documentElement.dataset.palette ?? palettes[0]);
  }, []);

  function select(next: string) {
    setName(next);
    const root = document.documentElement;
    if (next === palettes[0]) delete root.dataset.palette;
    else root.dataset.palette = next;
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // The preview still works when browser storage is blocked.
    }
  }

  return (
    <Palette value={{ name, select }}>
      <script dangerouslySetInnerHTML={{ __html: restore }} />
      {children}
    </Palette>
  );
}

export function PalettePicker() {
  const palette = use(Palette);
  const group = useId();
  if (!palette) return null;
  return (
    <fieldset className="order-first mb-2">
      <legend className="w-full px-1 text-xs font-medium">
        Palette
        <span aria-hidden="true" className="float-end font-normal text-fd-muted-foreground">
          {palette.name}
        </span>
      </legend>
      <div className="palette-options">
        {palettes.map((name) => {
          const neutral = neutrals.includes(name);
          return (
            <label key={name} title={name} className={neutral ? "neutral" : undefined}>
              <input
                type="radio"
                name={group}
                value={name}
                aria-label={name}
                checked={palette.name === name}
                onChange={() => palette.select(name)}
              />
              <span data-palette={name} aria-hidden>
                {neutral ? name : palette.name === name && <Check size={15} strokeWidth={3} />}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
