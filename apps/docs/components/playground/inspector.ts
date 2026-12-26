import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import type { Field } from "@/lib/example-source";

export type Tab = "component" | "setup";

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

// Reveal the whole JSX range without moving a snippet that is already in view.
function revealCode(
  pre: HTMLPreElement,
  scrollPage: boolean,
  destination: RefObject<number | undefined>,
) {
  const lines = pre.querySelectorAll<HTMLElement>(".line[data-inspected]");
  if (!lines.length) return;
  const top = lines[0].getBoundingClientRect().top;
  const bottom = lines[lines.length - 1].getBoundingClientRect().bottom;
  const frame = pre.getBoundingClientRect();

  // The editor may extend below the fold or behind the sticky mobile header.
  const header = parseFloat(getComputedStyle(pre).scrollMarginTop);
  const start = Math.max(frame.top, header);
  const end = Math.min(frame.bottom, window.innerHeight);
  if (!scrollPage && end <= start) return;

  // A previous scroll may still be moving through these lines.
  const height = bottom - top;
  const offset = top + pre.scrollTop;
  const restingTop = offset - (destination.current ?? pre.scrollTop);
  if (restingTop >= start && restingTop + height <= end) return;

  // Work out where the lines will land before starting either scroll.
  const max = pre.scrollHeight - pre.clientHeight;
  function center(y: number, space: number) {
    const inset = Math.max(0, (space - height) / 2);
    return Math.min(max, Math.max(0, Math.round(offset - y - inset)));
  }
  let target = center(start, end - start);
  const adjustedTop = offset - target;
  const behavior = scrollBehavior();
  if (scrollPage && (adjustedTop < start || adjustedTop + height > end)) {
    target = center(frame.top, frame.height);
    pre.scrollIntoView({ behavior, block: "nearest", inline: "nearest" });
  }
  destination.current = target;
  pre.scrollTo({ top: target, behavior });
}

export function useInspector(
  file: RefObject<HTMLDivElement | null>,
  fields: Field[],
  tab: Tab,
  setTab: (tab: Tab) => void,
  html?: string,
) {
  const [pinned, pin] = useState<Field>();
  const [hover, setHover] = useState<{ field: Field; preview: boolean }>();
  const reveal = useRef<"code" | "preview" | null>(null);
  const destination = useRef<number | undefined>(undefined);
  const active = tab === "component" ? (hover?.field ?? pinned) : undefined;

  useLayoutEffect(() => {
    const pre = file.current!.querySelector("pre")!;
    function clear() {
      destination.current = undefined;
    }
    pre.addEventListener("scrollend", clear);
    return () => {
      pre.removeEventListener("scrollend", clear);
      clear();
    };
  }, [file, tab, html]);

  useLayoutEffect(() => {
    const panel = file.current!;
    const area = panel.closest<HTMLElement>(".workarea")!;
    if (tab === "component") {
      const lines = panel.querySelectorAll<HTMLElement>(".line");
      for (const field of fields) {
        for (let i = field.start; i <= field.end; i++) {
          const line = lines[i - 1];
          if (!line) continue;
          line.dataset.field = field.name;
          if (i === field.start) {
            line.tabIndex = 0;
            line.setAttribute("role", "button");
            line.setAttribute("aria-label", "Inspect " + field.name);
            line.setAttribute("aria-description", field.hint);
          }
          if (i === field.end) line.dataset.end = "";
        }
      }
    }

    function target(node: EventTarget | null) {
      if (!(node instanceof Element) || !area.contains(node)) return;
      const name = node.closest<HTMLElement>("[data-field]")?.dataset.field;
      return fields.find((field) => field.name === name);
    }
    // Scrolling a different field under a stationary pointer shouldn't change the selection.
    function move(event: PointerEvent) {
      if (event.pointerType === "touch" || !(event.target instanceof Element)) return;
      const field = target(event.target);
      if (!field) return;
      const preview = !panel.contains(event.target);
      setHover((prev) =>
        prev?.field === field && prev.preview === preview ? prev : { field, preview },
      );
    }
    function out(event: PointerEvent) {
      if (event.pointerType !== "touch" && target(event.target) !== target(event.relatedTarget))
        setHover(undefined);
    }
    function select(event: MouseEvent | KeyboardEvent) {
      const field = target(event.target);
      if (!field || !(event.target instanceof Element)) return;
      if (event.target.closest("button, input, summary, a, select, textarea")) return;
      const next = tab === "component" && field === pinned ? undefined : field;
      reveal.current = next ? (panel.contains(event.target) ? "preview" : "code") : null;
      setHover(undefined);
      pin(next);
      setTab("component");
    }
    function key(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) {
        reveal.current = null;
        pin(undefined);
        setHover(undefined);
      } else if (
        (event.key === "Enter" || event.key === " ") &&
        event.target instanceof Element &&
        panel.contains(event.target) &&
        target(event.target)
      ) {
        event.preventDefault();
        select(event);
      }
    }
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerout", out);
    area.addEventListener("click", select);
    window.addEventListener("keydown", key);
    return () => {
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerout", out);
      area.removeEventListener("click", select);
      window.removeEventListener("keydown", key);
    };
  }, [file, fields, tab, setTab, html, pinned]);

  // The preview can replace individual fields as data arrives. Match every
  // rendered instance of a repeated row to its one range in the source.
  useLayoutEffect(() => {
    const area = file.current!.closest<HTMLElement>(".workarea")!;
    for (const el of area.querySelectorAll<HTMLElement>("[data-field]")) {
      const selected = el.dataset.field === active?.name;
      el.toggleAttribute("data-inspected", selected);
      if (el.matches(".line[role=button]")) {
        el.setAttribute("aria-pressed", String(el.dataset.field === pinned?.name));
      }
    }
    if (reveal.current === "code" && html) {
      revealCode(file.current!.querySelector("pre")!, true, destination);
      reveal.current = null;
    } else if (reveal.current === "preview") {
      area
        .querySelector(".sample [data-inspected]")
        ?.scrollIntoView({ behavior: scrollBehavior(), block: "nearest", inline: "nearest" });
      reveal.current = null;
    }
    return () => {
      for (const el of area.querySelectorAll("[data-inspected]"))
        el.removeAttribute("data-inspected");
    };
  });

  // Ignore fields the pointer passes over on its way to another one.
  useLayoutEffect(() => {
    if (!hover?.preview || tab !== "component" || !html) return;
    const pre = file.current!.querySelector("pre")!;
    let restore: number | undefined;
    function cancelRestore() {
      restore = undefined;
    }
    const timer = setTimeout(() => {
      if (pinned && pinned !== hover.field) {
        restore = destination.current ?? pre.scrollTop;
        pre.addEventListener("wheel", cancelRestore, { passive: true });
        pre.addEventListener("keydown", cancelRestore);
      }
      revealCode(pre, false, destination);
    }, 120);
    return () => {
      clearTimeout(timer);
      pre.removeEventListener("wheel", cancelRestore);
      pre.removeEventListener("keydown", cancelRestore);
      if (restore !== undefined && !reveal.current) {
        destination.current = restore;
        pre.scrollTo({ top: restore, behavior: scrollBehavior() });
      }
    };
  }, [file, hover, pinned, tab, html]);
  return active;
}
