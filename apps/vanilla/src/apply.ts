// Hold the DOM update until the minimum display time has elapsed.
// Populating a field removes its bar even if the region is still busy.
export function busy(region: HTMLElement, { delay = 200, minDuration = 400 } = {}) {
  let shownAt: number | undefined;
  const show = setTimeout(() => {
    shownAt = Date.now();
    region.setAttribute("aria-busy", "true");
  }, delay);

  return async function done(fill: () => void) {
    clearTimeout(show);
    if (shownAt === undefined) {
      fill();
      return;
    }
    const remaining = shownAt + minDuration - Date.now();
    if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));

    const reveal = () => {
      fill();
      region.removeAttribute("aria-busy");
    };
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      await document.startViewTransition(reveal).updateCallbackDone;
    } else {
      reveal();
    }
  };
}
