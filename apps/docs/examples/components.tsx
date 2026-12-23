import { useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle, CardDescription, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { fields, people, Portrait, Photo, type Props } from "./shared";

export function Typography({ state }: Props) {
  const { partial, ready } = fields(state);
  return (
    <div className="example-card stack">
      <h2 data-field="Heading" data-bone-width="70%" data-bone-radius="2px">
        {partial && "Designing for real data"}
      </h2>
      <time data-field="Date" className="muted">
        {partial && "Apr 18, 2026"}
      </time>
      <p data-field="Paragraph" data-bone-lines="3" data-bone-reserve>
        {ready &&
          "Set aside enough space for the most common length. Leave the paragraph free to grow if a translation needs another line."}
      </p>
      <dl data-check="Metadata">
        <dt>Read time</dt>
        <dd data-field="Read time">{ready && "3 minutes"}</dd>
      </dl>
    </div>
  );
}

export function Avatars({ state }: Props) {
  const { partial, ready } = fields(state);
  return (
    <div className="example-card stack">
      <h2>Project members</h2>
      {people.map((person, i) => (
        <div key={person.id} className="row" data-check={`Member ${i + 1}`}>
          <Portrait
            data-field="Avatar"
            person={ready || (partial && i === 0) ? person : undefined}
          />
          <span data-field="Member name">{partial && person.name}</span>
        </div>
      ))}
    </div>
  );
}

export function Badges({ state }: Props) {
  const { partial, ready } = fields(state);
  return (
    <div className="example-card stack">
      <h2>Issue labels</h2>
      <div className="row flex-wrap">
        {["Design", "In progress", "Accessibility", "High priority", "Frontend"].map((text, i) => (
          <Badge
            data-field="Label"
            key={text}
            data-check={`Label ${i + 1}`}
            variant={i % 2 ? "outline" : "secondary"}
          >
            {(ready || (partial && i < 2)) && text}
          </Badge>
        ))}
      </div>
      <div data-check="Following row">
        Updated <time data-field="Last update">{ready && "today"}</time>
      </div>
    </div>
  );
}

export function Cards({ state }: Props) {
  const { partial, ready } = fields(state);
  return (
    <Card>
      <CardHeader>
        <CardTitle data-field="Title" data-bone="text">
          {partial && "Component library"}
        </CardTitle>
        <CardDescription data-field="Description" data-bone-lines="2" data-bone-reserve>
          {ready && "Your shared components, typography, and color tokens are ready for review."}
        </CardDescription>
      </CardHeader>
      <CardContent data-check="Card footer">
        <Badge data-field="Status" className="align-middle" variant="secondary">
          {ready && "Published"}
        </Badge>
      </CardContent>
    </Card>
  );
}

export function Disclosures({ state }: Props) {
  const { partial, ready } = fields(state);
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="example-card stack">
      <h2>Delivery options</h2>
      <details open>
        <summary>Standard delivery</summary>
        <p data-field="Standard delivery" data-bone-lines="2">
          {partial && "Your package arrives in three to five business days."}
        </p>
      </details>
      <details>
        <summary>Express delivery</summary>
        <p data-field="Express delivery">{ready && "Next business day for orders before noon."}</p>
      </details>
      <Button data-check="Details action" onClick={() => dialog.current?.showModal()}>
        Delivery details
      </Button>
      <dialog ref={dialog} className="example-card">
        <h3>Delivery details</h3>
        <p data-field="Delivery window" className="my-4">
          {ready && "Your delivery window is 9 AM to noon."}
        </p>
        <Button onClick={() => dialog.current?.close()}>Close</Button>
      </dialog>
    </div>
  );
}

export function Media({ state }: Props) {
  const { ready, partial } = fields(state);
  return (
    <div className="example-card stack">
      <Photo data-field="Cover" src={partial ? "mountains" : undefined} alt="Cabin on a lake" />
      <div className="grid grid-cols-2 gap-3" data-check="Thumbnails">
        <Photo data-field="Lake" src={ready ? "lake" : undefined} alt="Boat on the lake" />
        <Photo data-field="Camera" src={ready ? "camera" : undefined} alt="Camera" />
      </div>
    </div>
  );
}

export function Controls({ state }: Props) {
  const { ready, partial } = fields(state);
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
        Rows <span data-field="Row count">{partial && "1,429"}</span>
      </div>
      <div>
        Estimate{" "}
        <span data-field="File size">{ready && (format === "CSV" ? "52 KB" : "86 KB")}</span>
      </div>
      <Button
        disabled={!ready}
        onClick={() => {
          void navigator.clipboard
            .writeText(
              format === "CSV"
                ? "orders,revenue\n1429,24780"
                : JSON.stringify({ orders: 1429, revenue: 24780 }),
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

export function Navigation({ state }: Props) {
  const { ready, partial } = fields(state);
  const [tab, setTab] = useState("Files");
  return (
    <div className="example-card stack">
      <nav className="muted">
        Workspace / <span data-field="Workspace">{partial && "Studio"}</span>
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
        {tab} ·{" "}
        <span data-field="Panel value">
          {ready &&
            (tab === "Files" ? "24 documents" : tab === "Activity" ? "3 changes" : "6 members")}
        </span>
      </div>
    </div>
  );
}
