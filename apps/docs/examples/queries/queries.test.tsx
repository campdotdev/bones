import { readFileSync } from "node:fs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { InboxPanel } from "./flex-sizing";
import { ProjectPanel } from "./project-overview";
import { StayPanel } from "./stay-details";
import { TeamPanel } from "./team-members";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderPanel(Panel: React.ComponentType) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  return render(
    <QueryClientProvider client={client}>
      <Panel />
    </QueryClientProvider>,
  );
}

test.each([
  [InboxPanel, "reports", "Inbox", "Waiting for approval"],
  [ProjectPanel, "project", "On track", "Studio redesign"],
  [StayPanel, "quote", "Lago di Braies", "$284"],
  [TeamPanel, "access", "Olivia Martin", "Owner"],
] as const)(
  "%s shows the first result while the other request is pending",
  async (Panel, pending, first, last) => {
    const gate = Promise.withResolvers<void>();
    const fetch = vi.fn(async (path: string) => {
      if (path === `/data/${pending}.json`) await gate.promise;
      return new Response(readFileSync("public" + path, "utf8"));
    });
    vi.stubGlobal("fetch", fetch);
    vi.stubGlobal(
      "Image",
      class {
        decode() {
          return Promise.resolve();
        }
      },
    );
    const { container } = renderPanel(Panel);
    expect(fetch).toHaveBeenCalledTimes(2);
    const region = container.querySelector("[data-bones]")!;
    await waitFor(() => expect(region.textContent).toContain(first));
    expect(region.textContent).not.toContain(last);
    expect(region.getAttribute("aria-busy")).toBe("true");
    gate.resolve();
    await waitFor(() => expect(region.getAttribute("aria-busy")).toBe("false"));
    expect(region.textContent).toContain(last);
  },
);

test("an initial HTTP error replaces the skeleton", async () => {
  vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
  const { container } = renderPanel(ProjectPanel);
  expect((await screen.findByRole("alert")).textContent).toContain("Could not load");
  expect(container.querySelector("[aria-busy=true]")).toBeNull();
});

test("an empty team has no placeholder rows", async () => {
  vi.stubGlobal("fetch", async (path: string) =>
    Response.json(path === "/data/members.json" ? [] : {}),
  );
  const { container } = renderPanel(TeamPanel);
  await screen.findByText("No team members yet.");
  expect(container.querySelector("[data-bones]")).toBeNull();
});
