import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { EvolutionChainCard } from "./evolution-chain-card";

afterEach(cleanup);

describe("EvolutionChainCard", () => {
  test("renders linear chain stages", () => {
    const chain = {
      stages: [
        [
          { name: "bulbasaur", spriteUrl: "https://example.com/1.png", trigger: "" },
          { name: "ivysaur", spriteUrl: "https://example.com/2.png", trigger: "Lv 16" },
          { name: "venusaur", spriteUrl: "https://example.com/3.png", trigger: "Lv 32" },
        ],
      ],
    };
    render(<EvolutionChainCard chain={chain} currentName="bulbasaur" />);
    expect(screen.getByText("bulbasaur")).toBeDefined();
    expect(screen.getByText("ivysaur")).toBeDefined();
    expect(screen.getByText("venusaur")).toBeDefined();
    expect(screen.getByText("Lv 16")).toBeDefined();
    expect(screen.getByText("Lv 32")).toBeDefined();
  });

  test("highlights current pokemon", () => {
    const chain = {
      stages: [
        [
          { name: "bulbasaur", spriteUrl: "", trigger: "" },
          { name: "ivysaur", spriteUrl: "", trigger: "Lv 16" },
        ],
      ],
    };
    const { container } = render(<EvolutionChainCard chain={chain} currentName="bulbasaur" />);
    const current = container.querySelector("[data-current='true']");
    expect(current?.textContent).toContain("bulbasaur");
  });

  test("renders single-stage pokemon without arrows", () => {
    const chain = {
      stages: [[{ name: "ditto", spriteUrl: "", trigger: "" }]],
    };
    render(<EvolutionChainCard chain={chain} currentName="ditto" />);
    expect(screen.getByText("ditto")).toBeDefined();
    expect(screen.queryByText("→")).toBeNull();
  });

  test("keeps every branch in one keyboard-accessible region", () => {
    const first = { name: "eevee", spriteUrl: "", trigger: "" };
    const stages = ["flareon", "jolteon"].map((name) => [first, { ...first, name }]);
    render(<EvolutionChainCard chain={{ stages }} />);
    expect(screen.getByText("2 paths")).toBeDefined();
    const paths = screen.getByRole("region", { name: "Evolution paths" });
    expect(paths.tabIndex).toBe(0);
    expect(paths.textContent).toContain("flareon");
    expect(paths.textContent).toContain("jolteon");
  });

  test("renders a three-stage shell with no data", () => {
    const { container } = render(<EvolutionChainCard data-bones aria-busy="true" />);
    expect(container.firstElementChild?.getAttribute("aria-busy")).toBe("true");
    expect(screen.getAllByText("→").length).toBe(2);
    expect(screen.getByRole("region").tabIndex).toBe(-1);
    expect(container.querySelectorAll("[data-bone='block']").length).toBe(3);
    expect(container.querySelectorAll("img").length).toBe(0);
  });
});
