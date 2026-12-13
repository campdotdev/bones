import { expect, test } from "vite-plus/test";
import { compareLayout } from "./compare-layout";

function section(main: Element, label: string, x: number, y: number, height: number) {
  const element = main.ownerDocument.createElement("section");
  element.dataset.compare = label;
  element.getBoundingClientRect = () => new DOMRect(x, y, 240, height);
  main.append(element);
}

test("matches named sections across different trees and reports changes from the skeleton", () => {
  const skeleton = document.createElement("main");
  const current = document.createElement("main");
  section(skeleton, "Hero", 8, 0, 120);
  section(skeleton, "Moves", 8, 120, 50);
  section(current, "Moves", 12, 96, 50);
  section(current, "Hero", 8, 0, 96);
  section(current, "Loaded only", 0, 0, 50);

  expect(compareLayout(skeleton, current)).toEqual({
    matched: 2,
    changes: [
      { label: "Moves", dx: 4, dy: -24, dh: 0 },
      { label: "Hero", dx: 0, dy: 0, dh: -24 },
    ],
  });
});

test("scrolling one page and fractional rounding do not count as movement", () => {
  const frame = document.createElement("iframe");
  document.body.append(frame);
  try {
    const skeleton = frame.contentDocument!.body;
    const current = document.createElement("main");
    Object.defineProperty(frame.contentWindow!, "scrollY", { value: 120 });
    section(skeleton, "Stats", 10, 20, 240);
    section(current, "Stats", 10.2, 140.1, 239.9);
    expect(compareLayout(skeleton, current)).toEqual({ matched: 1, changes: [] });
  } finally {
    frame.remove();
  }
});
