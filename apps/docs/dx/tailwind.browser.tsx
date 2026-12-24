import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test } from "vite-plus/test";
import { painted } from "./measure";
import "./tailwind.css";

afterEach(cleanup);

for (const dir of ["ltr", "rtl"] as const) {
  test(`bone:ms-1 spaces only the loading bar in ${dir}`, () => {
    function view(busy: boolean, value?: number) {
      return (
        <div data-bones aria-busy={busy} dir={dir}>
          $<span className="bone:ms-1">{value}</span>
          <span data-bone="inline" className="bone:ms-1" /> done
          <span data-bone="off" className="bone:ms-1" />
          <span data-bones aria-busy="false" className="bone:ms-1" />
        </div>
      );
    }
    const { container, rerender } = render(view(true));
    const [amount, count, off, idle] = container.querySelectorAll("span");
    const bar = (el: Element) => getComputedStyle(el, "::before");
    expect(painted(container)).toEqual(["span", "span"]);
    expect(bar(count).verticalAlign).toBe("middle");
    for (const field of [amount, count]) {
      expect(bar(field).marginInlineStart).toBe("4px");
      expect(getComputedStyle(field).marginInlineStart).toBe("0px");
    }
    for (const field of [off, idle]) expect(bar(field).content).toBe("none");
    rerender(view(true, 0));
    expect(bar(amount).content).toBe("none");
    expect(bar(amount).marginInlineStart).toBe("0px");
    expect(painted(container)).toEqual(["span"]);
    rerender(view(false));
    expect(painted(container)).toEqual([]);
    expect(bar(amount).content).toBe("none");
  });
}
