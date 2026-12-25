import { useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle, CardDescription, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Portrait, Photo } from "./shared";

export function Typography({
  story,
  summary,
}: {
  story?: { title: string; date: string };
  summary?: { text: string; readTime: string };
}) {
  return (
    <div className="example-card stack">
      <h2 data-field="Heading" data-bone-width="70%" data-bone-radius="2px">
        {story?.title}
      </h2>
      <time data-field="Date" className="muted">
        {story?.date}
      </time>
      <p data-field="Paragraph" data-bone-lines="3" data-bone-reserve>
        {summary?.text}
      </p>
      <dl data-check="Metadata">
        <dt>Read time</dt>
        <dd data-field="Read time">{summary?.readTime}</dd>
      </dl>
    </div>
  );
}

export function Avatars({
  contributors,
}: {
  contributors?: { id: string; name: string; avatar?: string }[];
}) {
  const rows = contributors ?? Array.from<undefined>({ length: 4 });
  return (
    <div className="example-card stack">
      <h2>Project members</h2>
      {rows.map((person, i) => (
        <div key={person?.id ?? i} className="row" data-check={`Member ${i + 1}`}>
          <Portrait
            data-field="Avatar"
            person={person?.avatar ? { id: person.avatar, name: person.name } : undefined}
          />
          <span data-field="Member name">{person?.name}</span>
        </div>
      ))}
    </div>
  );
}

export function Badges({
  issue,
}: {
  issue?: { labels: (string | undefined)[]; updated?: string };
}) {
  const labels = issue?.labels ?? Array.from<undefined>({ length: 5 });
  return (
    <div className="example-card stack">
      <h2>Issue labels</h2>
      <div className="row flex-wrap">
        {labels.map((text, i) => (
          <Badge
            data-field="Label"
            key={text ?? i}
            data-check={`Label ${i + 1}`}
            variant={i % 2 ? "outline" : "secondary"}
          >
            {text}
          </Badge>
        ))}
      </div>
      <div data-check="Following row">
        Updated <time data-field="Last update">{issue?.updated}</time>
      </div>
    </div>
  );
}

export function Cards({
  library,
  release,
}: {
  library?: { title: string };
  release?: { description: string; status: string };
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle data-field="Title" data-bone="text">
          {library?.title}
        </CardTitle>
        <CardDescription data-field="Description" data-bone-lines="2" data-bone-reserve>
          {release?.description}
        </CardDescription>
      </CardHeader>
      <CardContent data-check="Card footer">
        <Badge data-field="Status" className="align-middle" variant="secondary">
          {release?.status}
        </Badge>
      </CardContent>
    </Card>
  );
}

export function Disclosures({
  delivery,
  express,
}: {
  delivery?: { standard: string };
  express?: { description: string; window: string };
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="example-card stack">
      <h2>Delivery options</h2>
      <details open>
        <summary>Standard delivery</summary>
        <p data-field="Standard delivery" data-bone-lines="2">
          {delivery?.standard}
        </p>
      </details>
      <details>
        <summary>Express delivery</summary>
        <p data-field="Express delivery">{express?.description}</p>
      </details>
      <Button data-check="Details action" onClick={() => dialog.current?.showModal()}>
        Delivery details
      </Button>
      <dialog ref={dialog} className="example-card">
        <h3>Delivery details</h3>
        <p data-field="Delivery window" className="my-4">
          {express?.window}
        </p>
        <Button onClick={() => dialog.current?.close()}>Close</Button>
      </dialog>
    </div>
  );
}

export function Media({
  gallery,
}: {
  gallery?: { cover: string; lake?: string; camera?: string };
}) {
  return (
    <div className="example-card stack">
      <Photo data-field="Cover" src={gallery?.cover} alt="Cabin on a lake" />
      <div className="grid grid-cols-2 gap-3" data-check="Thumbnails">
        <Photo data-field="Lake" src={gallery?.lake} alt="Boat on the lake" />
        <Photo data-field="Camera" src={gallery?.camera} alt="Camera" />
      </div>
    </div>
  );
}

export function Controls({
  report,
  estimates,
}: {
  report?: { orders: number; revenue: number };
  estimates?: Record<string, string>;
}) {
  const [format, setFormat] = useState("CSV");
  const [copied, setCopied] = useState(false);
  return (
    <div className="example-card stack">
      <h2>Export report</h2>
      <label className="stack">
        Filename
        <Input defaultValue="Revenue" />
      </label>
      <label className="between">
        Format
        <select
          value={format}
          onChange={(e) => {
            setFormat(e.target.value);
            setCopied(false);
          }}
        >
          <option>CSV</option>
          <option>JSON</option>
        </select>
      </label>
      <div>
        Rows <span data-field="Row count">{report?.orders.toLocaleString("en-US")}</span>
      </div>
      <div>
        Estimate <span data-field="File size">{estimates?.[format]}</span>
      </div>
      <Button
        disabled={!report || !estimates}
        onClick={() => {
          if (!report) return;
          void navigator.clipboard
            .writeText(
              format === "CSV"
                ? `orders,revenue\n${report.orders},${report.revenue}`
                : JSON.stringify(report),
            )
            .then(() => setCopied(true))
            .catch(() => setCopied(false));
        }}
      >
        {copied ? "Copied" : "Copy totals"}
      </Button>
    </div>
  );
}

export function Navigation({
  workspace,
  counts,
}: {
  workspace?: { name: string };
  counts?: Record<string, string>;
}) {
  const [tab, setTab] = useState("Files");
  return (
    <div className="example-card stack">
      <nav className="muted">
        Workspace / <span data-field="Workspace">{workspace?.name}</span>
      </nav>
      <div className="row flex-wrap">
        {["Files", "Activity", "Team"].map((label) => (
          <Button
            key={label}
            size="sm"
            aria-pressed={tab === label}
            variant="outline"
            onClick={() => setTab(label)}
          >
            {label}
          </Button>
        ))}
      </div>
      <div data-check="Selected panel">
        {tab} · <span data-field="Panel value">{counts?.[tab]}</span>
      </div>
    </div>
  );
}
