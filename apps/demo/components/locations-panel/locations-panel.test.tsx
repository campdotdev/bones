import { afterEach, expect, test } from "vite-plus/test";
import { cleanup, render, screen } from "@testing-library/react";
import { LocationsPanel } from "./locations-panel";

afterEach(cleanup);

test("locations distinguish pending, populated and empty results", () => {
  const { container, rerender } = render(<LocationsPanel />);
  expect(container.querySelectorAll('[data-bones][aria-busy="true"] span:empty').length).toBe(7);
  rerender(
    <LocationsPanel
      locations={[
        {
          location: "Pallet Town",
          version: "red",
          method: "walk",
          minLevel: 1,
          maxLevel: 5,
          chance: 10,
        },
      ]}
    />,
  );
  expect(screen.getByText("Generation I")).toBeDefined();
  expect(screen.getByText("Pallet Town")).toBeDefined();
  expect(container.querySelector('[aria-busy="true"]')).toBeNull();
  rerender(<LocationsPanel locations={[]} />);
  expect(screen.getByText(/No encounter locations/)).toBeDefined();
  expect(container.querySelector("span:empty")).toBeNull();
});
