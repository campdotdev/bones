"use client";
import { DocsTitle, DocsDescription } from "fumadocs-ui/layouts/docs/page";
import Link from "next/link";
import { useTheme } from "next-themes";
import { hasOpenPopup, usePlayground } from "./layout";
import { useState, useEffect } from "react";
import {
  ActivityIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CodeXmlIcon,
  ColumnsIcon,
  MonitorIcon,
  RefreshIcon,
  RulerIcon,
  SettingsIcon,
  SmartphoneIcon,
  TabletIcon,
} from "hairline-icons";
import { catalog } from "@/lib/catalog";
import type { State } from "@/examples/shared";
import { Preview, type Motion, type View } from "./preview";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
export { Gallery as PlaygroundGallery } from "./gallery";
import { Source } from "./source";
import type { ExampleSource } from "@/lib/example-source";
import { Timeline, atStep, defaultSteps, type Playback } from "./timeline";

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
  ["Responsive", MonitorIcon, 0],
  ["Tablet", TabletIcon, 768],
  ["Mobile", SmartphoneIcon, 375],
  ["Custom", RulerIcon, -1],
] as const;

function ExampleNavigation({ id }: { id: string }) {
  const { visible } = usePlayground();
  const index = visible.findIndex((item) => item.id === id);
  const count = visible.length;
  if (index < 0 || count < 2) return null;
  const previous = visible[(index + count - 1) % count];
  const next = visible[(index + 1) % count];
  return (
    <nav className="row example-nav" aria-label="Browse examples">
      <span>
        {index + 1} / {count}
      </span>
      <Link
        className="icon"
        href={"/playground/" + previous.id}
        title={previous.name}
        aria-label="Previous example"
      >
        <ChevronLeftIcon size={16} />
      </Link>
      <Link
        className="icon"
        href={"/playground/" + next.id}
        title={next.name}
        aria-label="Next example"
      >
        <ChevronRightIcon size={16} />
      </Link>
    </nav>
  );
}

export function Playground({ id, source }: { id: string; source: ExampleSource }) {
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
  const steps = example.steps ?? defaultSteps;
  const last = steps.length - 1;
  const [playback, setPlayback] = useState<Playback>(atStep(0, last));
  const [session, setSession] = useState({ id: 0, autoplay: false });
  function change(state: State, autoplay = false) {
    const step = state === "Loaded" ? last : state === "Partial" ? 1 : 0;
    setPlayback({ state, step });
    setSession((prev) => ({ id: prev.id + 1, autoplay }));
  }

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

  return (
    <>
      <div className="heading">
        <div className="w-full">
          <div className="between">
            <DocsTitle className="font-display">{example.name}</DocsTitle>
            <ExampleNavigation id={id} />
          </div>
          <DocsDescription className="mb-0 mt-3 text-pretty">
            {example.note}
            {guide && (
              <>
                {" "}
                <Link className="underline underline-offset-4 hover:text-fd-primary" href={guide}>
                  Read the guide
                </Link>
              </>
            )}
          </DocsDescription>
        </div>
      </div>
      <div className="bench">
        <div className="toolbar">
          <ToggleGroup<View>
            className="segment"
            aria-label="View"
            value={view}
            onValueChange={setView}
          >
            <ToggleGroupItem value="Compare">
              <ColumnsIcon size={16} />
              Compare
            </ToggleGroupItem>
            <ToggleGroupItem value="Code">
              <CodeXmlIcon size={16} />
              Code
            </ToggleGroupItem>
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
                  <Icon size={16} />
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <Select<Motion>
              className="animation-picker"
              label="Animation"
              value={motion}
              onValueChange={setMotion}
              options={["Shimmer", "Pulse", "Static"]}
              icon={<ActivityIcon size={16} />}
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
              <SettingsIcon size={16} />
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
              <RefreshIcon size={16} />
              Reset
            </Button>
          </div>
        )}
        <Timeline
          key={session.id}
          steps={steps}
          duration={duration}
          initial={playback}
          autoplay={session.autoplay}
          onStep={setPlayback}
        />
        <div className="workarea" data-split={view === "Code"}>
          <Preview
            example={example}
            state={playback.state}
            step={playback.step}
            change={change}
            width={device === -1 ? custom : device}
            view={view}
            motion={motion}
            retry={() => change("Loading", true)}
            tint={tint}
          />
          {view === "Code" && <Source example={example} source={source} />}
        </div>
      </div>
    </>
  );
}
