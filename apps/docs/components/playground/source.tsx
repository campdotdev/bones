import { useState, useEffect } from "react";
import { Check, CodeXml, Copy, Maximize2, WrapText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import type { Example } from "@/lib/catalog";

export type Sources = Record<"file" | "shared" | "css", string>;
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
  const [tab, setTab] = useState<Tab>("component");
  const [copy, setCopy] = useState("Copy");
  const [wrap, setWrap] = useState(true);
  const file = sources.file;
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
  const selectedFile = tab === "component" || tab === "setup" ? null : tab;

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
      <div className="source not-fumadocs-codeblock" data-wrap={wrap}>
        <div className="between files">
          <div className="row file-tabs" role="group" aria-label="Example code">
            <button aria-pressed={tab === "component"} onClick={() => select("component")}>
              <CodeXml />
              Component
            </button>
            <button aria-pressed={tab === "setup"} onClick={() => select("setup")}>
              Setup
            </button>
            <Select<keyof typeof files>
              label="Source file"
              placeholder="Files"
              value={selectedFile}
              options={["file", "shared", "css"]}
              format={(key) => files[key]}
              onValueChange={select}
            />
          </div>
          <div className="row file-actions">
            <Button
              variant="ghost"
              size="icon-sm"
              className="icon"
              aria-label="Wrap lines"
              aria-pressed={wrap}
              title="Wrap lines"
              onClick={() => setWrap(!wrap)}
            >
              <WrapText />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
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
            </Button>
            {full ? (
              <DialogClose
                aria-label="Close source"
                title="Close"
                render={<Button className="icon" variant="ghost" size="icon-sm" />}
              >
                <X />
              </DialogClose>
            ) : (
              <DialogTrigger
                aria-label="Expand code"
                title="Expand code"
                render={<Button className="icon" variant="ghost" size="icon-sm" />}
              >
                <Maximize2 />
              </DialogTrigger>
            )}
          </div>
        </div>
        <Code key={tab} source={source} css={tab === "css"} />
      </div>
    );
  }

  return (
    <section className="source-panel" aria-label={example.name + " source"}>
      <Dialog>
        {panel(false)}
        <DialogContent className="playground source-dialog w-[min(1100px,94vw)]">
          <DialogTitle className="sr-only">{example.name} source</DialogTitle>
          {panel(true)}
        </DialogContent>
      </Dialog>
    </section>
  );
}
