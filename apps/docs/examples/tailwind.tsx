import { FileIcon, FolderIcon, ImageIcon } from "hairline-icons";
import { fields, type Props } from "./shared";

export function FlexSizing({ state }: Props) {
  const { partial, ready } = fields(state);
  return (
    <div className="example-card stack">
      {(["flex-1", "flex-auto"] as const).map((utility) => (
        <section key={utility} className="space-y-2">
          <h3>
            <code>{utility}</code>
          </h3>
          <div className="flex gap-2">
            {["Inbox", "Scheduled reports"].map((label, i) => (
              <p
                data-field="Flex item"
                key={label}
                className={utility + " min-w-0 truncate rounded-lg bg-muted px-3 py-2 font-medium"}
                data-check={utility + " · " + label}
              >
                {(i === 0 ? partial : ready) && label}
              </p>
            ))}
          </div>
        </section>
      ))}
      <section className="space-y-2">
        <h3>Mixed row</h3>
        <div className="flex gap-2">
          <p
            data-field="Count"
            className="flex-1 min-w-8 truncate rounded-lg bg-muted px-2 py-2"
            data-check="Count"
          >
            {partial && "12"}
          </p>
          <p
            data-field="Queue"
            className="flex-auto truncate rounded-lg bg-muted px-3 py-2"
            data-bone-width="24ch"
            data-check="Queue"
          >
            {ready && "Waiting for approval"}
          </p>
        </div>
        <p className="muted text-xs">
          The count keeps its <code>min-w-8</code> even when the label needs more room.
        </p>
      </section>
    </div>
  );
}

export function WidthLimits({ state }: Props) {
  const { partial, ready } = fields(state);
  return (
    <div className="example-card stack">
      <section className="space-y-2">
        <h3>Full width</h3>
        <p
          data-field="Full width"
          className="w-full truncate rounded-lg bg-muted px-3 py-2"
          data-check="Full width"
        >
          {partial && "Design systems"}
        </p>
      </section>
      <section className="space-y-2">
        <h3>Maximum width</h3>
        <p
          data-field="Maximum width"
          className="w-full max-w-56 truncate rounded-lg bg-muted px-3 py-2"
          data-bone-width="75%"
          data-check="Capped width"
        >
          {ready && "Component library"}
        </p>
      </section>
      <section className="space-y-2">
        <h3>Minimum height</h3>
        <p
          data-field="Minimum height"
          className="min-h-20 rounded-lg border px-3 py-2 text-sm"
          data-bone-lines="2"
          data-bone-reserve
          data-check="Minimum height"
        >
          {ready && "Last reviewed on Friday."}
        </p>
      </section>
    </div>
  );
}

export function Truncation({ state }: Props) {
  const { partial, ready } = fields(state);
  const files = [
    [FolderIcon, "Research and customer interviews", "Shared folder", "8 files"],
    [FileIcon, "Quarterly planning notes and priorities.pdf", "Updated today", "2 MB"],
    [ImageIcon, "Brand guidelines for partner sites.png", "Updated yesterday", "4 MB"],
  ] as const;
  return (
    <div className="example-card stack">
      <h3>Recent files</h3>
      {files.map(([Icon, name, detail, size], i) => (
        <div className="flex items-center gap-3" key={name} data-check={"File " + (i + 1)}>
          <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted">
            <Icon size={16} />
          </div>
          <div className="min-w-0 flex-1">
            <p data-field="Filename" className="truncate font-medium">
              {partial && name}
            </p>
            <p data-field="Description" className="muted truncate text-xs" data-bone-width="70%">
              {ready && detail}
            </p>
          </div>
          <span data-field="File size" className="muted w-12 shrink-0 text-end text-xs">
            {ready && size}
          </span>
        </div>
      ))}
    </div>
  );
}

export function ResponsiveGrid({ state }: Props) {
  const { partial, ready } = fields(state);
  const metrics = [
    ["Views", "24,890"],
    ["Visitors", "8,104"],
    ["Saves", "1,024"],
    ["Shares", "630"],
    ["Clicks", "3,820"],
    ["Signups", "256"],
  ];
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-3 @min-[360px]:grid-cols-2 @min-[640px]:grid-cols-3">
        {metrics.map(([label, value], i) => (
          <div key={label} className="rounded-xl border bg-card p-4" data-check={label}>
            <div className="muted text-xs font-medium">{label}</div>
            <p
              data-field="Value"
              className="mt-2 w-full truncate text-xl font-semibold tabular-nums"
              data-bone-width="70%"
            >
              {(ready || (partial && i < 2)) && value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
