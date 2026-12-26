import type { responses } from "../data";

type Responses = typeof responses & {
  access: typeof import("@/public/data/access.json");
  inbox: typeof import("@/public/data/inbox.json");
  members: typeof import("@/public/data/members.json");
  project: typeof import("@/public/data/project.json");
  "project-details": typeof import("@/public/data/project-details.json");
  quote: typeof import("@/public/data/quote.json");
  reports: typeof import("@/public/data/reports.json");
  stay: typeof import("@/public/data/stay.json");
};

export async function getJson<K extends keyof Responses>(
  resource: K,
  signal: AbortSignal,
): Promise<Responses[K]> {
  const response = await fetch(`/data/${resource}.json`, { signal });
  if (!response.ok) throw new Error(`Could not load ${resource} (${response.status})`);
  return response.json();
}
