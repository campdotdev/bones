import { useState, useRef, useEffect } from "react";
import { Copy, X } from "lucide-react";
import type { Example, FileName } from "@/lib/catalog";
export type Sources = Record<FileName | "shared" | "css", string>;

export function Source({
  example,
  sources,
  close,
}: {
  example: Example;
  sources: Sources;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<keyof Sources | "function">("function");
  const [copy, setCopy] = useState("Copy");
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const component = example.component;
  const file = sources[example.file];
  const start = file.indexOf("export function " + component + "(");
  const end = file.indexOf("\n}", start);
  const source =
    tab === "function"
      ? start >= 0 && end >= 0
        ? file.slice(start, end + 2)
        : file
      : sources[tab];
  const wrapper = `import "@camp.dev/bones/css";\n\nconst busy = ["Loading", "Partial", "Refreshing"].includes(state);\n\n<div data-bones${example.reserve ? " data-bone-reserve" : ""} aria-busy={busy}>\n  <${component} state={state} />\n</div>`;
  return (
    <dialog
      className="source"
      ref={ref}
      onCancel={close}
      aria-label="Example source"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="source-inner">
        <div className="between">
          <h2>{example.name} source</h2>
          <button className="icon" aria-label="Close source" onClick={close}>
            <X />
          </button>
        </div>
        <p>{example.note}</p>
        <pre>
          <code>{wrapper}</code>
        </pre>
        <div className="between files">
          <select
            aria-label="Source file"
            value={tab}
            onChange={(e) => {
              setTab(e.target.value as typeof tab);
              setCopy("Copy");
            }}
          >
            <option value="function">{component} component</option>
            <option value={example.file}>{example.file}.tsx</option>
            <option value="shared">shared.tsx</option>
            <option value="css">examples.css</option>
          </select>
          <button
            className="action"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(source);
                setCopy("Copied");
              } catch {
                setCopy("Select text to copy");
              }
            }}
          >
            <Copy />
            {copy}
          </button>
        </div>
        <pre key={tab} className="file">
          <code>{source}</code>
        </pre>
      </div>
    </dialog>
  );
}
