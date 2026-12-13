function positions(main: Element) {
  const view = main.ownerDocument.defaultView;
  const boxes = new Map<string, { x: number; y: number; height: number }>();
  for (const element of main.querySelectorAll<HTMLElement>("[data-compare]")) {
    const { x, y, width, height } = element.getBoundingClientRect();
    if (!width && !height) continue;
    boxes.set(element.dataset.compare!, {
      x: x + (view?.scrollX ?? 0),
      y: y + (view?.scrollY ?? 0),
      height,
    });
  }
  return boxes;
}

export function compareLayout(skeleton: Element, current: Element) {
  const before = positions(skeleton);
  const changes = [];
  let matched = 0;
  for (const [label, box] of positions(current)) {
    const start = before.get(label);
    if (!start) continue;
    matched++;
    const dx = Math.round(box.x - start.x);
    const dy = Math.round(box.y - start.y);
    const dh = Math.round(box.height - start.height);
    if (dx || dy || dh) changes.push({ label, dx, dy, dh });
  }
  return { matched, changes };
}

export type LayoutReport = ReturnType<typeof compareLayout>;

export function observeLayout(
  skeleton: Element,
  current: Element,
  report: (value: LayoutReport) => void,
) {
  function measure() {
    const tab = current.querySelector<HTMLElement>("[data-tab][aria-pressed=true]");
    const mirror = skeleton.querySelectorAll<HTMLButtonElement>("[data-tab]");
    for (const button of mirror) {
      if (button.dataset.tab === tab?.dataset.tab && button.ariaPressed !== "true") button.click();
    }
    report(compareLayout(skeleton, current));
  }

  const resize = new ResizeObserver(measure);
  const mutations = new MutationObserver(measure);
  for (const main of [skeleton, current]) {
    resize.observe(main);
    mutations.observe(main, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-pressed", "aria-busy"],
    });
  }
  measure();
  return () => {
    resize.disconnect();
    mutations.disconnect();
  };
}
