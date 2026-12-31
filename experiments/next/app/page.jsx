import { Suspense } from "react";
import { Profile } from "../../shared/Profile";
import { load, profileUrl } from "../../shared/load";

async function Member({ url }) {
  const result = await load(url).then(
    (person) => ({ person }),
    () => ({ error: true }),
  );
  return <Profile {...result} />;
}
export default async function Page({ searchParams }) {
  const { run = "normal" } = await searchParams;
  return (
    <>
      <h1>Next.js · Streamed member</h1>
      <Suspense key={run} fallback={<Profile busy />}>
        <Member url={profileUrl(process.env.LAB_ORIGIN, run)} />
      </Suspense>
    </>
  );
}
