import type { ReactNode } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";

export const account = {
  name: "Ada Patel",
  role: "Product designer",
  joined: "June 2025",
  initials: "AP",
  status: "Active",
  balance: 0,
  bio: "I design tools for illustrators and run a weekly drawing club with friends.",
  projects: ["Studio", "Library", "Sketchbook"],
};

type Account = typeof account;
type Case = {
  name: string;
  // Expected visible fields in document order, independent of the Bones selectors.
  fields: string[];
  change?: "attribute" | "wrapper" | "rendering";
  variableHeight?: boolean;
  view: (user: Account | undefined, adapt: boolean, busy: boolean) => ReactNode;
};

// With adapt=false these are ordinary consumers. The test supplies the loading
// region outside the component. No changes to the imported UI primitives.
export const cases: Case[] = [
  {
    name: "Profile",
    variableHeight: true,
    fields: ["h2", "p"],
    view: (user) => <Profile user={user} />,
  },
  {
    name: "Account facts",
    fields: ["dd", "time"],
    view: (user) => (
      <dl>
        <dt>Plan</dt>
        <dd>{user?.status}</dd>
        <dt>Joined</dt>
        <dd>
          <time>{user?.joined}</time>
        </dd>
      </dl>
    ),
  },
  {
    name: "Member row",
    fields: ["p", "p", "badge"],
    view: (user) => (
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate">{user?.name}</p>
          <p className="truncate">{user?.role}</p>
        </div>
        <Badge variant="secondary">{user?.status}</Badge>
      </div>
    ),
  },
  {
    name: "Editable account",
    fields: ["h3", "span"],
    view: (user) => (
      <form>
        <h3>{user?.name}</h3>
        <Input aria-label="Search" placeholder="Find a project" />
        Balance <span>{user?.balance}</span>
        <Button type="button">
          <span />
          Edit
        </Button>
        <div role="status">
          <span />
        </div>
      </form>
    ),
  },
  {
    name: "Card header",
    fields: ["card-title", "card-description"],
    change: "attribute",
    view: (user, adapt) => (
      <Card>
        <CardHeader>
          <CardTitle data-bone={adapt ? "text" : undefined}>{user?.name}</CardTitle>
          <CardDescription data-bone={adapt ? "text" : undefined}>{user?.role}</CardDescription>
        </CardHeader>
      </Card>
    ),
  },
  {
    name: "Table cells",
    variableHeight: true,
    fields: ["table-cell", "table-cell", "badge"],
    change: "attribute",
    view: (user, adapt) => <AccountsTable user={user} markCells={adapt} />,
  },
  {
    name: "Linked badge",
    fields: ["badge"],
    change: "attribute",
    view: (user, adapt) => (
      <Badge
        className="align-middle"
        render={<a href="/account" />}
        data-bone={adapt ? "text" : undefined}
      >
        {user?.status}
      </Badge>
    ),
  },
  {
    name: "Avatar initials",
    fields: ["block:avatar-fallback", "span"],
    change: "attribute",
    view: (user, adapt) => (
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarFallback data-bone={adapt ? "block" : undefined}>{user?.initials}</AvatarFallback>
        </Avatar>
        <span>{user?.name}</span>
      </div>
    ),
  },
  {
    name: "Decorative dot",
    fields: ["span"],
    change: "attribute",
    view: (user, adapt) => (
      <div className="flex items-center gap-3">
        <span className="size-2 rounded-full bg-green-500" aria-hidden={adapt || undefined} />
        <span>{user?.status}</span>
      </div>
    ),
  },
  {
    name: "Currency prefix",
    fields: ["span"],
    change: "wrapper",
    view: (user, adapt) => <p>Balance: ${adapt ? <span>{user?.balance}</span> : user?.balance}</p>,
  },
  {
    name: "Icon badge",
    fields: ["span"],
    change: "wrapper",
    view: (user, adapt) => (
      <Badge>
        <svg aria-hidden="true" viewBox="0 0 16 16">
          <circle cx="8" cy="8" r="5" />
        </svg>
        {adapt ? <span>{user?.status}</span> : user?.status}
      </Badge>
    ),
  },
  {
    name: "Fallback text",
    fields: ["p"],
    change: "rendering",
    view: (user, adapt, busy) => <p>{user?.role ?? (adapt && busy ? null : "Unassigned")}</p>,
  },
  {
    name: "Early return",
    fields: ["h2", "p"],
    change: "rendering",
    view: (user, adapt, busy) => {
      if (!user && !(adapt && busy)) return null;
      return (
        <>
          <h2>{user?.name}</h2>
          <p>{user?.role}</p>
        </>
      );
    },
  },
  {
    name: "Project list",
    fields: ["h3", "h3", "h3"],
    change: "rendering",
    view: (user, adapt, busy) => <Projects rows={user?.projects} pending={adapt && busy} />,
  },
];

export function Profile({ user, lines }: { user?: Partial<Account>; lines?: number }) {
  return (
    <>
      <h2>{user?.name}</h2>
      <p data-bone-lines={lines}>{user?.bio}</p>
    </>
  );
}

export function Projects({ rows, pending }: { rows?: string[]; pending: boolean }) {
  const projects = rows ?? (pending ? [null, null, null] : []);
  return (
    <ul>
      {projects.map((name, i) => (
        <li key={name ?? i}>
          <h3>{name}</h3>
        </li>
      ))}
    </ul>
  );
}

export function AccountsTable({
  user,
  markCells,
  middle,
}: {
  user?: Account;
  markCells: boolean;
  middle?: boolean;
}) {
  return (
    <Table>
      <TableBody>
        <TableRow>
          <TableCell data-bone={markCells ? "text" : undefined}>{user?.name}</TableCell>
          <TableCell data-bone={markCells ? "text" : undefined}>{user?.balance}</TableCell>
          <TableCell>
            <Badge className={middle ? "align-middle" : undefined}>{user?.status}</Badge>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
