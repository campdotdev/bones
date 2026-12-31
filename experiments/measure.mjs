import assert from "node:assert/strict";
import { PNG } from "pngjs";

export async function measure(panel) {
  return panel.evaluate((root) => {
    const bounds = root.getBoundingClientRect();
    const fields = [...root.querySelectorAll("[data-field]")].map((el) => {
      const box = el.getBoundingClientRect();
      const block = el.dataset.bone === "block";
      const style = getComputedStyle(el, block ? null : "::before");
      return {
        field: el.dataset.field,
        value: el.textContent,
        paint: block ? style.backgroundImage !== "none" : style.content === '""',
        animation: style.animationName,
        x: box.x - bounds.x,
        y: box.y - bounds.y,
        w: box.width,
        h: box.height,
      };
    });
    const overflow = [...root.querySelectorAll("*"), root, document.documentElement].filter(
      // Inline text has no client box. Check its containing line instead.
      (el) =>
        el.clientWidth > 0 &&
        el.scrollWidth > el.clientWidth + 1 &&
        getComputedStyle(el).overflowX === "visible",
    );
    return {
      width: bounds.width,
      height: bounds.height,
      fields,
      overflow: overflow.map((el) => el.outerHTML.slice(0, 60)),
    };
  });
}
export function checkFields(snapshot, count, motion) {
  assert.deepEqual(snapshot.overflow, []);
  assert.equal(
    snapshot.fields.filter((f) => f.paint).length,
    count,
    JSON.stringify(snapshot.fields),
  );
  for (const f of snapshot.fields) {
    if (f.paint) {
      assert.equal(f.value, "");
      assert.ok(f.w > 0 && f.h > 0);
      if (motion) assert.equal(f.animation, motion, f.field);
    } else assert.equal(f.animation, "none");
  }
}
export function shifts(before, after) {
  return {
    height: after.height - before.height,
    maxEdge: Math.max(
      ...before.fields.flatMap((field, i) =>
        ["x", "y", "w", "h"].map((k) => Math.abs(field[k] - after.fields[i][k])),
      ),
    ),
  };
}

// The element screenshot helper waits for animation frames that WebKit
// can defer while a streamed page is still parsing. Clip the viewport instead.
export async function capture(panel, path) {
  const clip = await panel.boundingBox();
  assert.ok(clip);
  return panel.page().screenshot({ path, clip, scale: "css" });
}

// Compare the actual raster with the exact same DOM, with region markers disabled.
// This catches transparent bars, clipping, and styles that leak into the loaded card.
export async function pixels(panel, snapshot, filename, pending) {
  const page = panel.page();
  const freeze = await page.addStyleTag({
    content: "[data-bones]{--bone-animation:none!important}",
  });
  const image = async (path) => PNG.sync.read(await capture(panel, path));
  const on = await image(filename);
  if (!pending) {
    const original = await panel.evaluate((root) => root.getAttribute("data-bones"));
    await panel.evaluate((root) => root.removeAttribute("data-bones"));
    const off = await image();
    await panel.evaluate((root, value) => root.setAttribute("data-bones", value), original);
    await freeze.evaluate((el) => el.remove());
    assert.equal(on.width, off.width);
    assert.equal(on.height, off.height);
    assert.ok(on.data.equals(off.data), "Loaded pixels changed with Bones enabled");
    return;
  }
  // Removing the region collapses empty text. Compare instead to a transparent
  // fill with identical layout so a shifted border cannot count as a bar.
  await freeze.evaluate((el) => el.remove());
  const clear = await page.addStyleTag({
    content: "[data-bones]{--bone-animation:none!important;--bone-base:transparent!important}",
  });
  const blank = await image();
  await clear.evaluate((el) => el.remove());
  assert.equal(on.height, blank.height);
  for (const f of snapshot.fields) {
    if (!f.paint) continue;
    let changed = 0;
    for (let y = Math.ceil(f.y); y < Math.floor(f.y + f.h); y++) {
      for (let x = Math.ceil(f.x); x < Math.floor(f.x + f.w); x++) {
        const i = 4 * (on.width * y + x);
        if (Math.abs(on.data[i] - blank.data[i]) > 5) changed++;
      }
    }
    assert.ok(changed > 10, f.field + " has no visible fill");
  }
}
