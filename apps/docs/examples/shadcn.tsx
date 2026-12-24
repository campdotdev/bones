import {
  ArrowUpRight,
  Bell,
  CheckCircle,
  CreditCard,
  Group,
  MultiplePages,
  OpenBook,
  Package,
} from "iconoir-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fields, Identity, people, Photo, Portrait, type Props } from "./shared";

export function TeamMembers({ state, step = 1 }: Props) {
  const { partial, ready } = fields(state);
  const roles = ["Owner", "Editor", "Viewer"];
  const jobs = ["Design lead", "Engineering", "Marketing"];
  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between">
        <CardTitle className="row">
          <Group className="size-[17px]" />
          Workspace access
        </CardTitle>
        <Badge variant="secondary">3 seats</Badge>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-5">
        {people.slice(0, 3).map((person, i) => (
          <div key={person.id} className="between" data-check={person.name}>
            <div className="identity">
              <Portrait
                data-field="Avatar"
                person={ready || (partial && step >= 2) ? person : undefined}
              />
              <div className="byline">
                <span data-field="Name" data-bone-width="12ch">
                  {partial && person.name}
                </span>
                <span data-field="Job title" data-bone-width="17ch">
                  {partial && jobs[i]}
                </span>
              </div>
            </div>
            <Badge data-field="Access" variant="secondary" data-bone-width="5ch">
              {ready && roles[i]}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function ProjectOverview({ state }: Props) {
  const { partial, ready } = fields(state);
  return (
    <Card>
      <CardHeader className="flex items-center gap-3">
        <div className="rounded-lg bg-accent p-3 text-accent-foreground">
          <MultiplePages className="size-5" />
        </div>
        <div className="min-w-0">
          <CardTitle
            data-field="Title"
            className="leading-6"
            data-bone="text"
            data-bone-width="14ch"
          >
            {partial && "Studio redesign"}
          </CardTitle>
          <CardDescription data-field="Team" data-bone="text" data-bone-width="17ch">
            {partial && "Design systems team"}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4" data-check="Project details">
          <div className="between">
            <dt>Status</dt>
            <dd>
              <Badge data-field="Status" variant="secondary" data-bone-width="7ch">
                {ready && "On track"}
              </Badge>
            </dd>
          </div>
          <div className="between">
            <dt>Due date</dt>
            <dd data-field="Due date" data-bone-width="11ch">
              {ready && "Mar 24, 2027"}
            </dd>
          </div>
          <div className="between">
            <dt>Visibility</dt>
            <dd data-field="Visibility" data-bone-width="6ch">
              {ready && "Private"}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}

export function BillingHistory({ state }: Props) {
  const { partial, ready } = fields(state);
  const invoices = [
    ["1042", "Due", "$120.00"],
    ["1041", "Paid", "$85.00"],
    ["1040", "Paid", "$85.00"],
  ];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="row">
          <CreditCard className="size-[17px]" />
          Recent invoices
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map(([id, status, total]) => (
              <TableRow key={id} data-check={"Invoice " + id}>
                <TableCell>
                  <span data-field="Invoice" data-bone-width="5ch">
                    {partial && "#" + id}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge data-field="Payment status" variant="secondary" data-bone-width="4ch">
                    {ready && status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <span data-field="Total" data-bone-width="6ch">
                    {ready && total}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function AccountPreferences({ state }: Props) {
  const { partial, ready } = fields(state);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="row">
          <Bell className="size-[17px]" />
          Notifications
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Identity
          data-field="Profile"
          person={partial ? people[0] : undefined}
          detail={ready ? people[0].email : undefined}
        />
        {["Weekly digest", "Mentions"].map((label, index) => (
          <label key={label} data-check={label} className="between cursor-pointer border-t pt-4">
            {label}
            <Switch data-bone="off" defaultChecked={index === 0} />
          </label>
        ))}
      </CardContent>
    </Card>
  );
}

export function StoreOrder({ state }: Props) {
  const { partial, ready } = fields(state);
  const items = [
    ["headphones", "Studio headphones", "Graphite", "$199"],
    ["watch", "Field watch", "Midnight", "$89"],
  ];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="row">
          <Package className="size-[17px]" />
          Order details
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5">
        {items.map(([id, name, variant, price]) => (
          <div className="row" key={id} data-check={name}>
            <div className="order-thumbnail w-12 shrink-0">
              <Photo data-field="Product photo" src={partial ? id : undefined} alt={name} />
            </div>
            <div className="byline flex-1">
              <span data-field="Product name" data-bone-width="14ch">
                {partial && name}
              </span>
              <span data-field="Variant" data-bone-width="8ch">
                {partial && variant}
              </span>
            </div>
            <span data-field="Price" data-bone-width="4ch">
              {partial && price}
            </span>
          </div>
        ))}
        <div className="between border-t pt-4 font-medium" data-check="Subtotal">
          Subtotal
          <span data-field="Subtotal" data-bone-width="5ch">
            {ready && "$288"}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export function MonthlyRevenue({ state }: Props) {
  const { partial, ready } = fields(state);
  const heights = [30, 42, 36, 55, 43, 67, 54, 74, 64, 85, 75, 96];
  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between">
        <CardTitle className="row">
          <ArrowUpRight className="size-[17px]" />
          Revenue
        </CardTitle>
        <small className="muted">November</small>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-3xl font-semibold tracking-tight">
            $
            <span data-field="Revenue" className="bone:ms-1" data-bone-width="6ch">
              {partial && "18,420"}
            </span>
          </div>
          <Badge
            variant="secondary"
            data-check="Trend"
            className={ready ? "bg-(--positive) text-(--success)" : undefined}
          >
            <ArrowUpRight />
            <span data-field="Change" data-bone-width="5ch">
              {ready && "12.4%"}
            </span>
          </Badge>
        </div>
        <div
          className="mt-6 flex h-20 items-end gap-2"
          role="img"
          aria-label={ready ? "Revenue increased through November" : "Loading revenue chart"}
          data-check="Chart"
        >
          {heights.map((height) => (
            <div
              data-field="Chart bar"
              key={height}
              className="flex-1 rounded-t bg-primary/40 last:bg-primary"
              style={{ height: height + "%" }}
              data-bone={ready ? undefined : "block"}
            />
          ))}
        </div>
        <div className="between muted mt-2 text-xs">
          Nov 1<span>Nov 30</span>
        </div>
      </CardContent>
    </Card>
  );
}

export function ArticlePreview({ state }: Props) {
  const { partial, ready } = fields(state);
  return (
    <Card>
      <CardContent>
        <Photo
          data-field="Cover"
          src={partial ? "lake" : undefined}
          alt="A wooden rowboat on an alpine lake"
        />
      </CardContent>
      <CardHeader data-check="Article details">
        <div className="row muted text-xs">
          <OpenBook className="size-3.5" />
          Field notes
          <span data-field="Read time" data-bone-width="8ch">
            {partial && "5 min read"}
          </span>
        </div>
        <CardTitle data-field="Title" className="text-lg" data-bone="text" data-bone-width="20ch">
          {partial && "A quiet morning by the lake"}
        </CardTitle>
        <CardDescription data-field="Description" data-bone-lines="2">
          {ready &&
            "Before the first ferry crosses the water, there’s a moment when the whole valley stands still."}
        </CardDescription>
      </CardHeader>
    </Card>
  );
}

export function ProjectChecklist({ state }: Props) {
  const { partial, ready } = fields(state);
  const tasks = ["Audit color contrast", "Test mobile layouts", "Publish release notes"];
  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between">
        <CardTitle className="row">
          <CheckCircle className="size-[17px]" />
          Launch checklist
        </CardTitle>
        <small className="muted">
          <span data-field="Progress" data-bone="inline" data-bone-width="3ch">
            {ready && "2/3"}
          </span>{" "}
          done
        </small>
      </CardHeader>
      <CardContent className="divide-y">
        {tasks.map((task, i) => {
          const loaded = ready || (partial && i === 0);
          return (
            <div key={task} className="row py-3 first:pt-0 last:pb-0" data-check={task}>
              <Checkbox
                data-bone="off"
                aria-label={"Task " + (i + 1)}
                checked={loaded && i < 2}
                disabled
              />
              <div className="byline flex-1">
                <span data-field="Task" data-bone-width="18ch">
                  {loaded && task}
                </span>
                <span data-field="Owner" data-bone-width="8ch">
                  {loaded && people[i].name}
                </span>
              </div>
              <Portrait data-field="Avatar" person={loaded ? people[i] : undefined} />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
