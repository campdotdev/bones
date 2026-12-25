import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Example } from "@/lib/catalog";

import type { ExampleSource, Field } from "@/lib/example-source";
import { useInspector, type Tab } from "./inspector";

function Code({
  source,
  fields,
  hasQueries,
  tab,
  setTab,
}: {
  source: string;
  fields: Field[];
  hasQueries: boolean;
  tab: Tab;
  setTab: (tab: Tab) => void;
}) {
  const file = useRef<HTMLDivElement>(null);
  const positions = useRef<Partial<Record<Tab, ScrollToOptions>>>({});
  const [highlighted, setHighlighted] = useState<Partial<Record<Tab, string>>>({});
  const html = highlighted[tab];
  // Keep Shiki's DOM, including keyboard focus and line markers, across hover updates.
  const markup = useMemo(() => ({ __html: html ?? "" }), [html]);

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

  const active = useInspector(file, fields, tab, setTab, html);
  return (
    <>
      {html ? (
        <div key={tab} ref={file} className="file" dangerouslySetInnerHTML={markup} />
      ) : (
        <div key={tab} ref={file} className="file">
          <pre tabIndex={0}>
            <code>{source}</code>
          </pre>
        </div>
      )}
      <div className="inspection-hint">
        {tab === "setup" && hasQueries ? (
          <span>
            The timeline simulates these requests.{" "}
            <Link
              className="underline underline-offset-4 hover:text-fd-primary"
              href="/examples#use-tanstack-query"
            >
              Set up TanStack Query
            </Link>
          </span>
        ) : tab === "setup" ? (
          "The loading region stays busy while any request is in progress."
        ) : active ? (
          <span>
            <strong>{active.name}</strong> {active.hint}
          </span>
        ) : (
          "Select a field in the preview or its code to see how it loads."
        )}
      </div>
    </>
  );
}

export function Source({
  example,
  source: { component, fields, querySetup },
}: {
  example: Example;
  source: ExampleSource;
}) {
  const [tab, setTab] = useState<Tab>("component");
  const setup = component.includes("bone:")
    ? '/* In globals.css, include both imports.\n@import "tailwindcss";\n@import "@camp.dev/bones/tailwind";\n*/'
    : 'import "@camp.dev/bones/css";';
  const snippets = {
    component,
    setup:
      querySetup ??
      `${setup}\n\nconst busy = ["Loading", "Partial", "Refreshing"].includes(state);\n\n<div data-bones${example.reserve ? " data-bone-reserve" : ""} aria-busy={busy}>\n  <${example.component} state={state}${example.steps ? " step={step}" : ""} />\n</div>`,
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
        <Code
          source={snippets[tab]}
          fields={fields}
          hasQueries={!!querySetup}
          tab={tab}
          setTab={setTab}
        />
      </div>
    </section>
  );
}
