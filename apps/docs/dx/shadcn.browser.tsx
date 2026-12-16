import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test } from "vite-plus/test";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { account, cases } from "./cases";
import { measure, painted } from "./measure";
import "./app.css";
import bones from "@camp.dev/bones/css?inline";

// Test-only stylesheet variants. Reuse Bones' actual scope, masks and sizing
// rules, changing only which slots qualify. No mutation of the rendered DOM.
const cards = '[data-slot="card-title"], [data-slot="card-description"]';
const textSlots = cards + ', [data-slot="table-cell"], [data-slot="badge"]';
const sheet = document.createElement("style");

function loadStyle(mode: "core" | "cards" | "all") {
  let css = bones;
  if (mode !== "core") {
    const slots = mode === "cards" ? cards : textSlots;
    css = css.replaceAll(
      '[data-bone="text"]',
      `:is([data-bone="text"], :where(${slots}):not([data-bone]))`,
    );
  }
  if (mode === "all") {
    css = css.replaceAll(
      '[data-bone="block"]',
      ':is([data-bone="block"], [data-slot="avatar-fallback"]:not([data-bone], [data-bone-width], [data-bone-lines]))',
    );
  }
  sheet.textContent = css;
  document.head.append(sheet);
}

afterEach(() => {
  cleanup();
  sheet.remove();
});

const targets = ["Card header", "Table cells", "Linked badge", "Avatar initials"];
for (const name of targets) {
  test(name + " matches explicit markers with automatic slots", () => {
    const item = cases.find((entry) => entry.name === name)!;
    const { container, rerender } = render(<></>);
    function snapshot(marked: boolean) {
      return (
        [
          [undefined, true],
          [account, false],
          [account, true],
          [undefined, false],
        ] as const
      ).map(([user, busy]) => {
        rerender(
          <section data-bones aria-busy={busy}>
            {item.view(user, marked, busy)}
          </section>,
        );
        return measure(container);
      });
    }

    loadStyle("core");
    const explicit = snapshot(true);
    expect(explicit.map(({ fields }) => fields)).toEqual([item.fields, [], [], []]);
    expect(snapshot(false)[0].fields).not.toEqual(item.fields);
    if (name === "Card header") {
      loadStyle("cards");
      expect(snapshot(false)).toEqual(explicit);
    }
    loadStyle("all");
    expect(snapshot(false)).toEqual(explicit);
  });
}

test("missing values and deliberately empty slots look identical to CSS", () => {
  const view = (manual: boolean) => (
    <Card data-bones aria-busy="true">
      <CardHeader>
        <CardTitle data-bone={manual ? "text" : undefined} />
        <CardDescription />
      </CardHeader>
      <Table>
        <TableBody>
          <TableRow>
            <TableCell>Editor</TableCell>
            <TableCell />
          </TableRow>
        </TableBody>
      </Table>
    </Card>
  );
  // Only the title is pending. There is no description or row action.
  const { container, rerender } = render(view(false));
  loadStyle("core");
  expect(painted(container)).toEqual([]);
  loadStyle("all");
  expect(painted(container)).toEqual(["card-title", "card-description", "table-cell"]);
  loadStyle("cards");
  expect(painted(container)).toEqual(["card-title", "card-description"]);
  loadStyle("core");
  rerender(view(true));
  expect(painted(container)).toEqual(["card-title"]);
});

test("explicit choices, controls and nested regions still win", () => {
  loadStyle("all");
  const { container } = render(
    <Card data-bones aria-busy="true">
      <CardTitle data-bone="off" />
      <CardDescription aria-hidden="true" />
      <CardDescription role="status" />
      <Badge asChild>
        <button />
      </Badge>
      <CardTitle>Provided</CardTitle>
      <CardAction />
      <CardFooter />
      <Avatar>
        <AvatarFallback data-bone="text" />
      </Avatar>
      <Card data-bones aria-busy="false">
        <CardTitle />
      </Card>
      <Table>
        <TableBody>
          <TableRow>
            <TableCell data-bone="off" />
          </TableRow>
        </TableBody>
      </Table>
    </Card>,
  );
  expect(painted(container)).toEqual(["avatar-fallback"]);
});

test("the public API tracks partial and empty data on a shadcn card root", () => {
  loadStyle("core");
  function view(busy: boolean, name?: string, role?: string) {
    return (
      <Card data-bones aria-busy={busy}>
        <CardHeader>
          <CardTitle data-bone="text">{name}</CardTitle>
          <CardDescription data-bone="text">{role}</CardDescription>
        </CardHeader>
      </Card>
    );
  }
  const { container, rerender } = render(view(true));
  expect(measure(container).fields).toEqual(["card-title", "card-description"]);
  rerender(view(true, account.name));
  expect(measure(container).fields).toEqual(["card-description"]);
  rerender(view(true, account.name, account.role));
  expect(measure(container).fields).toEqual([]);
  rerender(view(false));
  expect(measure(container).fields).toEqual([]);
});

test("a shared title default accepts per-instance overrides with the public CSS", () => {
  loadStyle("core");
  function Title(props: React.ComponentProps<typeof CardTitle>) {
    return <CardTitle data-bone="text" {...props} />;
  }
  const { container } = render(
    <Card data-bones aria-busy="true">
      <Title />
      <Title data-bone="off" />
      <CardDescription />
      <Table>
        <TableBody>
          <TableRow>
            <TableCell data-bone="text" />
            <TableCell />
          </TableRow>
        </TableBody>
      </Table>
    </Card>,
  );
  expect(measure(container).fields).toEqual(["card-title", "table-cell"]);
});

test("the experiment respects request boundaries and explicit line reservations", () => {
  loadStyle("all");
  const view = (busy: boolean) => (
    <>
      <CardTitle />
      <Card data-bones aria-busy="false">
        <CardDescription />
        <CardHeader data-bones aria-busy={busy}>
          <CardTitle>{busy ? undefined : account.name}</CardTitle>
          <CardDescription data-bone-lines="2" data-bone-reserve>
            {busy ? undefined : account.role}
          </CardDescription>
        </CardHeader>
      </Card>
    </>
  );
  const { container, rerender } = render(view(true));
  const pending = measure(container);
  expect(pending.fields).toEqual(["card-title", "card-description"]);
  const field = container.querySelector("[data-bone-lines]")!;
  expect(field.getBoundingClientRect().height).toBe(
    2 * parseFloat(getComputedStyle(field).lineHeight),
  );
  rerender(view(false));
  expect(measure(container)).toEqual({ fields: [], heights: pending.heights });
});
