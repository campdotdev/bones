import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const css = await readFile(new URL(import.meta.resolve("@camp.dev/bones/css")), "utf8");

// Use the published stylesheet without the playground's typography, reset or fallbacks.
export async function probe(browser) {
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><style>${css}
    body {margin:0; font:16px/24px Arial}
    main {width:320px}
    * {margin:0; box-sizing:border-box}
    .pad {padding:10px;border:1px solid}
    .chip {display:inline-flex;width:fit-content;padding:2px 8px;border:1px solid}
    .rail {display:flex;width:100px}
    .rail > div {display:flex;flex:1;min-width:0}
    .thumb {width:48px;height:48px}
  </style>
  <main data-bones data-bone-reserve aria-busy="true">
    <p id="plain" data-bone-lines="3"></p>
    <p id="padded" class="pad" data-bone-lines="3"></p>
    <div class="pad"><p id="wrapped" data-bone-lines="3"></p></div>
    <p id="contentBox" class="pad" style="box-sizing:content-box" data-bone-lines="3"></p>
    <div><span id="attr" data-bone-lines="3"></span></div>
    <div><span id="variable" style="--bone-lines:3"></span></div>
    <div><span id="local" data-bone-reserve style="--bone-lines:3"></span></div>
    <div><span id="chip" class="chip"></span></div>
    <div><span id="middle" class="chip" style="vertical-align:middle"></span></div>
    <div><span id="percent" class="chip" data-bone-width="50%"></span></div>
    <div><span id="percentVar" class="chip" style="--bone-width:50%"></span></div>
    <div><span id="fixed" class="chip" style="--bone-width:6ch"></span></div>
    <div><span id="lines" class="chip" data-bone-lines="2"></span></div>
    <div class="rail"><div><span id="flex" data-bone-lines="2"></span></div><div><span id="autoFlex"></span></div></div>
    <div class="rail"><div><span id="stretch" style="flex:1" data-bone-lines="2"></span></div></div>
    <div style="display:grid;grid-template-columns:40px 1fr"><span id="narrow"></span><p id="wide"></p></div>
    <div><span id="normal" style="line-height:normal"></span></div>
    <div><span id="tall" data-bone-lines="8"></span></div>
    <div><span id="hidden" hidden></span></div>
    <div><span id="contents" style="display:contents"></span></div>
    <div><span id="inlineBlock" data-bone="block" class="thumb"></span></div>
    <div id="block" data-bone="block" class="thumb"></div>
  </main>`);
  const dimensions = await page.evaluate(() => {
    const root = document.querySelector("main");
    const all = [...root.querySelectorAll("[id]")];
    function sizes() {
      return Object.fromEntries(
        all.map((el) => {
          const { width, height } = el.getBoundingClientRect();
          const bar = getComputedStyle(el, "::before");
          return [
            el.id,
            {
              width,
              height,
              parentHeight: el.parentElement.offsetHeight,
              bar: bar.content === '""' ? [bar.width, bar.height] : null,
            },
          ];
        }),
      );
    }
    const pending = sizes();
    for (const el of all) el.textContent = "Ok";
    root.ariaBusy = "false";
    return { pending, ready: sizes() };
  });
  const { pending, ready } = dimensions;
  for (const id of ["plain", "wrapped", "padded", "contentBox", "attr", "variable", "local"]) {
    assert.equal(pending[id].height, 72 + (id === "contentBox" || id === "padded" ? 22 : 0), id);
    assert.equal(ready[id].height, pending[id].height, id);
  }
  for (const id of ["fixed", "stretch", "percent", "percentVar", "lines", "flex", "autoFlex"]) {
    assert.ok(parseFloat(pending[id].bar[0]) > 0, id);
  }
  assert.equal(pending.narrow.width, 40);
  assert.equal(pending.flex.width + pending.autoFlex.width, 100);
  assert.equal(ready.middle.parentHeight, pending.middle.parentHeight);
  const states = await page.evaluate(async () => {
    document.body.innerHTML = `<section data-bones aria-busy="true">
      <h2></h2><p></p><div data-bones aria-busy="false"><span></span></div>
      <div data-bone="off"><span></span><div data-bones aria-busy="true"><span></span></div></div>
      <button><span></span>Save</button><div role="status"><span></span></div>
      <div aria-hidden="true"><span></span></div>
      <pre><code><span></span></code></pre>
      <div data-bone="block" class="thumb"></div>
    </section>`;
    const outer = document.querySelector("section");
    const inner = outer.querySelector("[data-bones]");
    const heading = outer.querySelector("h2");
    const text = outer.querySelector("p");
    const thumb = outer.querySelector(".thumb");
    const count = () =>
      [...outer.querySelectorAll("*")].filter(
        (el) => getComputedStyle(el, "::before").content === '""',
      ).length;
    const results = [count()];
    inner.ariaBusy = "true";
    heading.textContent = "0";
    text.append(document.createComment("stream"));
    results.push(count());
    text.append(" ");
    results.push(count());
    outer.ariaBusy = "false";
    results.push(count());
    inner.ariaBusy = "false";
    results.push(count());
    outer.ariaBusy = "true";
    heading.replaceChildren();
    text.replaceChildren();
    results.push(count());
    const blockPaint = () => !!getComputedStyle(thumb).getPropertyValue("--bones-surface");
    const image = new Image();
    const imagePaint = [blockPaint()];
    thumb.append(image);
    imagePaint.push(blockPaint());
    image.src =
      "data:image/svg+xml," +
      encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"/>');
    await image.decode();
    imagePaint.push(blockPaint());
    image.remove();
    imagePaint.push(blockPaint());
    return { results, imagePaint };
  });
  assert.deepEqual(
    states.results,
    [3, 3, 2, 1, 0, 3],
    "Independent requests, comments, whitespace, zero and retry",
  );
  assert.deepEqual(states.imagePaint, [true, false, false, true], "Block follows DOM presence");
  const bulk = await page.evaluate(() => {
    document.body.innerHTML =
      '<section data-bones style="columns:4;overflow:auto;height:400px;--bone-animation:none">' +
      '<article style="break-inside:avoid"><h2></h2><p data-bone-lines="2"></p></article>'.repeat(
        500,
      ) +
      "</section>";
    const root = document.querySelector("section");
    const fields = [...root.querySelectorAll("h2,p")];
    const counts = [];
    for (let i = 0; i < 12; i++) {
      root.ariaBusy = String(i % 2 === 0);
      root.scrollLeft = root.scrollWidth;
      counts.push(fields.filter((el) => getComputedStyle(el, "::before").content === '""').length);
    }
    return counts;
  });
  assert.deepEqual(
    bulk,
    Array.from({ length: 12 }, (_, i) => (i % 2 === 0 ? 1000 : 0)),
  );
  const pixels = await overlap(page);
  await page.close();
  return { dimensions, states, bulk, pixels };
}

// Sample the same column above and below a sharp background edge. A transparent
// block leaks the edge even when its computed background color looks correct.
async function overlap(page) {
  await page.evaluate(() => {
    document.body.innerHTML = `<section data-bones aria-busy="true" style="width:96px;display:flex;background:linear-gradient(#000 50%,#fff 50%)">
      <div class="thumb" data-bone="block"></div>
      <p class="thumb" data-bone-lines="2"></p>
    </section>`;
  });
  const tile = page.locator("section");
  const results = [];
  for (const dark of [false, true]) {
    for (const animation of ["none", "bone-shimmer", "bone-pulse"]) {
      await tile.evaluate(
        (el, { dark, animation }) => {
          el.style.color = dark ? "white" : "black";
          el.style.setProperty("--bone-surface", dark ? "#202020" : "#eee");
          el.style.setProperty("--bone-animation", animation);
          // Sample both halves at the same animation frame, including the text pseudo-element.
          for (const motion of el.getAnimations({ subtree: true })) {
            motion.pause();
            motion.currentTime = 750;
          }
        },
        { dark, animation },
      );
      const png = await tile.screenshot();
      const samples = await page.evaluate(async (src) => {
        const img = new Image();
        img.src = "data:image/png;base64," + src;
        await img.decode();
        const ctx = document.createElement("canvas").getContext("2d");
        ctx.drawImage(img, 0, 0);
        const channel = (x, y) => ctx.getImageData(x, y, 1, 1).data[0];
        return {
          block: [channel(24, 12), channel(24, 36)],
          text: [channel(72, 12), channel(72, 36)],
        };
      }, png.toString("base64"));
      assert.equal(samples.block[0], samples.block[1], animation + " block leaked its background");
      assert.ok(
        samples.text[1] - samples.text[0] > 100,
        animation + " text covered its background",
      );
      assert.ok(dark ? samples.text[0] > 0 : samples.text[1] < 255, animation + " missing text");
      results.push({ dark, animation, ...samples });
    }
  }
  return results;
}
