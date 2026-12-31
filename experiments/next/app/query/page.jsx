import Query from "../../../shared/Query";
import { profileUrl } from "../../../shared/load";
export default async function Page({ searchParams }) {
  const { run = "normal" } = await searchParams;
  return (
    <>
      <h1>Next.js · TanStack Query</h1>
      <Query url={profileUrl(process.env.LAB_ORIGIN, run)} />
    </>
  );
}
