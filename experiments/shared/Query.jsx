"use client";
import React, { useState } from "react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Profile } from "./Profile";
import { load } from "./load";

function Directory({ url }) {
  const { data, isFetching, isPending, isError, refetch } = useQuery({
    queryKey: ["profile", url],
    queryFn: ({ signal }) => load(url, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  return (
    <>
      <Profile person={data} busy={isPending || isFetching} error={isError} />
      <button onClick={() => refetch()}>{isError ? "Retry" : "Refresh"}</button>
    </>
  );
}
export default function Query({ url }) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <Directory url={url} />
    </QueryClientProvider>
  );
}
