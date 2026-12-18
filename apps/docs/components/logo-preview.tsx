"use client";

import { useSyncExternalStore } from "react";
import { Logo } from "./logo";
import { DriftLogo, driftMarks } from "./logo-drift";

const key = "bones:preview-logo";
const listeners = new Set<() => void>();
type Choice = "S13D" | keyof typeof driftMarks;
let selected: Choice = "S3";

function isChoice(id: string): id is Choice {
  return id === "S13D" || Object.hasOwn(driftMarks, id);
}

if (typeof window !== "undefined") {
  try {
    const saved = sessionStorage.getItem(key);
    if (saved && isChoice(saved)) selected = saved;
  } catch {
    // Keep the switch usable when storage is disabled.
  }
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

function useLogoChoice() {
  return useSyncExternalStore<Choice>(
    subscribe,
    () => selected,
    () => "S3",
  );
}

function selectLogo(id: Choice) {
  selected = id;
  try {
    sessionStorage.setItem(key, id);
  } catch {
    // The in-memory choice still applies to both headers.
  }
  for (const notify of listeners) notify();
}

export function PreviewLogo() {
  const id = useLogoChoice();
  return (
    <span className="inline-flex w-[93px]">
      {id === "S13D" ? (
        <Logo width={91} height={28} />
      ) : (
        <DriftLogo variant={id} width={93} height={28} />
      )}
    </span>
  );
}

export function LogoSwitch() {
  const current = useLogoChoice();
  const jaw = current === "S13D" || current === "S3" ? "" : current;
  return (
    <div
      role="group"
      aria-label="Preview logo"
      className="ms-1 inline-flex shrink-0 self-center rounded-lg border border-fd-border bg-fd-secondary p-0.5 align-middle"
    >
      {(["S13D", "S3"] as const).map((id) => (
        <button
          key={id}
          type="button"
          title={id === "S13D" ? "Signal · solid jaw" : "Drift · trailing lines"}
          aria-pressed={current === id}
          onClick={() => selectLogo(id)}
          className="h-6 cursor-pointer rounded-md px-1 font-mono text-[11px] font-medium text-fd-muted-foreground hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-fd-ring aria-pressed:bg-fd-background aria-pressed:text-fd-foreground aria-pressed:shadow-sm"
        >
          {id}
        </button>
      ))}
      <select
        aria-label="Drift jaw"
        title={jaw ? driftMarks[jaw].name : "Try a solid jaw on Drift"}
        value={jaw}
        onChange={(event) => {
          const id = event.target.value;
          if (isChoice(id)) selectLogo(id);
        }}
        className="h-6 w-12 cursor-pointer rounded-md bg-transparent ps-1 font-mono text-[11px] font-medium text-fd-muted-foreground hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-fd-ring data-[active=true]:bg-fd-background data-[active=true]:text-fd-foreground data-[active=true]:shadow-sm"
        data-active={Boolean(jaw)}
      >
        <option value="" disabled>
          Jaw
        </option>
        {[
          ["G", "Glide studies"],
          ["S3", "Drift jaws"],
        ].map(([prefix, group]) => (
          <optgroup key={group} label={group}>
            {Object.entries(driftMarks)
              .filter(([id]) => id !== "S3" && id.startsWith(prefix))
              .map(([id, mark]) => (
                <option key={id} value={id}>
                  {id} · {mark.name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}
