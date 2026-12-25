import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon, RefreshIcon } from "hairline-icons";
import { Button } from "@/components/ui/button";
import type { State } from "@/examples/shared";

export const defaultSteps = ["Loading", "Partial", "Loaded"];

export type Playback = {
  state: State;
  step: number;
};

type Mode = "playing" | "paused" | "idle" | "manual";

export function atStep(step: number, last: number): Playback {
  return { step, state: step === 0 ? "Loading" : step === last ? "Loaded" : "Partial" };
}

// Each button covers one interval, including the final, fully loaded state.
function stepAt(position: number, count: number) {
  return Math.min(Math.floor(position * count), count - 1);
}

export function Timeline({
  steps,
  duration,
  initial,
  autoplay,
  onStep,
}: {
  steps: string[];
  duration: number;
  initial: Playback;
  autoplay: boolean;
  onStep: (value: Playback) => void;
}) {
  const count = steps.length;
  const last = count - 1;
  const [position, setPosition] = useState(initial.step / count);
  const cursor = useRef(position);
  const [mode, setMode] = useState<Mode>(() => {
    if (autoplay) return "playing";
    return initial.state === atStep(initial.step, last).state ? "idle" : "manual";
  });
  const playing = mode === "playing";
  const manual = mode === "manual";
  const step = stepAt(position, count);
  // A pause can still resume within the final interval. Jumping to it offers replay.
  const replay = position === 1 || (mode === "idle" && step === last);

  function seconds(value: number) {
    return ((value * duration) / 1000).toFixed(1);
  }

  // Only the player needs frame updates. Render the example when a request resolves.
  useEffect(() => {
    if (!playing) return;
    let frame: number;
    let previous = -1;
    let start: number;
    const from = cursor.current;
    function tick(now: number) {
      start ??= now;
      const next = Math.min(1, (now - start) / duration + from);
      cursor.current = next;
      setPosition(next);
      const index = stepAt(next, count);
      if (index !== previous) {
        previous = index;
        onStep(atStep(index, last));
      }
      if (next === 1) setMode("idle");
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, duration, count, last, onStep]);

  function seek(value: number, nextMode: Mode = "paused") {
    setMode(nextMode);
    cursor.current = value;
    setPosition(value);
    onStep(atStep(stepAt(value, count), last));
  }

  // Keep 10 ms arrow steps without snapping playback to that interval.
  function nudge(event: React.KeyboardEvent<HTMLInputElement>) {
    const forward = event.key === "ArrowRight" || event.key === "ArrowUp";
    const backward = event.key === "ArrowLeft" || event.key === "ArrowDown";
    if (!forward && !backward) return;
    event.preventDefault();
    const ms = event.currentTarget.valueAsNumber + (forward ? 10 : -10);
    seek(Math.min(1, Math.max(0, ms / duration)));
  }

  function toggle() {
    if (playing) {
      setMode("paused");
      return;
    }
    seek(replay || manual ? 0 : position, "playing");
  }

  const label = playing ? "Pause" : replay ? "Replay" : position ? "Resume" : "Play demo";
  const Icon = playing ? PauseIcon : replay ? RefreshIcon : PlayIcon;
  return (
    <div className="timeline">
      <Button
        variant="ghost"
        size="icon-sm"
        className="icon"
        aria-label={label}
        title={label}
        onClick={toggle}
      >
        <Icon size={16} variant={replay ? "outline" : "solid"} />
      </Button>
      <input
        type="range"
        aria-label="Loading timeline"
        value={position * duration}
        min={0}
        max={duration}
        step="any"
        aria-valuetext={
          manual ? initial.state : steps[step] + ", " + seconds(position) + " seconds"
        }
        onChange={(e) => seek(e.target.valueAsNumber / duration)}
        onKeyDown={nudge}
        style={{ "--progress": position * 100 + "%" } as React.CSSProperties}
      />
      <span className="clock">
        {seconds(position)}
        <span> / {seconds(1)}</span>s
      </span>
      <div className="steps" role="group" aria-label="Loading steps">
        {steps.map((name, i) => (
          <button
            aria-label={"Jump to " + name}
            key={name}
            aria-pressed={!manual && i === step}
            onClick={() => seek(i / count, "idle")}
          >
            <small>{seconds(i / count)}s</small>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
