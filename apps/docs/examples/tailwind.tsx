import { FileIcon, FolderIcon, ImageIcon } from "hairline-icons";

export function FlexSizing({
  inbox,
  reports,
}: {
  inbox?: { label: string; count: number };
  reports?: { label: string; queue: string };
}) {
  return (
    <div className="example-card stack">
      {(["flex-1", "flex-auto"] as const).map((utility) => (
        <section key={utility} className="space-y-2">
          <h3>
            <code>{utility}</code>
          </h3>
          <div className="flex gap-2">
            {[inbox, reports].map((folder, i) => (
              <p
                data-field="Flex item"
                key={i}
                className={utility + " min-w-0 truncate rounded-lg bg-muted px-3 py-2 font-medium"}
                data-check={utility + " · " + i}
              >
                {folder?.label}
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
            {inbox?.count}
          </p>
          <p
            data-field="Queue"
            className="flex-auto truncate rounded-lg bg-muted px-3 py-2"
            data-bone-width="24ch"
            data-check="Queue"
          >
            {reports?.queue}
          </p>
        </div>
        <p className="muted text-xs">
          The count keeps its <code>min-w-8</code> even when the label needs more room.
        </p>
      </section>
    </div>
  );
}

export function WidthLimits({
  team,
  collection,
}: {
  team?: { name: string };
  collection?: { title: string; note: string };
}) {
  return (
    <div className="example-card stack">
      <section className="space-y-2">
        <h3>Full width</h3>
        <p
          data-field="Full width"
          className="w-full truncate rounded-lg bg-muted px-3 py-2"
          data-check="Full width"
        >
          {team?.name}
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
          {collection?.title}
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
          {collection?.note}
        </p>
      </section>
    </div>
  );
}

export function Truncation({
  files,
  metadata,
}: {
  files?: { id: string; name: string }[];
  metadata?: Record<string, { detail: string; size: string }>;
}) {
  const icons = [FolderIcon, FileIcon, ImageIcon];
  const rows = files ?? [undefined, undefined, undefined];
  return (
    <div className="example-card stack">
      <h3>Recent files</h3>
      {rows.map((file, i) => {
        const Icon = icons[i] ?? FileIcon;
        const meta = file && metadata?.[file.id];
        return (
          <div
            className="flex items-center gap-3"
            key={file?.id ?? i}
            data-check={"File " + (i + 1)}
          >
            <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted">
              <Icon size={16} />
            </div>
            <div className="min-w-0 flex-1">
              <p data-field="Filename" className="truncate font-medium">
                {file?.name}
              </p>
              <p data-field="Description" className="muted truncate text-xs" data-bone-width="70%">
                {meta?.detail}
              </p>
            </div>
            <span data-field="File size" className="muted w-12 shrink-0 text-end text-xs">
              {meta?.size}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function ResponsiveGrid({
  traffic,
  engagement,
}: {
  traffic?: Record<string, string>;
  engagement?: Record<string, string>;
}) {
  const metrics = { ...traffic, ...engagement };
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-3 @min-[360px]:grid-cols-2 @min-[640px]:grid-cols-3">
        {["Views", "Visitors", "Saves", "Shares", "Clicks", "Signups"].map((label) => (
          <div key={label} className="rounded-xl border bg-card p-4" data-check={label}>
            <div className="muted text-xs font-medium">{label}</div>
            <p
              data-field="Value"
              className="mt-2 w-full truncate text-xl font-semibold tabular-nums"
              data-bone-width="70%"
            >
              {metrics[label]}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
