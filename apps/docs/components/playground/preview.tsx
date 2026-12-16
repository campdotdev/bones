import { examples } from "@/examples";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ScanLine, Inbox, CircleAlert } from "lucide-react";
import { type State, states } from "@/examples/shared";
import type { Example } from "@/lib/catalog";
import { measure, observe } from "@/lib/measure";

export type View = "Compare" | "Preview" | "Overlay" | "Code";
export type Motion = "Shimmer" | "Pulse" | "Static";

export function Sample({
  example,
  state,
  retry,
}: {
  example: Example;
  state: State;
  retry: () => void;
}) {
  const Component = examples[example.component];
  const busy = state === "Loading" || state === "Partial" || state === "Refreshing";
  return (
    <div className="sample" data-bones data-bone-reserve={example.reserve} aria-busy={busy}>
      {state === "Error" || state === "Empty" ? (
        <div className="example-card notice" role="status">
          {state === "Error" ? <CircleAlert /> : <Inbox />}
          <h3>{state === "Error" ? "Couldn’t load data" : "No results"}</h3>
          <button onClick={retry}>{state === "Error" ? "Try again" : "Reload example"}</button>
        </div>
      ) : (
        <Component state={state} />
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
    <label className="state-control">
      <i className="status-dot" data-state={state} />
      {state}
      <ChevronDown size={14} />
      <select aria-label={label} value={state} onChange={(e) => change(e.target.value as State)}>
        {states.map((value) => (
          <option key={value}>{value}</option>
        ))}
      </select>
    </label>
  );
}

export function Preview({
  example,
  state,
  change,
  view,
  motion,
  width,
  retry,
  tint,
}: {
  example: Example;
  state: State;
  change: (s: State) => void;
  view: View;
  motion: Motion;
  width: number;
  retry: () => void;
  tint: string;
}) {
  const left = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);
  const [blend, setBlend] = useState(50);
  const [report, setReport] = useState<ReturnType<typeof measure>>([]);
  useEffect(() => {
    const current = right.current!;
    const resize = new ResizeObserver(() => setSize(current.offsetWidth));
    resize.observe(current);
    const stop = left.current && observe(current, left.current, setReport);
    return () => {
      resize.disconnect();
      stop?.();
    };
  }, [view, example]);

  const changed = report.filter((row) => row.delta);
  const overlay = view === "Overlay";
  const compare = view === "Compare";
  const style = {
    "--bone-animation": motion === "Static" ? "none" : `bone-${motion.toLowerCase()}`,
    "--bone-base": tint || undefined,
    "--bone-highlight": tint ? `color-mix(in srgb, ${tint} 42%, transparent)` : undefined,
    "--target": width + "px",
    "--frame-size": width ? `${width}px` : "100%",
  };
  return (
    <>
      <div className="stage" style={style} data-view={view}>
        <div className="panes">
          {compare && (
            <div className="pane">
              <div className="pane-title">
                <div className="row">
                  <i className="status-dot" data-state="Loaded" />
                  Loaded
                </div>
                <small>{size} px</small>
              </div>
              <div className="viewport">
                <div ref={left} className="frame">
                  <Sample example={example} state="Loaded" retry={retry} />
                </div>
              </div>
            </div>
          )}
          <div className="pane">
            <div className="pane-title">
              <StateControl state={state} change={change} />
              {overlay && (
                <label className="blend">
                  Loaded
                  <input
                    type="range"
                    aria-label="Overlay opacity"
                    value={blend}
                    onChange={(e) => setBlend(+e.target.value)}
                  />
                  {blend}%
                </label>
              )}
              <small>{size} px</small>
            </div>
            <div className="viewport">
              <div className="layers">
                <div ref={right} className="frame">
                  <Sample example={example} state={state} retry={retry} />
                </div>
                {overlay && (
                  <div ref={left} inert className="frame overlay" style={{ opacity: blend / 100 }}>
                    <Sample example={example} state="Loaded" retry={retry} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {(compare || overlay) && (
        <details className="report">
          <summary>
            <ScanLine size={16} />
            Layout changes{" "}
            <span className="muted">
              {changed.length} of {report.length} landmarks
            </span>
            <ChevronDown size={16} />
          </summary>
          <div>
            <p>
              Position and size differences from {state.toLowerCase()} to loaded, rounded to the
              nearest pixel. These measurements describe the two previews. They do not measure
              cumulative layout shift over time.
            </p>
            {report.map(({ label, delta }) => (
              <div className="between" key={label}>
                <span>{label}</span>
                <code>{delta || "Stable"}</code>
              </div>
            ))}
          </div>
        </details>
      )}
    </>
  );
}
