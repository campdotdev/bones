import { LAB_ORIGIN } from "$app/env/private";
import { profileUrl } from "../../../shared/load";
export function load({ url, fetch }) {
  const run = url.searchParams.get("run") ?? "normal";
  const result = fetch(profileUrl(LAB_ORIGIN, run))
    .then(async (response) => {
      if (!response.ok) throw new Error("Request failed");
      return { person: await response.json() };
    })
    .catch(() => ({ error: true }));
  return { result };
}
