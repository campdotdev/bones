"use client";
import { useState, useEffect, useRef } from "react";
import {
  Info,
  LayoutGrid,
  Search,
  BookOpen,
  Moon,
  Sun,
  ChevronDown,
  X,
  Menu,
  Columns2,
  PanelTop,
  Layers2,
  Monitor,
  Tablet,
  Smartphone,
  Ruler,
  RotateCw,
  CodeXml,
  SlidersHorizontal,
  Waves,
  ExternalLink,
  Play,
  Pause,
} from "lucide-react";
import { catalog, groups, type Example, type Level } from "@/lib/catalog";
import type { State } from "@/examples/shared";
import { Preview, type View, type Motion } from "./preview";
import { Gallery } from "./gallery";
import { Source, type Sources } from "./source";

const levels: Record<Level, string> = {
  Automatic: "Only the loading region needs markers.",
  Configured: "Uses sizing attributes, CSS variables, or field markers.",
  Adapted: "Uses an extra field or wrapper.",
  Unsupported: "Demonstrates a limitation in the original markup.",
};

const widths = [
  ["Responsive", Monitor, 0],
  ["Tablet", Tablet, 768],
  ["Mobile", Smartphone, 375],
  ["Custom", Ruler, -1],
] as const;

export function Playground({ sources }: { sources: Sources }) {
  const [example, setExample] = useState<Example | null>(catalog[0]);
  const [galleryGroup, setGalleryGroup] = useState("All");
  const [galleryState, setGalleryState] = useState<State>("Loading");
  const [state, setState] = useState<State>("Loading");
  const [playing, play] = useState(false);
  const [view, setView] = useState<View>("Compare");
  const [motion, setMotion] = useState<Motion>("Shimmer");
  const [device, setDevice] = useState(0);
  const [custom, setCustom] = useState(420);
  const [dark, setDark] = useState(false);
  const [tint, setTint] = useState("");
  const [options, setOptions] = useState(false);
  const [nav, setNav] = useState(false);
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("All");
  const [duration, setDuration] = useState(2400);
  const search = useRef<HTMLInputElement>(null);

  function choose(item: Example | null) {
    setExample(item);
    setNav(false);
    setOptions(false);
    setState("Loading");
    play(false);
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    function hash() {
      const id = location.hash.slice(1);
      choose(id === "gallery" ? null : (catalog.find((item) => item.id === id) ?? catalog[0]));
    }
    function key(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setNav(false);
        setOptions(false);
      }
      if (
        event.key === "/" &&
        !document.querySelector("dialog[open]") &&
        !(event.target instanceof HTMLInputElement)
      ) {
        event.preventDefault();
        if (window.innerWidth <= 800) setNav(true);
        requestAnimationFrame(() => search.current?.focus());
      }
    }
    if (location.hash) hash();
    window.addEventListener("hashchange", hash);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("hashchange", hash);
      window.removeEventListener("keydown", key);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const middle = setTimeout(() => setState("Partial"), duration / 2);
    const end = setTimeout(() => {
      setState("Loaded");
      play(false);
    }, duration);
    return () => {
      clearTimeout(middle);
      clearTimeout(end);
    };
  }, [playing, duration]);

  function replay() {
    setState("Loading");
    play(true);
  }

  const matches = catalog.filter(
    (item) =>
      (level === "All" || item.level === level) &&
      (item.name + " " + item.group + " " + item.note)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="playground" data-theme={dark ? "dark" : "light"}>
      <header className="top">
        <div className="row">
          <button
            className="icon mobile"
            aria-label={nav ? "Close navigation" : "Open navigation"}
            aria-expanded={nav}
            onClick={() => setNav(!nav)}
          >
            {nav ? <X /> : <Menu />}
          </button>
          <a href="#dashboard" className="brand" onClick={() => choose(catalog[0])}>
            <i />
            Bones
          </a>
          <span className="slash">/</span>
          <span className="product-name">Playground</span>
        </div>
        <div className="row links">
          <a
            href="https://github.com/campdotdev/bones#readme"
            target="_blank"
            rel="noreferrer"
            aria-label="Documentation"
          >
            <BookOpen />
            <span>Docs</span>
            <ExternalLink size={12} />
          </a>
          <a
            href="https://github.com/campdotdev/bones"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 .3a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.54-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.31-.54-1.53.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.87.12 3.18a4.64 4.64 0 0 1 1.24 3.22c0 4.61-2.81 5.62-5.48 5.92.43.37.81 1.11.81 2.24v3.28c0 .32.22.69.83.58A12 12 0 0 0 12 .3Z" />
            </svg>
          </a>
          <button
            className="icon"
            aria-label={dark ? "Light mode" : "Dark mode"}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>
      {nav && (
        <button
          className="scrim mobile"
          aria-label="Dismiss navigation"
          onClick={() => setNav(false)}
        />
      )}
      <aside data-open={nav}>
        <label className="search">
          <Search />
          <input
            ref={search}
            type="search"
            aria-label="Search examples"
            placeholder="Search examples"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {!query && <kbd>/</kbd>}
        </label>
        <a
          className="gallery-link"
          href="#gallery"
          aria-current={!example ? "page" : undefined}
          onClick={() => setNav(false)}
        >
          <LayoutGrid />
          Gallery
        </a>
        <nav aria-label="Examples">
          {groups.map((group) => {
            const items = matches.filter((item) => item.group === group);
            if (!items.length) return null;
            return (
              <section key={group}>
                <h2>
                  {group}
                  <small>{items.length}</small>
                </h2>
                {items.map((item) => (
                  <a
                    key={item.id}
                    href={"#" + item.id}
                    aria-current={item === example ? "page" : undefined}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                      if (location.hash === "#" + item.id) choose(item);
                    }}
                  >
                    <item.icon />
                    {item.name}
                  </a>
                ))}
              </section>
            );
          })}
          {!matches.length && (
            <p className="muted p-3">
              No matches.{" "}
              <button
                onClick={() => {
                  setQuery("");
                  setLevel("All");
                }}
              >
                Clear filters
              </button>
            </p>
          )}
        </nav>
        <label className="level-filter">
          <SlidersHorizontal />
          {level === "All" ? "All integrations" : level}
          <ChevronDown />
          <select
            aria-label="Filter by integration"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            <option value="All">All integrations</option>
            {Object.keys(levels).map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
      </aside>
      {example ? (
        renderExample(example)
      ) : (
        <Gallery
          examples={matches}
          group={galleryGroup}
          setGroup={setGalleryGroup}
          state={galleryState}
          setState={setGalleryState}
          clearFilters={() => {
            setLevel("All");
            setQuery("");
            setGalleryGroup("All");
          }}
        />
      )}
    </div>
  );

  function renderExample(example: Example) {
    return (
      <main className="workspace">
        <div className="heading">
          <div>
            <div className="row">
              <h1>{example.name}</h1>
              <span className="level" data-level={example.level} title={levels[example.level]}>
                <i />
                {example.level}
              </span>
            </div>
            <p>{example.note}</p>
          </div>
          <div className="row actions">
            <button className="action primary" onClick={() => (playing ? play(false) : replay())}>
              {playing ? (
                <>
                  <Pause />
                  Stop
                </>
              ) : (
                <>
                  <Play fill="currentColor" />
                  Replay
                </>
              )}
            </button>
          </div>
        </div>
        <div className="bench">
          <div className="toolbar">
            <div className="segment" role="group" aria-label="View">
              {(
                [
                  ["Compare", Columns2],
                  ["Preview", PanelTop],
                  ["Overlay", Layers2],
                  ["Code", CodeXml],
                ] as const
              ).map(([name, Icon]) => (
                <button key={name} aria-pressed={view === name} onClick={() => setView(name)}>
                  <Icon />
                  {name}
                </button>
              ))}
            </div>
            <div className="row tools">
              <div className="row devices" role="group" aria-label="Preview width">
                {widths.map(([name, Icon, w]) => (
                  <button
                    className="icon"
                    key={name}
                    aria-pressed={device === w}
                    aria-label={name}
                    title={name}
                    onClick={() => setDevice(w)}
                  >
                    <Icon />
                  </button>
                ))}
              </div>
              <label className="animation-picker">
                <Waves />
                {motion}
                <ChevronDown />
                <select
                  aria-label="Animation"
                  value={motion}
                  onChange={(e) => setMotion(e.target.value as Motion)}
                >
                  <option>Shimmer</option>
                  <option>Pulse</option>
                  <option>Static</option>
                </select>
              </label>
              <button
                className="icon"
                aria-label="Playground settings"
                title="Playground settings"
                aria-expanded={options}
                onClick={() => setOptions(!options)}
              >
                <SlidersHorizontal />
              </button>
            </div>
          </div>
          {device === -1 && (
            <label className="custom-width">
              Width
              <input
                type="range"
                min={240}
                max={1280}
                step={5}
                value={custom}
                onChange={(e) => setCustom(+e.target.value)}
              />
              {custom} px
            </label>
          )}
          {options && (
            <div className="preferences">
              <label>
                Skeleton color{" "}
                <input
                  type="color"
                  value={tint || (dark ? "#454554" : "#dadbe1")}
                  onChange={(e) => setTint(e.target.value)}
                />
              </label>
              <label>
                Replay{" "}
                <select value={duration} onChange={(e) => setDuration(+e.target.value)}>
                  <option value={1000}>1 second</option>
                  <option value={2400}>2.4 seconds</option>
                  <option value={5000}>5 seconds</option>
                </select>
              </label>
              <button
                onClick={() => {
                  setTint("");
                  setMotion("Shimmer");
                  setDuration(2400);
                }}
              >
                <RotateCw />
                Reset
              </button>
            </div>
          )}
          <div key={example.id} className="workarea" data-split={view === "Code"}>
            <Preview
              example={example}
              state={state}
              change={(s) => {
                play(false);
                setState(s);
              }}
              width={device === -1 ? custom : device}
              view={view}
              motion={motion}
              retry={replay}
              tint={tint}
            />
            <Source example={example} sources={sources} />
          </div>
        </div>
        <div className="hint">
          <Info size={15} />
          {levels[example.level]}
        </div>
      </main>
    );
  }
}
