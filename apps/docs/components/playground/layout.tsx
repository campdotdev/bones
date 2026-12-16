"use client";

import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { DocsPage } from "fumadocs-ui/layouts/docs/page";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { useSidebar } from "fumadocs-ui/layouts/docs/slots/sidebar";
import type { Root } from "fumadocs-core/page-tree";
import { BookOpen, ChevronDown, LayoutGrid, Search, SlidersHorizontal } from "lucide-react";
import { PalettePicker } from "@/components/palette-preview";
import { site } from "@/components/site";
import { catalog, groups, levels } from "@/lib/catalog";
import type { State } from "@/examples/shared";
import type { Motion, View } from "./preview";

// Keep filters and preview preferences when following links between examples.
function useSettings() {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("All");
  const [group, setGroup] = useState("All");
  const [galleryState, setGalleryState] = useState<State>("Loading");
  const [view, setView] = useState<View>("Compare");
  const [motion, setMotion] = useState<Motion>("Shimmer");
  const [device, setDevice] = useState(0);
  const [custom, setCustom] = useState(420);
  const [tint, setTint] = useState("");
  const [duration, setDuration] = useState(2400);
  const matches = catalog.filter(
    (item) =>
      (level === "All" || item.level === level) &&
      [item.name, item.group, item.note]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function clearFilters() {
    setLevel("All");
    setGroup("All");
    setQuery("");
  }
  return {
    query,
    setQuery,
    level,
    setLevel,
    group,
    setGroup,
    galleryState,
    setGalleryState,
    view,
    setView,
    motion,
    setMotion,
    device,
    setDevice,
    custom,
    setCustom,
    tint,
    setTint,
    duration,
    setDuration,
    matches,
    clearFilters,
  };
}

const Settings = createContext<ReturnType<typeof useSettings> | null>(null);

export function usePlayground() {
  const settings = use(Settings);
  if (!settings) throw new Error("Missing playground layout");
  return settings;
}

function SearchShortcut() {
  const { mode, setCollapsed, setOpen } = useSidebar();
  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        document.querySelector("dialog[open]") ||
        (event.target instanceof HTMLElement &&
          event.target.closest("input,textarea,select,[contenteditable]"))
      )
        return;
      event.preventDefault();
      if (mode === "drawer") setOpen(true);
      else setCollapsed(false);
      requestAnimationFrame(() => {
        const fields = document.querySelectorAll<HTMLInputElement>(
          'input[aria-label="Search examples"]',
        );
        Array.from(fields)
          .find((field) => field.getClientRects().length)
          ?.focus();
      });
    }
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, [mode, setOpen, setCollapsed]);
  return null;
}

function ExampleSearch() {
  const { query, setQuery, matches, clearFilters } = usePlayground();
  return (
    <>
      <label className="flex min-h-9 items-center gap-2 rounded-lg border bg-fd-secondary/50 p-1.5 ps-2 text-sm text-fd-muted-foreground focus-within:ring-2 focus-within:ring-fd-ring">
        <Search size={16} />
        <input
          type="search"
          aria-label="Search examples"
          placeholder="Search examples"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-fd-foreground outline-none placeholder:text-fd-muted-foreground"
        />
        {!query && <kbd className="rounded-md border bg-fd-background px-1.5">/</kbd>}
      </label>
      {!matches.length && (
        <p className="text-sm text-fd-muted-foreground">
          No matches.{" "}
          <button onClick={clearFilters} className="underline">
            Clear filters
          </button>
        </p>
      )}
    </>
  );
}

function IntegrationFilter() {
  const { level, setLevel } = usePlayground();
  return (
    <label className="relative order-first mb-2 flex items-center gap-2 rounded-lg border p-2 text-sm text-fd-muted-foreground focus-within:ring-2 focus-within:ring-fd-ring">
      <SlidersHorizontal size={16} />
      {level === "All" ? "All integrations" : level}
      <ChevronDown size={14} className="ms-auto" />
      <select
        className="absolute inset-0 w-full cursor-pointer opacity-0"
        aria-label="Filter by integration"
        value={level}
        onChange={(event) => setLevel(event.target.value)}
      >
        <option value="All">All integrations</option>
        {Object.keys(levels).map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </label>
  );
}

export function PlaygroundLayout({ children, font }: { children: ReactNode; font: string }) {
  const settings = useSettings();
  const tree: Root = {
    name: "Playground",
    children: [{ type: "page", name: "Gallery", url: "/playground/gallery", icon: <LayoutGrid /> }],
  };
  for (const group of groups) {
    const items = settings.matches.filter((item) => item.group === group);
    if (!items.length) continue;
    tree.children.push({ type: "separator", name: group });
    for (const item of items) {
      tree.children.push({
        type: "page",
        name: item.name,
        icon: <item.icon />,
        url: "/playground/" + item.id,
      });
    }
  }
  return (
    <Settings value={settings}>
      <DocsLayout
        {...site}
        tree={tree}
        links={[{ text: "Documentation", url: "/", icon: <BookOpen /> }]}
        searchToggle={{ enabled: false }}
        sidebar={{
          prefetch: false,
          banner: <ExampleSearch />,
          footer: (
            <>
              <IntegrationFilter />
              <PalettePicker />
            </>
          ),
        }}
      >
        <SearchShortcut />
        <main className={"playground " + font}>
          <DocsPage
            full
            breadcrumb={{ enabled: false }}
            footer={{ enabled: false }}
            className="max-w-[100rem] gap-0"
          >
            {children}
          </DocsPage>
        </main>
      </DocsLayout>
    </Settings>
  );
}
