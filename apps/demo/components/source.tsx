import { useState, useRef, useEffect } from "react";
import { Check, ChevronDown, CodeXml, Copy, Maximize2, WrapText, X } from "lucide-react";
import type { Example, FileName } from "@/lib/catalog";

export type Sources = Record<FileName | "shared" | "css", string>;
type Tab = "component" | "setup" | "file" | "shared" | "css";

function Code({ source, css }: { source: string; css: boolean }) {
  const [html, setHtml] = useState("");
  useEffect(() => {
    let current = true;
    import("@/lib/highlight")
      .then(({ highlight }) => highlight(source, css ? "css" : "tsx"))
      .then((markup) => {
        if (current) setHtml(markup);
      })
      .catch(() => {
        // The plain source remains readable if the syntax highlighter fails to load.
      });
    return () => {
      current = false;
    };
  }, [source, css]);
  return html ? (
    <div className="file" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <div className="file">
      <pre tabIndex={0}>
        <code>{source}</code>
      </pre>
    </div>
  );
}

export function Source({ example, sources }: { example: Example; sources: Sources }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<Tab>("component");
  const [copy, setCopy] = useState("Copy");
  const [wrap, setWrap] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const file = sources[example.file];
  const start = file.indexOf("export function " + example.component + "(");
  const end = file.indexOf("\n}", start);
  const component = start >= 0 && end >= 0 ? file.slice(start, end + 2) : file;
  const setup = component.includes("bone:")
    ? '/* In globals.css, include both imports.\n@import "tailwindcss";\n@import "@camp.dev/bones/tailwind";\n*/'
    : 'import "@camp.dev/bones/css";';
  const snippets = {
    component,
    setup: `${setup}\n\nconst busy = ["Loading", "Partial", "Refreshing"].includes(state);\n\n<div data-bones${example.reserve ? " data-bone-reserve" : ""} aria-busy={busy}>\n  <${example.component} state={state} />\n</div>`,
    file,
    shared: sources.shared,
    css: sources.css,
  };
  const source = snippets[tab];
  const files = { file: example.file + ".tsx", shared: "shared.tsx", css: "examples.css" };
  const selectedFile = tab === "component" || tab === "setup" ? "" : tab;

  useEffect(() => {
    if (expanded) dialog.current?.showModal();
  }, [expanded]);

  useEffect(() => {
    if (copy === "Copy") return;
    const timer = setTimeout(() => setCopy("Copy"), 2000);
    return () => clearTimeout(timer);
  }, [copy]);

  function select(value: Tab) {
    setTab(value);
    setCopy("Copy");
  }

  function panel(full: boolean) {
    return (
      <div className="source" data-wrap={wrap}>
        <div className="between files">
          <div className="row file-tabs" role="group" aria-label="Example code">
            <button aria-pressed={tab === "component"} onClick={() => select("component")}>
              <CodeXml />
              Component
            </button>
            <button aria-pressed={tab === "setup"} onClick={() => select("setup")}>
              Setup
            </button>
            <label data-selected={!!selectedFile}>
              <span>{selectedFile ? files[selectedFile] : "Files"}</span>
              <ChevronDown />
              <select
                aria-label="Source file"
                value={selectedFile}
                onChange={(e) => select(e.target.value as Tab)}
              >
                <option value="" disabled>
                  Files
                </option>
                {Object.entries(files).map(([value, name]) => (
                  <option key={value} value={value}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="row file-actions">
            <button
              className="icon"
              aria-label="Wrap lines"
              aria-pressed={wrap}
              title="Wrap lines"
              onClick={() => setWrap(!wrap)}
            >
              <WrapText />
            </button>
            <button
              className="icon"
              aria-label="Copy code"
              title={copy}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(source);
                  setCopy("Copied");
                } catch {
                  setCopy("Select text to copy");
                }
              }}
            >
              {copy === "Copied" ? <Check /> : <Copy />}
              <span role="status">{copy !== "Copy" && copy}</span>
            </button>
            {full ? (
              <button
                className="icon"
                aria-label="Close source"
                title="Close"
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            ) : (
              <button
                className="icon"
                aria-label="Expand code"
                title="Expand code"
                onClick={() => setExpanded(true)}
              >
                <Maximize2 />
              </button>
            )}
          </div>
        </div>
        <Code key={tab} source={source} css={tab === "css"} />
      </div>
    );
  }

  return (
    <section className="source-panel" aria-label={example.name + " source"}>
      {panel(false)}
      <dialog
        ref={dialog}
        className="source-dialog"
        aria-label={example.name + " source"}
        onClose={() => setExpanded(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        {expanded && panel(true)}
      </dialog>
    </section>
  );
}
