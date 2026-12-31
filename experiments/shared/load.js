export async function load(url, signal) {
  const response = await fetch(url, { cache: "no-store", signal });
  if (!response.ok) throw new Error("Request failed");
  return response.json();
}

export function profileUrl(origin, run) {
  const url = new URL("/api/profile", origin);
  url.searchParams.set("run", run);
  return url.href;
}
