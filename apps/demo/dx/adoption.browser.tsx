import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test } from "vite-plus/test";
import { Card } from "@/components/ui/card";
import { account, AccountsTable, cases, Profile, Projects } from "./cases";
import "./app.css";
import "@camp.dev/bones/css";

afterEach(cleanup);

const widths = [240, 320, 375, 480, 768];

// Identify both the shape and its host. A text bar in an avatar or an empty
// decoration is a failure even if the number of skeletons looks right.
function painted(root: Element) {
  const result: string[] = [];
  for (const el of root.querySelectorAll("*")) {
    const name = el.getAttribute("data-slot") || el.localName;
    const bar = getComputedStyle(el, "::before");
    const box = el.getBoundingClientRect();
    if (bar.content === '""' && bar.maskImage !== "none") {
      expect(
        Math.min(box.width, box.height, parseFloat(bar.width), parseFloat(bar.height)),
        name,
      ).toBeGreaterThan(0);
      result.push(name);
    }
    const style = getComputedStyle(el);
    if (style.getPropertyValue("--bones-color")) {
      expect(style.backgroundImage).not.toBe("none");
      expect(Math.min(box.width, box.height), name).toBeGreaterThan(0);
      result.push("block:" + name);
    }
  }
  return result;
}

function measure(container: HTMLElement) {
  const heights: number[] = [];
  let fields: string[] | undefined;
  for (const width of widths) {
    container.style.width = width + "px";
    const current = painted(container);
    fields ??= current;
    expect(current, "fields at " + width).toEqual(fields);
    expect(container.scrollWidth, "overflow at " + width).toBeLessThanOrEqual(width);
    heights.push(container.offsetHeight);
  }
  return { fields, heights };
}

function delta(loaded: number[], pending: number[]) {
  return loaded.map((height, i) => height - pending[i]);
}

for (const item of cases) {
  test(item.name, () => {
    function view(
      user: typeof account | undefined,
      busy: boolean,
      mode: "original" | "region" | "adapted",
    ) {
      const region = mode === "original" ? {} : { "data-bones": "", "aria-busy": busy };
      return <article {...region}>{item.view(user, mode === "adapted", busy)}</article>;
    }

    const { container, rerender } = render(view(account, false, "original"));
    const original = measure(container);
    const content = container.textContent;
    expect(original.fields).toEqual([]);
    rerender(view(undefined, false, "original"));
    const empty = container.textContent;

    function check(mode: "region" | "adapted") {
      const final = mode === "adapted" || !item.change;
      rerender(view(undefined, true, mode));
      const pending = measure(container);
      if (final) expect(pending.fields).toEqual(item.fields);
      rerender(view(account, false, mode));
      expect(container.textContent).toBe(content);
      expect(measure(container)).toEqual(original);
      rerender(view(account, true, mode));
      expect(container.textContent).toBe(content);
      if (final) expect(measure(container)).toEqual(original);
      rerender(view(undefined, false, mode));
      expect(container.textContent).toBe(empty);
      expect(painted(container)).toEqual([]);
      return { fields: pending.fields, shift: delta(original.heights, pending.heights) };
    }

    const region = check("region");
    const result = item.change ? check("adapted") : region;
    if (!item.variableHeight) {
      expect(result.shift).toEqual(widths.map(() => 0));
    }
    // The verbose reporter includes the observations for a fresh audit.
    console.log(JSON.stringify({ name: item.name, region, change: item.change, result }));
  });
}

test("a partial response reveals the name while the bio remains busy", () => {
  const { container, rerender } = render(
    <article data-bones aria-busy="true">
      <Profile user={{ name: account.name }} />
    </article>,
  );
  expect(container.textContent).toBe(account.name);
  expect(painted(container)).toEqual(["p"]);
  rerender(
    <article data-bones aria-busy="false">
      <Profile user={{ name: account.name }} />
    </article>,
  );
  expect(painted(container)).toEqual([]);
});

test("a two-line estimate changes loading height without reserving the loaded text", () => {
  const view = (lines?: number, user?: typeof account) => (
    <article data-bones aria-busy={!user}>
      <Profile user={user} lines={lines} />
    </article>
  );
  const { container, rerender } = render(view());
  const one = measure(container);
  rerender(view(2));
  const two = measure(container);
  const line = parseFloat(getComputedStyle(container.querySelector("p")!).lineHeight);
  expect(delta(two.heights, one.heights)).toEqual(widths.map(() => line));
  rerender(view(2, account));
  const loaded = measure(container);
  rerender(view(undefined, account));
  expect(measure(container)).toEqual(loaded);
  console.log("Two-line bio", delta(loaded.heights, two.heights));
});

test("middle alignment isolates the table badge baseline", () => {
  const view = (user?: typeof account) => (
    <article data-bones aria-busy={!user}>
      <AccountsTable user={user} markCells middle />
    </article>
  );
  const { container, rerender } = render(view());
  const pending = measure(container);
  rerender(view(account));
  expect(measure(container).heights).toEqual(pending.heights);
});

test("row estimates give way to empty, shorter and longer results", () => {
  const view = (rows?: string[]) => (
    <article data-bones aria-busy={!rows}>
      <Projects rows={rows} pending={!rows} />
    </article>
  );
  const { container, rerender } = render(view());
  const pending = measure(container);
  for (const length of [0, 1, 5]) {
    const rows = Array.from({ length }, (_, i) => "Project " + i);
    rerender(view(rows));
    const loaded = measure(container);
    expect(loaded.fields).toEqual([]);
    expect(container.querySelectorAll("li")).toHaveLength(length);
    expect(loaded.heights).toEqual(pending.heights.map((height) => (height * length) / 3));
  }
});

test("only attributes forwarded to the DOM can activate an existing component", () => {
  const { container, rerender } = render(<Profile data-bones aria-busy="true" />);
  expect(container.querySelector("[data-bones]")).toBeNull();
  expect(painted(container)).toEqual([]);
  rerender(
    <Card data-bones aria-busy="true">
      <Profile />
    </Card>,
  );
  expect(getComputedStyle(container.firstElementChild!).display).toBe("flex");
  expect(painted(container)).toEqual(["h2", "p"]);
});

test("a known empty value stays empty while a sibling is pending", () => {
  const fields = (knownEmpty: boolean) => (
    <section data-bones aria-busy="true">
      <span data-bone={knownEmpty ? "off" : undefined} />
      <time />
    </section>
  );
  const { container, rerender } = render(fields(false));
  expect(painted(container)).toEqual(["span", "time"]);
  rerender(fields(true));
  expect(painted(container)).toEqual(["time"]);
});
