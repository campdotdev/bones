"use client";

import { useQuery } from "@tanstack/react-query";
import { TeamMembers } from "../shadcn";
import { getJson } from "./api";

export function TeamPanel() {
  const members = useQuery({
    queryKey: ["team", "members"],
    queryFn: ({ signal }) => getJson("members", signal),
  });
  const access = useQuery({
    queryKey: ["team", "access"],
    queryFn: ({ signal }) => getJson("access", signal),
  });

  if (members.isLoadingError || access.isLoadingError) {
    return <p role="alert">Could not load the team.</p>;
  }
  if (members.data?.length === 0) return <p>No team members yet.</p>;

  return (
    <div data-bones aria-busy={members.isFetching || access.isFetching}>
      <TeamMembers members={members.data} access={access.data} />
    </div>
  );
}
