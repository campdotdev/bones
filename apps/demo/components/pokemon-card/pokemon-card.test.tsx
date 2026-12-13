import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { PokemonCard } from "./pokemon-card";

vi.mock("next/image", async () => (await import("@/test/mocks")).nextImageMockFactory());
vi.mock("next/link", async () => (await import("@/test/mocks")).nextLinkMockFactory());

afterEach(cleanup);

const pokemon = {
  id: 25,
  name: "pikachu",
  sprite: "https://example.com/pikachu.png",
  types: ["electric"],
};

describe("PokemonCard", () => {
  test("renders pokemon name and image", () => {
    render(<PokemonCard pokemon={pokemon} />);
    expect(screen.getByText("pikachu")).toBeDefined();
    expect(screen.getByAltText("pikachu")).toBeDefined();
  });

  test("wraps card in link when pokemon is provided", () => {
    const { container } = render(<PokemonCard pokemon={pokemon} />);
    const link = container.querySelector("a");
    expect(link).not.toBeNull();
    expect(link?.getAttribute("href")).toBe("/pokemon/25");
  });

  test("does not wrap in link when pokemon is undefined", () => {
    const { container } = render(<PokemonCard />);
    expect(container.querySelector("a")).toBeNull();
  });

  test("renders type badges", () => {
    render(<PokemonCard pokemon={{ ...pokemon, types: ["electric", "steel"] }} />);
    expect(screen.getByText("electric")).toBeDefined();
    expect(screen.getByText("steel")).toBeDefined();
  });

  test("uses pokemon name as image alt text", () => {
    render(<PokemonCard pokemon={pokemon} />);
    const img = screen.getByAltText("pikachu") as HTMLImageElement;
    expect(img.src).toBe("https://example.com/pikachu.png");
  });

  test("renders the shell with no data: empty name, two badge slots, an empty image box", () => {
    const { container } = render(<PokemonCard />);
    expect(container.querySelector("h3")?.textContent).toBe("");
    expect(container.querySelectorAll("span").length).toBe(2);
    expect(container.textContent).toBe("");
    expect(container.querySelector('[data-bone="block"]:empty')).not.toBeNull();
    expect(container.querySelector("img")).toBeNull();
  });

  test("forwards aria-busy to its root so the stylesheet paints it", () => {
    const { container } = render(<PokemonCard data-bones aria-busy="true" />);
    expect(container.firstElementChild?.getAttribute("aria-busy")).toBe("true");
    expect(container.querySelector("a")).toBeNull();
  });
});
