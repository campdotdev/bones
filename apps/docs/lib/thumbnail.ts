// Also runs inline on the server-rendered gallery, before React hydrates.
// Keep this function self-contained so both renders can use the same observer.
export function fitThumbnail(frame: HTMLDivElement & { fitObserver?: ResizeObserver }) {
  if (!frame.fitObserver) {
    const stage = frame.parentElement!;
    const observer = new ResizeObserver(() => {
      frame.style.scale = String(
        Math.min(
          (stage.clientWidth - 32) / frame.offsetWidth,
          (stage.clientHeight - 32) / frame.offsetHeight,
          1,
        ),
      );
    });
    observer.observe(frame);
    observer.observe(stage);
    frame.fitObserver = observer;
  }
  return () => {
    frame.fitObserver?.disconnect();
    delete frame.fitObserver;
  };
}
