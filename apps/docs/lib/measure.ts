// Compare coordinates inside each preview. Page scroll and the gap between panes
// should never count as movement.
function boxes(root: HTMLElement) {
  const origin = root.getBoundingClientRect();
  const boxes = new Map<string, { x: number; y: number; width: number; height: number }>();
  for (const field of [root, ...root.querySelectorAll<HTMLElement>("[data-check]")]) {
    const { left, top, width, height } = field.getBoundingClientRect();
    if (!width && !height) continue;
    boxes.set(field.dataset.check ?? "Example", {
      x: left - origin.left,
      y: top - origin.top,
      width,
      height,
    });
  }
  return boxes;
}

export function measure(current: HTMLElement, loaded: HTMLElement) {
  const from = boxes(current);
  const to = boxes(loaded);
  return [...new Set([...from.keys(), ...to.keys()])].map((label) => {
    const a = from.get(label),
      b = to.get(label);
    if (!a || !b) return { label, delta: a ? "Removed" : "Added" };
    const changes = [];
    for (const key of ["x", "y", "width", "height"] as const) {
      const amount = Math.round(b[key] - a[key]);
      if (amount) changes.push(`${key} ${amount > 0 ? "+" : ""}${amount}px`);
    }
    return { label, delta: changes.join(" · ") };
  });
}

export function observe(
  current: HTMLElement,
  loaded: HTMLElement,
  update: (rows: ReturnType<typeof measure>) => void,
) {
  let frame = 0;
  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => update(measure(current, loaded)));
  }
  const sizes = new ResizeObserver(schedule);
  const changes = new MutationObserver(schedule);
  for (const root of [current, loaded]) {
    sizes.observe(root);
    changes.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true,
    });
  }
  document.fonts?.addEventListener("loadingdone", schedule);
  schedule();
  return () => {
    sizes.disconnect();
    changes.disconnect();
    document.fonts?.removeEventListener("loadingdone", schedule);
    cancelAnimationFrame(frame);
  };
}
