"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Settings2, X } from "lucide-react";
import { DEMO_DELAYS, type DelayKey } from "@/lib/demo-delays";
import { observeLayout, type LayoutReport } from "./compare-layout";
import styles from "./styles.module.css";

function getCookie(name: string): string | undefined {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

function setCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; SameSite=Lax`;
}

function removeCookie(name: string) {
  document.cookie = `${name}=; path=/; max-age=0`;
}

const ANIMATION_OPTIONS = ["shimmer", "pulse", "none"] as const;

export function BonesDevTool() {
  const pathname = usePathname();
  return pathname.startsWith("/compare") ? null : <DevTool key={pathname} />;
}

function DevTool() {
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);
  const refreshTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState(false);
  const [animate, setAnimate] = useState<string>("shimmer");
  const [delays, setDelays] = useState<Record<DelayKey, number>>(
    () =>
      Object.fromEntries(Object.entries(DEMO_DELAYS).map(([k, v]) => [k, v.default])) as Record<
        DelayKey,
        number
      >,
  );
  const [comparing, setComparing] = useState(false);
  const [compareOpacity, setCompareOpacity] = useState(0.5);
  const [report, setReport] = useState<LayoutReport | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // Sync state from cookies on mount
  useEffect(() => {
    setAnimate(getCookie("bones-animate") ?? "shimmer");
    const raw = getCookie("bones-delays");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setDelays((prev) => ({ ...prev, ...parsed }));
      } catch {
        // ignore malformed cookie
      }
    }
  }, []);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  useEffect(() => {
    if (!comparing) return;
    const iframe = document.createElement("iframe");
    const url = new URL(window.location.href);
    url.pathname = "/compare" + (url.pathname === "/" ? "" : url.pathname);
    url.searchParams.set("bones-compare", "1");
    url.hash = "";
    iframe.className = styles.overlay;
    iframe.inert = true;
    iframe.title = "Skeleton comparison";
    iframe.src = url.href;
    iframeRef.current = iframe;

    let disconnect: (() => void) | undefined;
    iframe.onload = () => {
      disconnect?.();
      const skeleton = iframe.contentDocument?.querySelector("main");
      const current = document.querySelector("main");
      if (skeleton && current) {
        disconnect = observeLayout(skeleton, current, setReport);
      } else {
        setReport({ matched: 0, changes: [] });
      }
    };
    iframe.onerror = () => setComparing(false);

    // Offset the frame so both pages line up even when one is shorter.
    function syncScroll() {
      iframe.style.top = `-${window.scrollY}px`;
      iframe.style.height = `calc(100vh + ${window.scrollY}px)`;
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setComparing(false);
    }
    syncScroll();
    document.body.appendChild(iframe);
    window.addEventListener("scroll", syncScroll);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("keydown", onKeyDown);
      disconnect?.();
      iframe.onload = iframe.onerror = null;
      iframe.remove();
      iframeRef.current = null;
    };
  }, [comparing]);

  useEffect(() => {
    if (iframeRef.current) iframeRef.current.style.opacity = String(compareOpacity);
  }, [comparing, compareOpacity]);

  function changeAnimate(value: string) {
    setAnimate(value);
    setCookie("bones-animate", value);
    router.refresh();
  }

  function changeDelay(key: DelayKey, value: number) {
    const next = { ...delays, [key]: value };
    setDelays(next);
    setCookie("bones-delays", JSON.stringify(next));
    clearTimeout(refreshTimeoutRef.current);
    refreshTimeoutRef.current = setTimeout(() => router.refresh(), 300);
  }

  function resetDelays() {
    const defaults = Object.fromEntries(
      Object.entries(DEMO_DELAYS).map(([k, v]) => [k, v.default]),
    ) as Record<DelayKey, number>;
    setDelays(defaults);
    removeCookie("bones-delays");
    router.refresh();
  }

  if (!open) {
    return (
      <button
        type="button"
        className={styles.fab}
        onClick={() => setOpen(true)}
        aria-label="Open Bones DevTool"
      >
        <Settings2 size={20} />
      </button>
    );
  }

  return (
    <div ref={panelRef} className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.title}>
          <span className={styles.titleText}>Bones DevTool</span>
        </div>
        <button
          type="button"
          className={styles.closeButton}
          onClick={() => setOpen(false)}
          aria-label="Close DevTool"
        >
          <X size={14} />
        </button>
      </div>

      {/* Animation Style */}
      <div className={styles.section}>
        <div className={styles.sectionLabel}>Animation</div>
        <div className={styles.segmented}>
          {ANIMATION_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              className={styles.segmentButton}
              data-active={animate === opt}
              onClick={() => changeAnimate(opt)}
            >
              {opt.charAt(0).toUpperCase() + opt.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.divider} />

      {/* Delays */}
      <div className={styles.delaysScroll}>
        <div className={styles.delaysHeader}>
          <div className={styles.sectionLabel} style={{ marginBottom: 0 }}>
            Delays
          </div>
          <button type="button" className={styles.resetButton} onClick={resetDelays}>
            Reset All
          </button>
        </div>
        {(Object.entries(DEMO_DELAYS) as [DelayKey, (typeof DEMO_DELAYS)[DelayKey]][]).map(
          ([key, config]) => (
            <div key={key} className={styles.delayRow}>
              <div className={styles.delayMeta}>
                <span className={styles.delayName}>{config.label}</span>
                <span className={styles.delayValue} data-zero={delays[key] === 0}>
                  {(delays[key] / 1000).toFixed(1)}s
                </span>
              </div>
              <input
                type="range"
                className={styles.slider}
                min={0}
                max={3000}
                step={100}
                value={delays[key]}
                onChange={(e) => changeDelay(key, Number(e.target.value))}
              />
            </div>
          ),
        )}
      </div>

      <div className={styles.divider} />

      {/* Compare Bones */}
      {comparing ? (
        <div className={styles.compareSection}>
          <div className={styles.compareHeader}>
            <span className={styles.compareLabel}>Comparing</span>
            <span className={styles.compareBadge}>esc to close</span>
          </div>
          <div className={styles.compareSlider}>
            <span className={styles.compareEndLabel}>Loaded</span>
            <input
              type="range"
              className={styles.slider}
              min={0}
              max={1}
              aria-label="Skeleton opacity"
              step={0.01}
              value={compareOpacity}
              onChange={(e) => setCompareOpacity(Number(e.target.value))}
            />
            <span className={styles.compareEndLabel}>Bones</span>
          </div>
          <LayoutChanges report={report} />
          <button type="button" className={styles.stopButton} onClick={() => setComparing(false)}>
            Stop Comparing
          </button>
        </div>
      ) : (
        <button
          type="button"
          className={styles.compareButton}
          onClick={() => {
            setReport(null);
            setComparing(true);
          }}
        >
          Compare Bones
        </button>
      )}

      <div className={styles.footer}>Changes trigger a soft refresh</div>
    </div>
  );
}

function LayoutChanges({ report }: { report: LayoutReport | null }) {
  if (!report) return <p>Measuring…</p>;
  if (!report.matched) return <p>No matching sections.</p>;
  return (
    <div className={styles.changes}>
      <p>
        {report.changes.length} of {report.matched} differ from the skeleton
      </p>
      {report.changes.map(({ label, dx, dy, dh }) => (
        <div key={label}>
          <span>{label}</span>
          <span>
            {[
              dx && `${Math.abs(dx)}px ${dx > 0 ? "right" : "left"}`,
              dy && `${Math.abs(dy)}px ${dy > 0 ? "down" : "up"}`,
              dh && `${Math.abs(dh)}px ${dh > 0 ? "taller" : "shorter"}`,
            ]
              .filter(Boolean)
              .join(", ")}
          </span>
        </div>
      ))}
    </div>
  );
}
