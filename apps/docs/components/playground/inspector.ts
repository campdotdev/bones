import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import type { Field } from "@/lib/example-source";

export type Tab = "component" | "setup";

// Reveal the whole JSX range without moving a snippet that is already in view.
function revealCode(file: HTMLElement) {
  const pre = file.querySelector("pre")!;
  const lines = pre.querySelectorAll<HTMLElement>(".line[data-inspected]");
  if (!lines.length) return;
  const top = lines[0].getBoundingClientRect().top;
  const bottom = lines[lines.length - 1].getBoundingClientRect().bottom;
  const frame = pre.getBoundingClientRect();
  if (top < frame.top || bottom > frame.bottom) {
    pre.scrollTop += top - frame.top - Math.max(12, (frame.height - (bottom - top)) / 2);
  }
  if (
    lines[0].getBoundingClientRect().top < 0 ||
    lines[lines.length - 1].getBoundingClientRect().bottom > window.innerHeight
  ) {
    pre.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
}

export function useInspector(
  file: RefObject<HTMLDivElement | null>,
  fields: Field[],
  tab: Tab,
  setTab: (tab: Tab) => void,
  html?: string,
) {
  const [pinned, pin] = useState<Field>();
  const [hover, setHover] = useState<Field>();
  const reveal = useRef<"code" | "preview" | null>(null);
  const active = tab === "component" ? (hover ?? pinned) : undefined;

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
    function over(event: PointerEvent) {
      if (event.pointerType !== "touch") setHover(target(event.target));
    }
    function out(event: PointerEvent) {
      if (event.pointerType !== "touch") setHover(target(event.relatedTarget));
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
    area.addEventListener("pointerover", over);
    area.addEventListener("pointerout", out);
    area.addEventListener("click", select);
    window.addEventListener("keydown", key);
    return () => {
      area.removeEventListener("pointerover", over);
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
      revealCode(file.current!);
      reveal.current = null;
    } else if (reveal.current === "preview") {
      area
        .querySelector(".sample [data-inspected]")
        ?.scrollIntoView({ block: "nearest", inline: "nearest" });
      reveal.current = null;
    }
    return () => {
      for (const el of area.querySelectorAll("[data-inspected]"))
        el.removeAttribute("data-inspected");
    };
  });
  return active;
}
