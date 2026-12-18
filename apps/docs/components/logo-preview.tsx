"use client";

import { useSyncExternalStore } from "react";
import { Logo } from "./logo";
import { DriftLogo } from "./logo-drift";

const key = "bones:preview-logo";
const listeners = new Set<() => void>();
let selected: "S13D" | "S3" = "S13D";

if (typeof window !== "undefined") {
  try {
    if (sessionStorage.getItem(key) === "S3") selected = "S3";
  } catch {
    // Keep the switch usable when storage is disabled.
  }
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

function useLogoChoice() {
  return useSyncExternalStore(
    subscribe,
    () => selected,
    () => "S13D",
  );
}

function selectLogo(id: typeof selected) {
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
      {id === "S3" ? <DriftLogo width={93} height={28} /> : <Logo width={91} height={28} />}
    </span>
  );
}

export function LogoSwitch() {
  const current = useLogoChoice();
  return (
    <div
      role="group"
      aria-label="Preview logo"
      className="mx-2 inline-flex shrink-0 self-center rounded-lg border border-fd-border bg-fd-secondary p-0.5 align-middle"
    >
      {(["S13D", "S3"] as const).map((id) => (
        <button
          key={id}
          type="button"
          title={id === "S13D" ? "Signal · solid jaw" : "Drift · trailing lines"}
          aria-pressed={current === id}
          onClick={() => selectLogo(id)}
          className="h-6 min-w-10 cursor-pointer rounded-md px-1.5 font-mono text-[11px] font-medium text-fd-muted-foreground hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-fd-ring aria-pressed:bg-fd-background aria-pressed:text-fd-foreground aria-pressed:shadow-sm"
        >
          {id}
        </button>
      ))}
    </div>
  );
}
