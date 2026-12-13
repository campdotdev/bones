import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { MovesPanel } from "./moves-panel";

afterEach(cleanup);

const moves = [
  {
    name: "tackle",
    url: "https://pokeapi.co/api/v2/move/33/",
    versionDetails: [{ levelLearnedAt: 1, learnMethod: "level-up", versionGroup: "red-blue" }],
  },
  {
    name: "vine-whip",
    url: "https://pokeapi.co/api/v2/move/22/",
    versionDetails: [{ levelLearnedAt: 7, learnMethod: "level-up", versionGroup: "red-blue" }],
  },
];

const moveDetails = {
  tackle: {
    name: "tackle",
    type: "normal",
    power: 40,
    accuracy: 100,
    pp: 35,
    damageClass: "physical",
    machineNumbers: {},
  },
  "vine-whip": {
    name: "vine-whip",
    type: "grass",
    power: 45,
    accuracy: 100,
    pp: 25,
    damageClass: "physical",
    machineNumbers: {},
  },
};

const LOADING_ROWS = 10;

describe("MovesPanel", () => {
  test("renders the moves for the first game and method", () => {
    const { container } = render(<MovesPanel moves={moves} moveDetails={moveDetails} />);
    expect(screen.getByText("tackle")).toBeDefined();
    expect(screen.getByText("vine whip")).toBeDefined();
    expect(screen.getByText("red blue")).toBeDefined();
    expect(container.firstElementChild?.hasAttribute("aria-busy")).toBe(false);
  });

  test("renders the shell and sets aria-busy while nothing has loaded", () => {
    const { container } = render(<MovesPanel />);
    expect(container.firstElementChild?.getAttribute("aria-busy")).toBe("true");
    expect(container.querySelectorAll("tbody tr").length).toBe(LOADING_ROWS);
    expect(screen.getByText("Move")).toBeDefined();
    expect(screen.queryByRole("button")).toBeNull();
  });

  test("keeps the game selector in place as filters load and switches games", () => {
    const { rerender } = render(<MovesPanel />);
    const game = screen.getByRole("combobox", { name: "Game" }) as HTMLSelectElement;
    expect(game.disabled).toBe(true);
    const games = [
      moves[0],
      {
        ...moves[1],
        versionDetails: [{ ...moves[1].versionDetails[0], versionGroup: "yellow" }],
      },
    ];
    rerender(<MovesPanel moves={games} />);
    expect(game.disabled).toBe(true);
    rerender(<MovesPanel moves={games} moveDetails={moveDetails} />);
    expect(screen.getByRole("combobox")).toBe(game);
    expect(game.disabled).toBe(false);
    expect(screen.getByText("vine whip")).toBeDefined();
    fireEvent.change(game, { target: { value: "red-blue" } });
    expect(screen.getByText("tackle")).toBeDefined();
    expect(screen.queryByText("vine whip")).toBeNull();
  });

  test("stays busy while only the move details are pending", () => {
    const { container, rerender } = render(<MovesPanel />);
    rerender(<MovesPanel moves={moves} />);
    expect(container.querySelector('[data-bones][aria-busy="true"]')).not.toBeNull();
    expect(screen.getByText("tackle")).toBeDefined();
    expect(container.querySelectorAll("tbody tr").length).toBe(2);
    expect(container.querySelectorAll("tbody span:empty").length).toBe(10);
    rerender(<MovesPanel moves={moves} moveDetails={moveDetails} />);
    expect(container.querySelector("tbody span:empty")).toBeNull();
    expect(screen.getByText("40")).toBeDefined();
  });

  test("a completed empty list does not render placeholder rows", () => {
    render(<MovesPanel moves={[]} moveDetails={{}} />);
    expect(screen.getByText(/No moves/)).toBeDefined();
    expect(screen.queryByRole("table")).toBeNull();
  });
});
