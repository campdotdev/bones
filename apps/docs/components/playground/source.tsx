import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Example } from "@/lib/catalog";

type Tab = "component" | "setup";

function Code({ source, tab }: { source: string; tab: Tab }) {
  const file = useRef<HTMLDivElement>(null);
  const positions = useRef<Partial<Record<Tab, ScrollToOptions>>>({});
  const [highlighted, setHighlighted] = useState<Partial<Record<Tab, string>>>({});
  const html = highlighted[tab];

  useEffect(() => {
    if (html) return;
    let current = true;
    import("@/lib/highlight")
      .then(({ highlight }) => highlight(source))
      .then((markup) => {
        if (current) setHighlighted((prev) => ({ ...prev, [tab]: markup }));
      })
      .catch(() => {
        // The plain source remains readable if the syntax highlighter fails to load.
      });
    return () => {
      current = false;
    };
  }, [source, tab, html]);

  // Highlighting replaces the plain pre, so restore its position before either version paints.
  useLayoutEffect(() => {
    const pre = file.current!.querySelector("pre")!;
    const position = positions.current[tab];
    if (position) pre.scrollTo(position);
    function remember() {
      positions.current[tab] = { top: pre.scrollTop, left: pre.scrollLeft };
    }
    pre.addEventListener("scroll", remember);
    return () => pre.removeEventListener("scroll", remember);
  }, [tab, html]);

  return html ? (
    <div key={tab} ref={file} className="file" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <div key={tab} ref={file} className="file">
      <pre tabIndex={0}>
        <code>{source}</code>
      </pre>
    </div>
  );
}

export function Source({ example, component }: { example: Example; component: string }) {
  const [tab, setTab] = useState<Tab>("component");
  const setup = component.includes("bone:")
    ? '/* In globals.css, include both imports.\n@import "tailwindcss";\n@import "@camp.dev/bones/tailwind";\n*/'
    : 'import "@camp.dev/bones/css";';
  const snippets = {
    component,
    setup: `${setup}\n\nconst busy = ["Loading", "Partial", "Refreshing"].includes(state);\n\n<div data-bones${example.reserve ? " data-bone-reserve" : ""} aria-busy={busy}>\n  <${example.component} state={state} />\n</div>`,
  };

  return (
    <section className="source-panel" aria-label={example.name + " source"}>
      <div className="source not-fumadocs-codeblock">
        <div className="row file-tabs" role="group" aria-label="Example code">
          <button aria-pressed={tab === "component"} onClick={() => setTab("component")}>
            Component
          </button>
          <button aria-pressed={tab === "setup"} onClick={() => setTab("setup")}>
            Setup
          </button>
        </div>
        <Code source={snippets[tab]} tab={tab} />
      </div>
    </section>
  );
}
