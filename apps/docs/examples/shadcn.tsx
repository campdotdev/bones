import {
  ArrowUpRightIcon,
  BellIcon,
  BookOpenIcon,
  CircleCheckIcon,
  CreditCardIcon,
  FilesIcon,
  PackageIcon,
  UsersIcon,
} from "hairline-icons";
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
import { Identity, Photo, Portrait, type Person } from "./shared";

export function TeamMembers({
  members,
  access,
}: {
  members?: { id: string; name: string; job: string; avatar?: string }[];
  access?: Record<string, string>;
}) {
  const rows = members ?? [undefined, undefined, undefined];
  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between">
        <CardTitle className="row">
          <UsersIcon size={16} />
          Workspace access
        </CardTitle>
        <Badge variant="secondary">{rows.length} seats</Badge>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-5">
        {rows.map((member, i) => (
          <div key={member?.id ?? `seat-${i}`} className="between" data-check={"Member " + i}>
            <div className="identity">
              <Portrait
                data-field="Avatar"
                person={member?.avatar ? { id: member.avatar, name: member.name } : undefined}
              />
              <div className="byline">
                <span data-field="Name" data-bone-width="12ch">
                  {member?.name}
                </span>
                <span data-field="Job title" data-bone-width="17ch">
                  {member?.job}
                </span>
              </div>
            </div>
            <Badge data-field="Access" variant="secondary" data-bone-width="5ch">
              {member && access?.[member.id]}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function ProjectOverview({
  project,
  details,
}: {
  project?: { title: string; team: string };
  details?: { status: string; dueDate: string; visibility: string };
}) {
  return (
    <Card>
      <CardHeader className="flex items-center gap-3">
        <div className="rounded-lg bg-accent p-3 text-accent-foreground">
          <FilesIcon />
        </div>
        <div className="min-w-0">
          <CardTitle
            data-field="Title"
            className="leading-6"
            data-bone="text"
            data-bone-width="14ch"
          >
            {project?.title}
          </CardTitle>
          <CardDescription data-field="Team" data-bone="text" data-bone-width="17ch">
            {project?.team}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4" data-check="Project details">
          <div className="flex items-center justify-between gap-3">
            <dt>Status</dt>
            <dd>
              <Badge data-field="Status" variant="secondary" data-bone-width="7ch">
                {details?.status}
              </Badge>
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt>Due date</dt>
            <dd data-field="Due date" data-bone-width="11ch">
              {details?.dueDate}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt>Visibility</dt>
            <dd data-field="Visibility" data-bone-width="6ch">
              {details?.visibility}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}

export function BillingHistory({
  invoices,
  billing,
}: {
  invoices?: number[];
  billing?: Record<number, { status: string; total: string }>;
}) {
  const rows = invoices ?? [undefined, undefined, undefined];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="row">
          <CreditCardIcon size={16} />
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
            {rows.map((id, i) => {
              const invoice = id === undefined ? undefined : billing?.[id];
              return (
                <TableRow key={id ?? i} data-check={"Invoice " + i}>
                  <TableCell>
                    <span data-field="Invoice" data-bone-width="5ch">
                      {id !== undefined && "#" + id}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge data-field="Payment status" variant="secondary" data-bone-width="4ch">
                      {invoice?.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <span data-field="Total" data-bone-width="6ch">
                      {invoice?.total}
                    </span>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function AccountPreferences({
  user,
  contact,
}: {
  user?: Person;
  contact?: { email: string };
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="row">
          <BellIcon size={16} />
          Notifications
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Identity data-field="Profile" person={user} detail={contact?.email} />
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

export function StoreOrder({
  items,
  totals,
}: {
  items?: { id: string; name: string; variant: string; price: string }[];
  totals?: { subtotal: string };
}) {
  const rows = items ?? [undefined, undefined];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="row">
          <PackageIcon size={16} />
          Order details
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5">
        {rows.map((item, i) => (
          <div className="row" key={item?.id ?? i} data-check={"Item " + i}>
            <div className="order-thumbnail w-12 shrink-0">
              <Photo data-field="Product photo" src={item?.id} alt={item?.name ?? ""} />
            </div>
            <div className="byline flex-1">
              <span data-field="Product name" data-bone-width="14ch">
                {item?.name}
              </span>
              <span data-field="Variant" data-bone-width="8ch">
                {item?.variant}
              </span>
            </div>
            <span data-field="Price" data-bone-width="4ch">
              {item?.price}
            </span>
          </div>
        ))}
        <div className="between border-t pt-4 font-medium" data-check="Subtotal">
          Subtotal
          <span data-field="Subtotal" data-bone-width="5ch">
            {totals?.subtotal}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export function MonthlyRevenue({
  revenue,
  comparison,
}: {
  revenue?: { total: string };
  comparison?: { change: string; heights: number[] };
}) {
  const heights = comparison?.heights ?? [30, 42, 36, 55, 43, 67, 54, 74, 64, 85, 75, 96];
  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between">
        <CardTitle className="row">
          <ArrowUpRightIcon size={16} />
          Revenue
        </CardTitle>
        <small className="muted">November</small>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-3xl font-semibold tracking-tight">
            $
            <span data-field="Revenue" className="bone:ms-1" data-bone-width="6ch">
              {revenue?.total}
            </span>
          </div>
          <Badge
            variant="secondary"
            data-check="Trend"
            className={comparison ? "bg-(--positive) text-(--success)" : undefined}
          >
            <ArrowUpRightIcon size={16} />
            <span data-field="Change" data-bone-width="5ch">
              {comparison?.change}
            </span>
          </Badge>
        </div>
        <div
          className="mt-6 flex h-20 items-end gap-2"
          role="img"
          aria-label={comparison ? "Revenue increased through November" : "Loading revenue chart"}
          data-check="Chart"
        >
          {heights.map((height, i) => (
            <div
              data-field="Chart bar"
              key={i}
              className="flex-1 rounded-t bg-primary/40 last:bg-primary"
              style={{ height: height + "%" }}
              data-bone={comparison ? undefined : "block"}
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

export function ArticlePreview({
  preview,
  excerpt,
}: {
  preview?: { title: string; cover: string; readTime: string };
  excerpt?: { text: string };
}) {
  return (
    <Card>
      <CardContent>
        <Photo data-field="Cover" src={preview?.cover} alt="A wooden rowboat on an alpine lake" />
      </CardContent>
      <CardHeader data-check="Article details">
        <div className="row muted text-xs">
          <BookOpenIcon size={16} />
          Field notes
          <span data-field="Read time" data-bone-width="8ch">
            {preview?.readTime}
          </span>
        </div>
        <CardTitle data-field="Title" className="text-lg" data-bone="text" data-bone-width="20ch">
          {preview?.title}
        </CardTitle>
        <CardDescription data-field="Description" data-bone-lines="2">
          {excerpt?.text}
        </CardDescription>
      </CardHeader>
    </Card>
  );
}

export function ProjectChecklist({
  tasks,
}: {
  tasks?: ({ id: number; title: string; owner: Person; done: boolean } | undefined)[];
}) {
  const rows = tasks ?? [undefined, undefined, undefined];
  const completed = tasks?.every(Boolean) ? tasks.filter((task) => task?.done).length : undefined;
  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between">
        <CardTitle className="row">
          <CircleCheckIcon size={16} />
          Launch checklist
        </CardTitle>
        <small className="muted">
          <span data-field="Progress" data-bone="inline" data-bone-width="3ch">
            {completed !== undefined && completed + "/" + rows.length}
          </span>{" "}
          done
        </small>
      </CardHeader>
      <CardContent className="divide-y">
        {rows.map((task, i) => (
          <div
            key={task?.id ?? `task-${i}`}
            className="row py-3 first:pt-0 last:pb-0"
            data-check={"Task " + i}
          >
            <Checkbox
              data-bone="off"
              aria-label={"Task " + (i + 1)}
              checked={task?.done ?? false}
              disabled
            />
            <div className="byline flex-1">
              <span data-field="Task" data-bone-width="18ch">
                {task?.title}
              </span>
              <span data-field="Owner" data-bone-width="8ch">
                {task?.owner.name}
              </span>
            </div>
            <Portrait data-field="Avatar" person={task?.owner} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
