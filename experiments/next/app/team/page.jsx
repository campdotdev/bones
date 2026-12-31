import { QueryClient, dehydrate } from "@tanstack/react-query";
import { load } from "../../../shared/load";
import Directory from "./Directory";
export default async function Page({ searchParams }) {
  const { run = "normal" } = await searchParams;
  const client = new QueryClient();
  const url = new URL("/api/total", process.env.LAB_ORIGIN);
  url.searchParams.set("run", run);
  await client.query({ queryKey: ["total", url.href], queryFn: () => load(url.href) });
  return <Directory totalUrl={url.href} state={dehydrate(client)} />;
}
