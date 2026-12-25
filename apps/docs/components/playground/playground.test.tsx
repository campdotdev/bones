import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { people } from "@/examples/data";
import { Photo, Portrait } from "@/examples/shared";
import { catalog, groups } from "@/lib/catalog";
import { readExample } from "@/lib/example-source";
import { Sample } from "./preview";
import { Timeline, defaultSteps } from "./timeline";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function controlImages() {
  const requests: ReturnType<typeof Promise.withResolvers<void>>[] = [];
  vi.stubGlobal(
    "Image",
    class {
      decode() {
        const request = Promise.withResolvers<void>();
        requests.push(request);
        return request.promise;
      }
    },
  );
  return requests;
}

test("only the current image can fill its block and failed images release the busy state", async () => {
  const requests = controlImages();
  const { container, rerender } = render(<Photo src="lake" alt="Lake" />);
  const box = container.firstElementChild!;
  expect(box.matches('[data-bones][aria-busy="true"]:empty')).toBe(true);
  rerender(<Photo src="mountains" alt="Peak" />);
  await act(async () => requests[0].resolve());
  expect(box.matches('[aria-busy="true"]:empty')).toBe(true);
  await act(async () => requests[1].resolve());
  expect(screen.getByAltText("Peak").getAttribute("src")).toBe("/photos/mountains.webp");
  expect(box.getAttribute("aria-busy")).toBe("false");
  rerender(<Photo src="missing" alt="Lost" />);
  await act(async () => requests[2].reject(new Error("bad image")));
  expect(box.textContent).toContain("Lost");
  expect(box.getAttribute("aria-busy")).toBe("false");
  rerender(<Photo alt="Loading" />);
  expect(box.matches(":empty:not([data-bones])")).toBe(true);
  rerender(<Photo src="missing" alt="Retry" />);
  expect(box.matches('[aria-busy="true"]:empty')).toBe(true);
  await act(async () => requests[3].resolve());
  expect(screen.getByAltText("Retry")).toBeDefined();
});

test("a failed portrait shows initials", async () => {
  const requests = controlImages();
  const { container } = render(<Portrait person={people[0]} />);
  await act(async () => requests[0].reject(new Error("bad image")));
  expect(container.textContent).toBe("OM");
  expect(container.querySelector('[aria-busy="true"]')).toBeNull();
});

test("every example has one stable link", () => {
  expect(new Set(catalog.map((item) => item.id)).size).toBe(catalog.length);
  for (const group of groups) expect(catalog.some((item) => item.group === group)).toBe(true);
});

test("each loading state occupies a full interval before playback ends", () => {
  let tick: FrameRequestCallback;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    tick = callback;
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
  const onStep = vi.fn();
  render(
    <Timeline
      steps={defaultSteps}
      duration={2400}
      initial={{ step: 0, state: "Loading" }}
      autoplay
      onStep={onStep}
    />,
  );
  function frame(ms: number, state: string) {
    act(() => tick(ms));
    expect(screen.getByRole("button", { name: "Jump to " + state, pressed: true })).toBeDefined();
    expect(onStep.mock.lastCall?.[0].state).toBe(state);
  }
  frame(0, "Loading");
  frame(799, "Loading");
  frame(800, "Partial");
  frame(1599, "Partial");
  frame(1600, "Loaded");
  expect(screen.getByRole("button", { name: "Pause" })).toBeDefined();
  frame(2400, "Loaded");
  expect(screen.getByRole("button", { name: "Replay" })).toBeDefined();
  expect(onStep).toHaveBeenCalledTimes(3);
});

for (const example of catalog) {
  describe(example.name, () => {
    test("connects preview fields to distinct JSX ranges in the displayed source", () => {
      controlImages();
      const { component, fields } = readExample(example);
      const { container } = render(<Sample example={example} state="Loading" retry={() => {}} />);
      const names = Array.from(container.querySelectorAll("[data-field]"), (el) =>
        el.getAttribute("data-field"),
      );
      expect(component).not.toMatch(/data-(?:check|field)=/);
      expect(fields.length).toBeGreaterThan(0);
      expect(new Set(names)).toEqual(new Set(fields.map((field) => field.name)));
      expect(new Set(fields.map((field) => field.name)).size).toBe(fields.length);
      let previous = 0;
      for (const field of fields) {
        expect(field.start).toBeGreaterThan(previous);
        const lines = component.split("\n").slice(field.start - 1, field.end);
        expect(lines[0]).toMatch(/<\w/);
        expect(lines.at(-1)).toContain(">");
        previous = field.end;
      }
    });
    test("streams values, retains populated content during refresh and clears busy on completion", async () => {
      const requests = controlImages();
      const decode = () =>
        act(async () => {
          for (const request of requests) request.resolve();
        });
      const sample = (state: React.ComponentProps<typeof Sample>["state"]) => (
        <Sample example={example} state={state} retry={() => {}} />
      );
      const { container, rerender } = render(sample("Loading"));
      const region = container.firstElementChild!;
      expect(region.getAttribute("aria-busy")).toBe("true");
      const content = () => [
        region.textContent,
        ...Array.from(region.querySelectorAll("img"), (image) => image.src),
      ];
      const pending = content();
      rerender(sample("Partial"));
      await decode();
      expect(region.getAttribute("aria-busy")).toBe("true");
      expect(content()).not.toEqual(pending);
      rerender(sample("Loaded"));
      await decode();
      expect(region.getAttribute("aria-busy")).toBe("false");
      const loaded = content();
      expect(loaded).not.toEqual(pending);
      rerender(sample("Refreshing"));
      expect(content()).toEqual(loaded);
      expect(region.getAttribute("aria-busy")).toBe("true");
    });
  });
}

test("empty and error states have no active loaders and let the user retry", () => {
  const retry = vi.fn();
  const { container, rerender } = render(
    <Sample example={catalog[0]} state="Empty" retry={retry} />,
  );
  expect(container.querySelector('[aria-busy="true"]')).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Reload example" }));
  rerender(<Sample example={catalog[0]} state="Error" retry={retry} />);
  expect(container.querySelector('[aria-busy="true"]')).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(retry).toHaveBeenCalledTimes(2);
});

test("the chart and sales rows reuse their geometry across partial and loaded states", async () => {
  controlImages();
  const dashboard = catalog.find((item) => item.id === "dashboard")!;
  const { container, rerender } = render(
    <Sample example={dashboard} state="Partial" retry={() => {}} />,
  );
  const plot = container.querySelector(".plot")!;
  expect(plot.matches('[data-bone="block"]:empty')).toBe(true);
  expect(screen.getByText("$24,780")).toBeDefined();
  expect(container.querySelectorAll(".sale")).toHaveLength(3);
  rerender(<Sample example={dashboard} state="Loaded" retry={() => {}} />);
  expect(within(plot as HTMLElement).getByRole("img")).toBeDefined();
  fireEvent.click(screen.getByRole("combobox"));
  const month = await screen.findByRole("option", { name: "Last 30 days" });
  fireEvent.pointerDown(month);
  fireEvent.click(month);
  expect(screen.getByText("$92,658")).toBeDefined();
  fireEvent.click(screen.getByText("View all"));
  expect(container.querySelectorAll(".sale")).toHaveLength(4);
});
