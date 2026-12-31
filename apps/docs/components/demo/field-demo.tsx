"use client";

import { useState, type ReactNode } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import styles from "./field-demo.module.css";

function Pair({
  labels,
  children,
}: {
  labels: [string, string];
  children: [ReactNode, ReactNode];
}) {
  return (
    <div className={styles.pair}>
      {labels.map((label, i) => (
        <div key={label}>
          <div className={styles.label}>{label}</div>
          {children[i]}
        </div>
      ))}
    </div>
  );
}

function Bio({ loading, reserve }: { loading: boolean; reserve?: boolean }) {
  return (
    <article data-bones aria-busy={loading}>
      <p data-bone-lines="3" data-bone-reserve={reserve}>
        {!loading && "Field recordist in Brooklyn."}
      </p>
      <div className="mt-3 border-t pt-2 text-xs text-fd-muted-foreground">Joined March 2026</div>
    </article>
  );
}

function Profile({ loading, reserve }: { loading: boolean; reserve?: boolean }) {
  return (
    <article className="mx-auto max-w-sm" data-bones aria-busy={loading}>
      <h2 className="mb-2 text-lg font-semibold">{!loading && "Sasha Greenfield"}</h2>
      <p data-bone-lines={reserve ? 3 : undefined} data-bone-reserve={reserve}>
        {!loading && "Field recordist in Brooklyn."}
      </p>
      <div className="mt-3 border-t pt-2 text-fd-muted-foreground">
        <span>Joined</span> <time>{!loading && "March 2026"}</time>
      </div>
    </article>
  );
}

function Avatar({ loading }: { loading: boolean }) {
  return (
    <div className={styles.avatar} data-bones aria-busy={loading} data-bone="block">
      {!loading && <img src="/profile.webp" alt="" width={64} height={64} />}
    </div>
  );
}

function SeatsTable({ loading, fixed }: { loading: boolean; fixed: boolean }) {
  const members = [
    { name: "Ari Park", seats: 0 },
    { name: "Lena Ortiz", seats: 8 },
    { name: "Mina Rao", seats: 3 },
  ];
  return (
    <Table
      aria-label={fixed ? "Fixed columns" : "Automatic columns"}
      className={fixed ? "table-fixed" : "table-auto"}
      data-bones
      aria-busy={loading}
    >
      <TableHeader>
        <TableRow>
          <TableHead>Member</TableHead>
          <TableHead className={fixed ? "w-20" : undefined}>Seats</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {members.map(({ name, seats }) => (
          <TableRow key={name}>
            <TableCell data-bone="text" className="truncate">
              {!loading && name}
            </TableCell>
            <TableCell data-bone="text">{!loading && seats}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const examples = {
  columns: (loading: boolean) => (
    <Pair labels={["Automatic widths", "Fixed widths"]}>
      <SeatsTable loading={loading} fixed={false} />
      <SeatsTable loading={loading} fixed />
    </Pair>
  ),
  reserve: (loading: boolean) => (
    <Pair labels={["Natural height", "Three lines reserved"]}>
      <Bio loading={loading} />
      <Bio loading={loading} reserve />
    </Pair>
  ),
  membership: (loading: boolean) => (
    <article className={styles.membership} data-bones data-bone-reserve aria-busy={loading}>
      <h2 className="text-lg font-semibold" data-bone-lines="2">
        {!loading && "Sasha Greenfield"}
      </h2>
      <p data-bone-lines="3">
        {!loading && "Field recordist in Brooklyn. I collect the sounds of the city at sunrise."}
      </p>
      <span className={styles.memberBadge} data-bone-width="6ch">
        {!loading && "Member"}
      </span>
    </article>
  ),
  inline: (loading: boolean) => (
    <Pair labels={["Default", "Inline"]}>
      <div data-bones aria-busy={loading} className={styles.count}>
        <span data-bone-width="3ch">{!loading && "2/3"}</span> done
      </div>
      <div data-bones aria-busy={loading} className={styles.count}>
        <span data-bone="inline" data-bone-width="3ch">
          {!loading && "2/3"}
        </span>{" "}
        done
      </div>
    </Pair>
  ),
  spacing: (loading: boolean) => (
    <Pair labels={["No gap", "Gap while loading"]}>
      <div data-bones aria-busy={loading} className={styles.amount}>
        $<span>{!loading && "128.50"}</span>
      </div>
      <div data-bones aria-busy={loading} className={styles.amount}>
        $<span className="bone:ms-1">{!loading && "128.50"}</span>
      </div>
    </Pair>
  ),
  flex: (loading: boolean) => (
    <div className={styles.status} data-bones aria-busy={loading}>
      <span className="flex-1" data-bone-lines="2" data-bone-reserve>
        {!loading && (
          <>
            Website redesign
            <br />
            Design review
          </>
        )}
      </span>
      <span className={styles.badge} data-bone-width="75%">
        {!loading && "In progress"}
      </span>
    </div>
  ),
  mixed: (loading: boolean) => (
    <div className="mx-auto flex max-w-56 gap-2" data-bones aria-busy={loading}>
      <p className="min-w-8 flex-1">{!loading && 12}</p>
      <p className="flex-auto truncate" data-bone-width="24ch">
        {!loading && "Waiting for approval"}
      </p>
    </div>
  ),
  size: (loading: boolean) => (
    <div data-bones aria-busy={loading} className="mx-auto max-w-sm text-lg font-semibold">
      <h2 data-bone-width="70%" data-bone-radius="2px">
        {!loading && "Order history"}
      </h2>
    </div>
  ),
  media: (loading: boolean) => (
    <div className="flex items-center justify-center gap-4">
      <Avatar loading={loading} />
      <div>
        <div className="font-semibold">Olivia Martin</div>
        <div className="text-fd-muted-foreground">Product designer</div>
      </div>
    </div>
  ),
  overlap: (loading: boolean) => (
    <div className={styles.profile}>
      <div data-bones aria-busy={loading} data-bone="block" className={styles.cover}>
        {!loading && <div />}
      </div>
      <div className="relative -mt-7 ms-4 flex items-end gap-3">
        <Avatar loading={loading} />
        <div className="pb-1 font-semibold">Olivia Martin</div>
      </div>
    </div>
  ),
  theme: (loading: boolean) => (
    <Pair labels={["Default", "Custom colors"]}>
      <p data-bones aria-busy={loading} data-bone-lines="2">
        {!loading && "Olivia Martin"}
      </p>
      <p className={styles.palette} data-bones aria-busy={loading} data-bone-lines="2">
        {!loading && "Olivia Martin"}
      </p>
    </Pair>
  ),
  motion: (loading: boolean) => (
    <div className={styles.motion}>
      {["Shimmer", "Pulse", "None"].map((label) => (
        <div key={label}>
          <div className={styles.label}>{label}</div>
          <p data-bones aria-busy={loading}>
            {!loading && "Ready"}
          </p>
        </div>
      ))}
    </div>
  ),
  region: (loading: boolean) => <Profile loading={loading} />,
  profile: (loading: boolean) => <Profile loading={loading} reserve />,
  price: (loading: boolean) => (
    <p className="text-center text-lg">
      Price:{" "}
      <span data-bones aria-busy={loading}>
        {!loading && "$24.00"}
      </span>
    </p>
  ),
  stats: (loading: boolean) => (
    <dl className="mx-auto grid max-w-xs grid-cols-2 text-center" data-bones aria-busy={loading}>
      <div>
        <dt className={styles.label}>Views</dt>
        <dd className="text-xl font-semibold">42</dd>
      </div>
      <div>
        <dt className={styles.label}>Likes</dt>
        <dd className="text-xl font-semibold">{!loading && 0}</dd>
      </div>
    </dl>
  ),
  account: (loading: boolean) => (
    <div
      className="mx-auto max-w-xs rounded-xl border bg-fd-background p-5 shadow-sm"
      data-bones
      aria-busy={loading}
    >
      <div className="font-semibold" data-bone="text">
        Olivia Martin
      </div>
      <div className="mt-1 text-fd-muted-foreground" data-bone="text">
        {!loading && "Product designer"}
      </div>
    </div>
  ),
  list: (loading: boolean) => (
    <ul data-bones aria-busy={loading} className="mx-auto max-w-xs divide-y">
      {["Olivia Martin", "Sasha Greenfield", "Ada Patel", "Noah Kim"].map((name) => (
        <li className="py-2" key={name}>
          <span>{!loading && name}</span>
        </li>
      ))}
    </ul>
  ),
  stream: (loading: boolean) => (
    <section data-bones aria-busy={loading} className="mx-auto max-w-xs">
      <h2 className="mb-1 font-semibold">This week</h2>
      <p>{!loading && "12 deploys, 3 rollbacks, 41 commits."}</p>
    </section>
  ),
};

export function FieldDemo({ example, title }: { example: keyof typeof examples; title: string }) {
  const [loading, setLoading] = useState(true);
  return (
    <div className={`not-prose ${styles.preview}`} role="group" aria-label={title}>
      <div className={styles.header}>
        <div>{title}</div>
        <div className={styles.switcher}>
          {[true, false].map((pending) => (
            <button
              key={String(pending)}
              type="button"
              aria-pressed={loading === pending}
              onClick={() => setLoading(pending)}
            >
              {pending ? "Loading" : "Loaded"}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.stage}>{examples[example](loading)}</div>
    </div>
  );
}
