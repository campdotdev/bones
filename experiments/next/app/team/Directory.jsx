"use client";
import { useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  HydrationBoundary,
  useQuery,
} from "@tanstack/react-query";
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "../../../shared/generated/table";
import { load } from "../../../shared/load";

function Team({ totalUrl }) {
  const total = useQuery({
    queryKey: ["total", totalUrl],
    queryFn: ({ signal }) => load(totalUrl, signal),
    staleTime: 60000,
  });
  const listUrl = new URL(totalUrl);
  listUrl.pathname = "/api/list";
  const team = useQuery({
    queryKey: ["team", listUrl.href],
    queryFn: ({ signal }) => load(listUrl.href, signal),
    retry: false,
  });
  const rows = team.data ?? (team.isPending ? Array(3).fill(null) : []);
  return (
    <section
      data-panel=""
      className="panel"
      data-bones=""
      aria-busy={team.isPending || team.isFetching}
    >
      <h1>
        Total seats · <span data-field="total">{total.data}</span>
      </h1>
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead>Member</TableHead>
            <TableHead className="w-20">Seats</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={row?.id ?? index}>
              <TableCell data-field="member" data-bone="text" className="truncate">
                {row?.name}
              </TableCell>
              <TableCell data-field="seats" data-bone="text">
                {row?.seats}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div role="status">
        {team.isError ? "Request failed" : team.data?.length === 0 ? "No members" : ""}
      </div>
      <button onClick={() => team.refetch()}>Refresh</button>
    </section>
  );
}

export default function Directory({ totalUrl, state }) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <HydrationBoundary state={state}>
        <Team totalUrl={totalUrl} />
      </HydrationBoundary>
    </QueryClientProvider>
  );
}
