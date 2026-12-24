import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { fields, type Props } from "./shared";

export function Nested({ state }: Props) {
  const { partial, ready } = fields(state);
  const [pending, setPending] = useState(state === "Loading");
  return (
    <div className="example-card stack">
      <h2>{partial && "Workspace"}</h2>
      <div className="inset-panel stack" data-bones aria-busy={pending}>
        <h3>Independent request</h3>
        <span>{!pending && "12 members"}</span>
        <Button size="sm" variant="outline" onClick={() => setPending(!pending)}>
          {pending ? "Resolve members" : "Load again"}
        </Button>
      </div>
      <div data-check="Parent value">
        Storage <span>{ready && "54 GB"}</span>
      </div>
    </div>
  );
}

export function Mixed({ state }: Props) {
  const { ready, partial } = fields(state);
  return (
    <div className="example-card stack">
      <h2>Order summary</h2>
      <div>
        Subtotal{" "}
        <strong>
          $<span>{partial && "128.50"}</span>
        </strong>
      </div>
      <div>
        Discount <span>{ready && 0}</span>%
      </div>
      <div data-bone="off">
        Coupon code <span />
      </div>
      <div role="status">
        Free shipping <span />
      </div>
      <div className="muted">Tax calculated at checkout.</div>
    </div>
  );
}

export function Wrapping({ state }: Props) {
  const { ready, partial } = fields(state);
  return (
    <div className="example-card stack">
      <h3>Shrinking flex items</h3>
      <div className="flex items-center justify-between gap-3" data-check="Build status">
        <span data-bone-lines="2" data-bone-reserve>
          {partial && "Preview deployment"}
        </span>
        <span
          className="padded inline-flex w-fit justify-center whitespace-nowrap"
          data-bone-width="75%"
        >
          {ready && "Queued"}
        </span>
      </div>
      <h3>Flex row with 5% padding</h3>
      <div className="row flex-wrap">
        {["Pending", "Approved", "Waiting for review"].map((label, i) => (
          <span key={label} className="padded" data-bone-width="7ch" data-check={`Pill ${i + 1}`}>
            {(ready || (partial && i === 0)) && label}
          </span>
        ))}
      </div>
      <h3 data-check="Grid">Auto-fit grid</h3>
      <div className="tiles">
        {["Open", "Closed", "Review", "Backlog"].map((v, i) => (
          <div className="inset-panel" data-check={v} key={v}>
            <span>{partial && v}</span>
            <h2>{ready && 10 + i}</h2>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Languages({ state }: Props) {
  const { ready, partial } = fields(state);
  return (
    <div className="example-card stack">
      <h3>Long words</h3>
      <p lang="de" className="break-words" data-bone-lines="2">
        {partial && "Aktualisierung der Benachrichtigungseinstellungen für alle Arbeitsbereiche"}
      </p>
      <h3 data-check="RTL heading">Right to left</h3>
      <div dir="rtl" lang="ar">
        <h2>{partial && "إعدادات الحساب"}</h2>
        <p>{ready && "سيتم حفظ التغييرات في جميع مساحات العمل."}</p>
      </div>
      <h3 data-check="Truncated heading">Single line</h3>
      <span className="truncate">
        {ready &&
          "A document with a very long name that will not fit inside a narrow container.pdf"}
      </span>
    </div>
  );
}

export function Surfaces({ state }: Props) {
  const { partial, ready } = fields(state);
  return (
    <div className="stack">
      {["Light", "Dark", "Tinted"].map((label, i) => (
        <div key={label} className={`example-card stack surface-${i}`} data-check={label}>
          <h3>{label} surface</h3>
          <span>{partial && "Available balance"}</span>
          <h2>{ready && "$3,124.00"}</h2>
        </div>
      ))}
    </div>
  );
}

export function EmptyFields({ state }: Props) {
  const { partial, ready } = fields(state);
  return (
    <div className="example-card stack">
      <h3>Empty element</h3>
      <span>{partial && "Ada"}</span>
      <h3 data-check="Whitespace label">One space</h3>
      <span>{ready ? "Ada" : " "}</span>
      <h3 data-check="Icon label">Child element</h3>
      <span>
        <b>★</b> {ready && "Favorite"}
      </span>
      <h3 data-check="Separate label">Separate value</h3>
      <div>
        ★ <span>{ready && "Favorite"}</span>
      </div>
    </div>
  );
}

export function Slots({ state }: Props) {
  const { partial, ready } = fields(state);
  return (
    <div className="stack">
      <h3>Original shadcn slots</h3>
      <Card>
        <CardHeader>
          <CardTitle>{partial && "Team plan"}</CardTitle>
          <CardDescription>{ready && "Plan details and account limits"}</CardDescription>
        </CardHeader>
      </Card>
      <h3 data-check="Adapted heading">With sizing attributes</h3>
      <Card>
        <CardHeader>
          <CardTitle data-bone-width="10ch">{partial && "Team plan"}</CardTitle>
          <CardDescription data-bone-lines="2">
            {ready && "Plan details and account limits"}
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

export function PseudoElements({ state }: Props) {
  const { partial, ready } = fields(state);
  return (
    <div className="example-card stack">
      <h3>Shared pseudo-element</h3>
      <span className="currency">{partial && "1,480"}</span>
      <h3 data-check="Inner field">Dedicated inner field</h3>
      <div className="currency">
        <span>{ready && "1,480"}</span>
      </div>
    </div>
  );
}

export function Density({ state }: Props) {
  const { partial, ready } = fields(state);
  return (
    <div className="example-card stack">
      <h3>Compact type</h3>
      <p className="compact" data-bone-lines="2" data-bone-reserve>
        {partial && "This paragraph reserves two lines inside its padding and border."}
      </p>
      <h3 data-check="Large heading">Large type</h3>
      <p className="large" data-bone-lines="3" data-bone-reserve>
        {ready &&
          "This longer paragraph can grow beyond its three reserved lines as the available width changes."}
      </p>
      <div data-check="After text">End of article</div>
    </div>
  );
}
