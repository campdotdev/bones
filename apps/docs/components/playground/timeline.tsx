import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon, RefreshIcon } from "hairline-icons";
import { Button } from "@/components/ui/button";
import type { State } from "@/examples/shared";

export const defaultSteps = ["Loading", "Partial", "Loaded"];

export type Playback = {
  state: State;
  step: number;
};

export function atStep(step: number, last: number): Playback {
  return { step, state: step === 0 ? "Loading" : step === last ? "Loaded" : "Partial" };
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
  const last = steps.length - 1;
  const [position, setPosition] = useState(initial.step / last);
  const cursor = useRef(position);
  const [playing, setPlaying] = useState(autoplay);
  const [manual, setManual] = useState(initial.state !== atStep(initial.step, last).state);
  const step = Math.floor(position * last);
  const completed = position === 1;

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
      const index = Math.floor(next * last);
      if (index !== previous) {
        previous = index;
        onStep(atStep(index, last));
      }
      if (next === 1) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, duration, last, onStep]);

  function seek(value: number) {
    setPlaying(false);
    setManual(false);
    cursor.current = value;
    setPosition(value);
    onStep(atStep(Math.floor(value * last), last));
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
      setPlaying(false);
      return;
    }
    const from = completed || manual ? 0 : position;
    seek(from);
    setPlaying(true);
  }

  const label = playing ? "Pause" : completed ? "Replay" : position ? "Resume" : "Play demo";
  const Icon = playing ? PauseIcon : completed ? RefreshIcon : PlayIcon;
  return (
    <div className="timeline">
      <div className="row">
        <Button
          variant="ghost"
          size="icon-sm"
          className="icon"
          aria-label={label}
          title={label}
          onClick={toggle}
        >
          <Icon size={16} variant={completed ? "outline" : "solid"} />
        </Button>
        <input
          type="range"
          aria-label="Loading timeline"
          value={position * duration}
          min={0}
          max={duration}
          step="any"
          aria-valuetext={
            manual
              ? initial.state
              : steps[step] + ", " + ((position * duration) / 1000).toFixed(1) + " seconds"
          }
          onChange={(e) => seek(e.target.valueAsNumber / duration)}
          onKeyDown={nudge}
          style={{ "--progress": position * 100 + "%" } as React.CSSProperties}
        />
        <span className="clock">
          {(Math.floor((position * duration) / 100) / 10).toFixed(1)} /{" "}
          {(duration / 1000).toFixed(1)}s
        </span>
      </div>
      <div className="steps" role="group" aria-label="Loading steps">
        {steps.map((name, i) => (
          <button
            aria-label={"Jump to " + name}
            key={name}
            aria-pressed={!manual && i === step}
            onClick={() => seek(i / last)}
          >
            <small>{(((i / last) * duration) / 1000).toFixed(1)}s</small>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
