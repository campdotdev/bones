"use client";
import { DocsTitle, DocsDescription } from "fumadocs-ui/layouts/docs/page";
import Link from "next/link";
import { useTheme } from "next-themes";
import { hasOpenPopup, usePlayground } from "./layout";
import { useState, useEffect } from "react";
import {
  Info,
  Columns2,
  PanelTop,
  Monitor,
  Tablet,
  Smartphone,
  Ruler,
  RotateCw,
  CodeXml,
  SlidersHorizontal,
  Waves,
  Play,
  Square,
} from "lucide-react";
import { catalog, levels } from "@/lib/catalog";
import type { State } from "@/examples/shared";
import { Preview, type Motion, type View } from "./preview";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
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
  const [playing, setPlaying] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [options, setOptions] = useState(false);

  useEffect(() => {
    if (!options) return;
    function key(event: KeyboardEvent) {
      if (event.key === "Escape" && !hasOpenPopup()) setOptions(false);
    }
    // Check before Base UI closes the menu, even if focus is still on the trigger.
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [options]);

  useEffect(() => {
    if (!playing) return;
    const middle = setTimeout(() => setState("Partial"), duration / 2);
    const end = setTimeout(() => {
      setState("Loaded");
      setHasCompleted(true);
      setPlaying(false);
    }, duration);
    return () => {
      clearTimeout(middle);
      clearTimeout(end);
    };
  }, [playing, duration]);

  function playDemo() {
    setState("Loading");
    setPlaying(true);
  }

  return (
    <>
      <div className="heading">
        <div>
          <div className="row">
            <DocsTitle className="font-display">{example.name}</DocsTitle>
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
        <Button
          className="min-w-28 rounded-lg text-[13px] shadow-sm"
          onClick={() => (playing ? setPlaying(false) : playDemo())}
        >
          {playing ? (
            <>
              <Square fill="currentColor" />
              Stop
            </>
          ) : hasCompleted ? (
            <>
              <RotateCw />
              Replay
            </>
          ) : (
            <>
              <Play fill="currentColor" />
              Play demo
            </>
          )}
        </Button>
      </div>
      <div className="bench">
        <div className="toolbar">
          <ToggleGroup<View>
            className="segment"
            aria-label="View"
            value={view}
            onValueChange={setView}
          >
            {(
              [
                ["Compare", Columns2],
                ["Preview", PanelTop],
                ["Code", CodeXml],
              ] as const
            ).map(([name, Icon]) => (
              <ToggleGroupItem key={name} value={name}>
                <Icon />
                {name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <div className="row tools">
            <ToggleGroup
              className="row devices"
              aria-label="Preview width"
              value={String(device)}
              onValueChange={(value) => setDevice(Number(value))}
            >
              {widths.map(([name, Icon, w]) => (
                <ToggleGroupItem
                  value={String(w)}
                  className="icon"
                  key={name}
                  aria-label={name}
                  title={name}
                >
                  <Icon />
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <Select<Motion>
              className="animation-picker"
              label="Animation"
              value={motion}
              onValueChange={setMotion}
              options={["Shimmer", "Pulse", "Static"]}
              icon={<Waves />}
            />
            <Button
              variant="ghost"
              size="icon-sm"
              className="icon"
              aria-label="Playground settings"
              title="Playground settings"
              aria-expanded={options}
              onClick={() => setOptions(!options)}
            >
              <SlidersHorizontal />
            </Button>
          </div>
        </div>
        {device === -1 && (
          <div className="custom-width">
            Width
            <Slider
              label="Custom width"
              min={240}
              max={1280}
              step={5}
              value={custom}
              onValueChange={setCustom}
            />
            {custom} px
          </div>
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
            <div className="row">
              Demo duration
              <Select
                className="rounded-md border bg-background px-2 py-1"
                label="Demo duration"
                value={duration}
                options={[1000, 2400, 5000]}
                format={(ms) => (ms === 1000 ? "1 second" : ms / 1000 + " seconds")}
                onValueChange={setDuration}
              />
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setTint("");
                setMotion("Shimmer");
                setDuration(2400);
              }}
            >
              <RotateCw />
              Reset
            </Button>
          </div>
        )}
        <div className="workarea" data-split={view === "Code"}>
          <Preview
            example={example}
            state={state}
            change={(s) => {
              setPlaying(false);
              setState(s);
            }}
            width={device === -1 ? custom : device}
            view={view}
            motion={motion}
            retry={playDemo}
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
