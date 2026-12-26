"use client";

import { useQuery } from "@tanstack/react-query";
import { Nested } from "../edge-cases";
import { getJson } from "./api";

export function WorkspacePanel() {
  const organization = useQuery({
    queryKey: ["organization"],
    queryFn: ({ signal }) => getJson("organization", signal),
  });
  const usage = useQuery({
    queryKey: ["usage"],
    queryFn: ({ signal }) => getJson("usage", signal),
  });
  const membership = useQuery({
    queryKey: ["membership"],
    queryFn: ({ signal }) => getJson("membership", signal),
  });

  if (organization.isLoadingError || usage.isLoadingError || membership.isLoadingError) {
    return <p role="alert">Could not load the workspace.</p>;
  }

  return (
    <div data-bones aria-busy={organization.isFetching || usage.isFetching}>
      <Nested
        organization={organization.data}
        usage={usage.data}
        count={membership.data?.count}
        pending={membership.isFetching}
        onReload={membership.isFetching ? undefined : () => membership.refetch()}
      />
    </div>
  );
}
