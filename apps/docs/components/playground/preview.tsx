import { Select } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { examples } from "@/examples";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ScanLine, Inbox, CircleAlert } from "lucide-react";
import { type State, states } from "@/examples/shared";
import type { Example } from "@/lib/catalog";
import { measure, observe } from "@/lib/measure";

export type View = "Compare" | "Preview" | "Code";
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
                <div className="state-label">
                  <i className="status-dot" data-state="Loaded" />
                  <span>Loaded</span>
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
              <small>{size} px</small>
            </div>
            <div className="viewport">
              <div ref={right} className="frame">
                <Sample example={example} state={state} retry={retry} />
              </div>
            </div>
          </div>
        </div>
      </div>
      {compare && (
        <Collapsible className="report">
          <CollapsibleTrigger>
            <ScanLine size={16} />
            Layout changes{" "}
            <span className="muted">
              {changed.length} of {report.length} landmarks
            </span>
            <ChevronDown size={16} />
          </CollapsibleTrigger>
          <CollapsibleContent>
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
          </CollapsibleContent>
        </Collapsible>
      )}
    </>
  );
}
