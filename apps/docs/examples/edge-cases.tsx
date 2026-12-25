import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export function Nested({
  organization,
  usage,
  count,
  pending,
  onReload,
  actionLabel = "Load again",
}: {
  organization?: { name: string };
  usage?: { storage: string };
  count?: number;
  pending: boolean;
  onReload?: () => void;
  actionLabel?: string;
}) {
  return (
    <div className="example-card stack">
      <h2 data-field="Workspace">{organization?.name}</h2>
      <div className="inset-panel stack" data-bones aria-busy={pending}>
        <h3>Independent request</h3>
        <span data-field="Members">{count !== undefined && count + " members"}</span>
        <Button size="sm" variant="outline" disabled={!onReload} onClick={onReload}>
          {actionLabel}
        </Button>
      </div>
      <div data-check="Parent value">
        Storage <span data-field="Storage">{usage?.storage}</span>
      </div>
    </div>
  );
}

export function Mixed({
  cart,
  promotion,
}: {
  cart?: { subtotal: string };
  promotion?: { discount: number };
}) {
  return (
    <div className="example-card stack">
      <h2>Order summary</h2>
      <div>
        Subtotal{" "}
        <strong>
          $<span data-field="Subtotal">{cart?.subtotal}</span>
        </strong>
      </div>
      <div>
        Discount <span data-field="Discount">{promotion?.discount}</span>%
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

export function Wrapping({
  build,
  review,
}: {
  build?: { name: string; columns: string[] };
  review?: { status: string; labels: string[]; counts: number[] };
}) {
  return (
    <div className="example-card stack">
      <h3>Shrinking flex items</h3>
      <div className="flex items-center justify-between gap-3" data-check="Build status">
        <span data-field="Build" data-bone-lines="2" data-bone-reserve>
          {build?.name}
        </span>
        <span
          data-field="Status"
          className="padded inline-flex w-fit justify-center whitespace-nowrap"
          data-bone-width="75%"
        >
          {review?.status}
        </span>
      </div>
      <h3>Flex row with 5% padding</h3>
      <div className="row flex-wrap">
        {(review?.labels ?? [undefined, undefined, undefined]).map((label, i) => (
          <span
            data-field="Label"
            key={label ?? i}
            className="padded"
            data-bone-width="7ch"
            data-check={`Pill ${i + 1}`}
          >
            {label}
          </span>
        ))}
      </div>
      <h3 data-check="Grid">Auto-fit grid</h3>
      <div className="tiles">
        {(build?.columns ?? Array.from<undefined>({ length: 4 })).map((column, i) => (
          <div className="inset-panel" data-check={"Column " + i} key={column ?? i}>
            <span data-field="Column">{column}</span>
            <h2 data-field="Count">{review?.counts[i]}</h2>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Languages({
  translations,
  document,
}: {
  translations?: { german: string; arabic: string };
  document?: { message: string; filename: string };
}) {
  return (
    <div className="example-card stack">
      <h3>Long words</h3>
      <p data-field="German" lang="de" className="break-words" data-bone-lines="2">
        {translations?.german}
      </p>
      <h3 data-check="RTL heading">Right to left</h3>
      <div dir="rtl" lang="ar">
        <h2 data-field="Arabic heading">{translations?.arabic}</h2>
        <p data-field="Arabic message">{document?.message}</p>
      </div>
      <h3 data-check="Truncated heading">Single line</h3>
      <span data-field="Filename" className="truncate">
        {document?.filename}
      </span>
    </div>
  );
}

export function Surfaces({
  wallet,
  balance,
}: {
  wallet?: { label: string };
  balance?: { amount: string };
}) {
  return (
    <div className="stack">
      {["Light", "Dark", "Tinted"].map((label, i) => (
        <div key={label} className={`example-card stack surface-${i}`} data-check={label}>
          <h3>{label} surface</h3>
          <span data-field="Label">{wallet?.label}</span>
          <h2 data-field="Balance">{balance?.amount}</h2>
        </div>
      ))}
    </div>
  );
}

export function EmptyFields({
  author,
  favorite,
}: {
  author?: { name: string };
  favorite?: { name: string; label: string };
}) {
  return (
    <div className="example-card stack">
      <h3>Empty element</h3>
      <span data-field="Empty value">{author?.name}</span>
      <h3 data-check="Whitespace label">One space</h3>
      <span data-field="Whitespace">{favorite?.name ?? " "}</span>
      <h3 data-check="Icon label">Child element</h3>
      <span data-field="Icon and text">
        <b>★</b> {favorite?.label}
      </span>
      <h3 data-check="Separate label">Separate value</h3>
      <div>
        ★ <span data-field="Separate value">{favorite?.label}</span>
      </div>
    </div>
  );
}

export function Slots({
  plan,
  benefits,
}: {
  plan?: { title: string };
  benefits?: { description: string };
}) {
  return (
    <div className="stack">
      <h3>Original shadcn slots</h3>
      <Card>
        <CardHeader>
          <CardTitle data-field="Original title">{plan?.title}</CardTitle>
          <CardDescription data-field="Original description">
            {benefits?.description}
          </CardDescription>
        </CardHeader>
      </Card>
      <h3 data-check="Adapted heading">With sizing attributes</h3>
      <Card>
        <CardHeader>
          <CardTitle data-field="Sized title" data-bone-width="10ch">
            {plan?.title}
          </CardTitle>
          <CardDescription data-field="Sized description" data-bone-lines="2">
            {benefits?.description}
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

export function PseudoElements({
  price,
  total,
}: {
  price?: { amount: string };
  total?: { amount: string };
}) {
  return (
    <div className="example-card stack">
      <h3>Shared pseudo-element</h3>
      <span data-field="Shared field" className="currency">
        {price?.amount}
      </span>
      <h3 data-check="Inner field">Dedicated inner field</h3>
      <div className="currency">
        <span data-field="Separate field">{total?.amount}</span>
      </div>
    </div>
  );
}

export function Density({
  introduction,
  body,
}: {
  introduction?: { text: string };
  body?: { text: string };
}) {
  return (
    <div className="example-card stack">
      <h3>Compact type</h3>
      <p data-field="Compact text" className="compact" data-bone-lines="2" data-bone-reserve>
        {introduction?.text}
      </p>
      <h3 data-check="Large heading">Large type</h3>
      <p data-field="Large text" className="large" data-bone-lines="3" data-bone-reserve>
        {body?.text}
      </p>
      <div data-check="After text">End of article</div>
    </div>
  );
}
