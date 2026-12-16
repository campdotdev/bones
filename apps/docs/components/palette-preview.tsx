"use client";

import { createContext, use, useEffect, useId, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import "./palette-preview.css";

const palettes = ["Catppuccin", "Graphite", "Blueprint", "Juniper", "Ember", "Mulberry"];
const storageKey = "bones-palette";
const Palette = createContext<{ name: string; select: (name: string) => void } | null>(null);

// Apply the saved palette before the page paints, alongside the site's light/dark mode.
const restore = `try {
  const name = localStorage.getItem("${storageKey}");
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
      <div className="mt-1 flex">
        {palettes.map((name) => (
          <label
            key={name}
            title={name}
            className="group relative grid h-10 flex-1 place-items-center"
          >
            <input
              type="radio"
              name={group}
              value={name}
              aria-label={name}
              checked={palette.name === name}
              onChange={() => palette.select(name)}
              className="peer absolute inset-0 size-full cursor-pointer opacity-0"
            />
            <span
              data-palette={name}
              className="grid size-6 place-items-center rounded-full bg-fd-primary text-fd-primary-foreground outline-offset-2 group-hover:outline group-hover:outline-fd-primary peer-checked:outline-2 peer-checked:outline-fd-primary peer-focus-visible:outline-2 peer-focus-visible:outline-fd-foreground"
            >
              {palette.name === name && <Check size={15} strokeWidth={3} aria-hidden />}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
