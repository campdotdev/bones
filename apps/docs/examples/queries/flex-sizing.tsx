"use client";

import { useQuery } from "@tanstack/react-query";
import { FlexSizing } from "../tailwind";
import { getJson } from "./api";

export function InboxPanel() {
  const inbox = useQuery({
    queryKey: ["inbox"],
    queryFn: ({ signal }) => getJson("inbox", signal),
  });
  const reports = useQuery({
    queryKey: ["reports"],
    queryFn: ({ signal }) => getJson("reports", signal),
  });

  if (inbox.isLoadingError || reports.isLoadingError) {
    return <p role="alert">Could not load the folders.</p>;
  }

  return (
    <div data-bones aria-busy={inbox.isFetching || reports.isFetching}>
      <FlexSizing inbox={inbox.data} reports={reports.data} />
    </div>
  );
}
