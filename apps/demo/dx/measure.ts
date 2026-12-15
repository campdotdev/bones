import { expect } from "vite-plus/test";

export const widths = [240, 320, 375, 480, 768];

// Identify both the shape and its host. A text bar in an avatar or an empty
// decoration is a failure even if the number of skeletons looks right.
export function painted(root: Element) {
  const result: string[] = [];
  for (const el of root.querySelectorAll("*")) {
    const name = el.getAttribute("data-slot") || el.localName;
    const bar = getComputedStyle(el, "::before");
    const box = el.getBoundingClientRect();
    if (bar.content === '""' && bar.getPropertyValue("--bones-color")) {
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

export function measure(container: HTMLElement) {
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
