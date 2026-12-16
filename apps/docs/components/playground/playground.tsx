"use client";
import { DocsTitle, DocsDescription } from "fumadocs-ui/layouts/docs/page";
import Link from "next/link";
import { useTheme } from "next-themes";
import { usePlayground } from "./layout";
import { useState, useEffect } from "react";
import {
  Info,
  ChevronDown,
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
  Play,
  Pause,
} from "lucide-react";
import { catalog, levels } from "@/lib/catalog";
import type { State } from "@/examples/shared";
import { Preview, type Motion } from "./preview";
import { Gallery } from "./gallery";
import { Source, type Sources } from "./source";

function guideFor(component: string) {
  switch (component) {
    case "Profile":
      return "/styling#overlap-an-avatar-and-a-cover";
    case "ProjectChecklist":
      return "/styling#align-a-bar-with-nearby-text";
    case "MonthlyRevenue":
      return "/styling#add-space-beside-a-loading-bar";
    case "FlexSizing":
      return "/styling#tailwind-flex-utilities";
    case "Media":
      return "/styling#reserve-space-for-media";
    case "Cards":
    case "TeamMembers":
    case "ProjectOverview":
    case "BillingHistory":
      return "/examples#use-shadcnui-components";
  }
}

const widths = [
  ["Responsive", Monitor, 0],
  ["Tablet", Tablet, 768],
  ["Mobile", Smartphone, 375],
  ["Custom", Ruler, -1],
] as const;

export function PlaygroundGallery() {
  const { matches, group, setGroup, galleryState, setGalleryState, clearFilters } = usePlayground();
  return (
    <Gallery
      examples={matches}
      group={group}
      setGroup={setGroup}
      state={galleryState}
      setState={setGalleryState}
      clearFilters={clearFilters}
    />
  );
}

export function Playground({ id, sources }: { id: string; sources: Sources }) {
  const example = catalog.find((item) => item.id === id)!;
  const guide = guideFor(example.component);
  const { resolvedTheme } = useTheme();
  const {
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
  } = usePlayground();
  const [state, setState] = useState<State>("Loading");
  const [playing, play] = useState(false);
  const [options, setOptions] = useState(false);

  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (event.key === "Escape") setOptions(false);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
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

  return (
    <>
      <div className="heading">
        <div>
          <div className="row">
            <DocsTitle>{example.name}</DocsTitle>
            <span className="level" data-level={example.level} title={levels[example.level]}>
              <i />
              {example.level}
            </span>
          </div>
          <DocsDescription className="mb-0 mt-3 text-pretty">
            {example.note}
            {guide && (
              <>
                {" "}
                <Link className="text-fd-primary underline underline-offset-4" href={guide}>
                  Read the guide
                </Link>
              </>
            )}
          </DocsDescription>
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
                value={tint || (resolvedTheme === "dark" ? "#454554" : "#dadbe1")}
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
    </>
  );
}
