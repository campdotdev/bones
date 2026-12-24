import { afterEach, expect, test } from "vite-plus/test";
import { page } from "vite-plus/test/browser";
import "../../src/css/bones.css";

afterEach(() => {
  document.body.replaceChildren();
});

const fixtures = {
  "empty-card": `
    <div data-bone="block" style="width:48px;aspect-ratio:1;border-radius:50%"></div>
    <h3 style="--bone-width:12ch"></h3>
    <p style="--bone-lines:3"></p>
    <button type="button">Save</button>`,
  "partial-card": `
    <h3 style="color:#125">Real title</h3>
    <p style="--bone-lines:2"></p>
    <div style="display:flex;gap:6px">
      <span style="background:#eee;padding:2% 4%;border-radius:999px">Ready</span>
      <span style="background:#eee;padding:2% 4%;border-radius:999px;--bone-width:7ch"></span>
    </div>`,
  "large-text": `
    <p style="margin:0;font:24px/1.3 sans-serif;--bone-lines:5;--bone-radius:999px"></p>`,
};

for (const [name, content] of Object.entries(fixtures)) {
  test(name, async () => {
    document.body.innerHTML = `<div data-testid="card" data-bones aria-busy="true"
      style="width:320px;padding:16px;font:16px/1.5 sans-serif;color:black;background:white;--bone-animation:none">${content}</div>`;
    // @ts-expect-error Vite+ does not expose the Playwright matcher augmentation.
    await expect(page.getByTestId("card")).toMatchScreenshot(name);
  });
}
