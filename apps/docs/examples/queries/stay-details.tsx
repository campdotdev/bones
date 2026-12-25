"use client";

import { useQuery } from "@tanstack/react-query";
import { StayDetails } from "../scenarios";
import { getJson } from "./api";

export function StayPanel() {
  const stay = useQuery({
    queryKey: ["stay"],
    queryFn: ({ signal }) => getJson("stay", signal),
  });
  const quote = useQuery({
    queryKey: ["stay", "quote"],
    queryFn: ({ signal }) => getJson("quote", signal),
  });

  if (stay.isLoadingError || quote.isLoadingError) {
    return <p role="alert">Could not load this stay.</p>;
  }

  return (
    <div data-bones aria-busy={stay.isFetching || quote.isFetching}>
      <StayDetails stay={stay.data} quote={quote.data} />
    </div>
  );
}
