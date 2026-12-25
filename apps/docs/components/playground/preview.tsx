import { Select } from "@/components/ui/select";
import { examples } from "@/examples";
import { useEffect, useRef, useState } from "react";
import { AlertIcon, EyeIcon, MailIcon } from "hairline-icons";
import { type State, states } from "@/examples/shared";
import type { Example } from "@/lib/catalog";

export type View = "Compare" | "Code";
export type Motion = "Shimmer" | "Pulse" | "Static";

export function Sample({
  example,
  state,
  step,
  retry,
}: {
  example: Example;
  state: State;
  step?: number;
  retry?: () => void;
}) {
  const Component = examples[example.component];
  const busy = state === "Loading" || state === "Partial" || state === "Refreshing";
  return (
    <div className="sample" data-bones data-bone-reserve={example.reserve} aria-busy={busy}>
      {state === "Error" || state === "Empty" ? (
        <div className="example-card notice" role="status">
          {state === "Error" ? <AlertIcon /> : <MailIcon />}
          <h3>{state === "Error" ? "Couldn’t load data" : "No results"}</h3>
          <button onClick={retry}>{state === "Error" ? "Try again" : "Reload example"}</button>
        </div>
      ) : (
        <Component state={state} step={step} />
      )}
    </div>
  );
}

export function StateControl({
  state,
  change,
  label = "Loading state",
}: {
  state: State;
  change: (state: State) => void;
  label?: string;
}) {
  return (
    <Select
      className="state-label"
      label={label}
      value={state}
      options={states}
      onValueChange={change}
      icon={<i className="status-dot" data-state={state} />}
    />
  );
}

export function Preview({
  example,
  state,
  step,
  change,
  view,
  motion,
  width,
  retry,
  tint,
}: {
  example: Example;
  state: State;
  step: number;
  change: (s: State) => void;
  view: View;
  motion: Motion;
  width: number;
  retry: () => void;
  tint: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [holding, setHolding] = useState(false);
  const [size, setSize] = useState(0);
  useEffect(() => {
    const current = frame.current!;
    const resize = new ResizeObserver(() => setSize(current.offsetWidth));
    resize.observe(current);
    return () => resize.disconnect();
  }, []);

  const compare = view === "Compare";
  const style = {
    "--bone-animation": motion === "Static" ? "none" : `bone-${motion.toLowerCase()}`,
    "--bone-base": tint || undefined,
    "--bone-highlight": tint ? `color-mix(in srgb, ${tint} 42%, transparent)` : undefined,
    "--target": width + "px",
    "--frame-size": width ? `${width}px` : "100%",
  };
  return (
    <div className="stage" style={style} data-view={view}>
      <div className="panes" data-holding={compare && holding}>
        {compare && (
          <div className="pane">
            <div className="pane-title">
              <div className="state-label">
                <i className="status-dot" data-state="Loaded" />
                <span>Loaded</span>
              </div>
              <small>{size} px</small>
            </div>
            <div className="viewport">
              <div className="frame">
                <Sample example={example} state="Loaded" retry={retry} />
              </div>
            </div>
          </div>
        )}
        <div className="pane">
          <div className="pane-title">
            <StateControl state={state} change={change} />
            {compare && (
              <button
                className="hold"
                aria-pressed={holding}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setHolding(true);
                }}
                onLostPointerCapture={() => setHolding(false)}
                onKeyDown={(e) => {
                  if (e.key === " " || e.key === "Enter") setHolding(true);
                }}
                onKeyUp={() => setHolding(false)}
                onBlur={() => setHolding(false)}
              >
                <EyeIcon size={16} /> Hold to compare
              </button>
            )}
            <small>{size} px</small>
          </div>
          <div className="viewport">
            <div ref={frame} className="frame">
              <Sample example={example} state={state} step={step} retry={retry} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
