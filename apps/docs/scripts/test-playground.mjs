import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { picker } from "./select.mjs";
import { serve } from "./serve.mjs";

// Check the generated Tailwind utilities in both the reference and live panes.
// The frame, not the browser viewport, controls the grid breakpoints.
async function checkTailwind(page, id, expectedWidth) {
  const field = page.locator(".pane:last-child p[data-bone-width]").first();
  assert.equal(await field.getAttribute("data-bone-width"), expectedWidth, id);
  if (expectedWidth.endsWith("%")) {
    const fraction = await field.evaluate((el) => {
      const style = getComputedStyle(el);
      const available =
        el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      return parseFloat(getComputedStyle(el, "::before").width) / available;
    });
    assert.ok(Math.abs(fraction - parseFloat(expectedWidth) / 100) < 0.01, id);
  }
  const dimensions = await page.locator(".frame").evaluateAll((frames, id) => {
    return frames.map((frame) => {
      const at = (width) => {
        frame.style.width = width + "px";
      };
      const fields = [...frame.querySelectorAll("[data-check]")];
      try {
        at(240);
        if (id === "flex-sizing") {
          const [a, b, c, d, count] = fields;
          return {
            equal: a.offsetWidth === b.offsetWidth,
            autoEqual: c.offsetWidth === d.offsetWidth,
            basis: [getComputedStyle(a).flexBasis, getComputedStyle(c).flexBasis],
            countWidth: count.offsetWidth,
            bar: parseFloat(getComputedStyle(count, "::before").width) || 0,
          };
        }
        if (id === "width-limits") {
          const [full, capped, tall] = fields;
          const narrow = full.offsetWidth === capped.offsetWidth;
          at(640);
          return {
            narrow,
            wide: full.offsetWidth > capped.offsetWidth,
            cap: capped.offsetWidth,
            height: tall.offsetHeight,
          };
        }
        if (id === "truncation") {
          const title = fields[0].querySelector("p");
          return {
            min: getComputedStyle(title.parentElement).minWidth,
            overflow: getComputedStyle(title).textOverflow,
            clipped: title.scrollWidth > title.clientWidth,
          };
        }
        return [359, 360, 639, 640].map((width) => {
          at(width);
          return fields.filter((el) => el.offsetTop === fields[0].offsetTop).length;
        });
      } finally {
        frame.style.removeProperty("width");
      }
    });
  }, id);
  const [loaded, loading] = dimensions;
  if (id === "flex-sizing") {
    for (const row of dimensions) {
      assert.ok(row.equal);
      assert.deepEqual(row.basis, ["0%", "auto"]);
      assert.equal(row.countWidth, 32);
    }
    assert.ok(loading.bar > 0);
    assert.ok(loading.autoEqual && !loaded.autoEqual);
  } else if (id === "width-limits") {
    for (const row of dimensions)
      assert.deepEqual(row, { narrow: true, wide: true, cap: 224, height: 80 });
  } else if (id === "truncation") {
    assert.deepEqual(loaded, { min: "0px", overflow: "ellipsis", clipped: true });
    assert.deepEqual(loading, { ...loaded, clipped: false });
  } else {
    for (const columns of dimensions) assert.deepEqual(columns, [1, 2, 2, 3]);
  }
}

async function checkCodeScroll(viewport) {
  const { inset, scrollable } = await viewport.evaluate((node) => {
    const frame = node.parentElement.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    node.scrollLeft = node.scrollWidth;
    const scrollable = node.scrollLeft > 0;
    node.scrollLeft = 0;
    return {
      inset: Math.min(box.left - frame.left, frame.right - box.right, frame.bottom - box.bottom),
      scrollable,
    };
  });
  assert.ok(inset >= 5, "Scrollbars have room inside the code frame");
  assert.ok(scrollable, "Long lines still scroll horizontally");
}

async function checkInlineLink(link) {
  const style = await link.evaluate((el) => {
    const { fontWeight, textDecorationLine } = getComputedStyle(el);
    return {
      fontWeight,
      textDecorationLine,
      surroundingWeight: getComputedStyle(el.parentElement).fontWeight,
    };
  });
  assert.equal(style.fontWeight, style.surroundingWeight);
  assert.equal(style.textDecorationLine, "underline");
}

async function checkInspectorScroll(page, preview) {
  const queue = preview.locator('[data-field="Queue"]');
  const pre = page.locator(".file pre.shiki");
  await pre.waitFor();
  const visible = () =>
    page.waitForFunction(() => {
      const editor = document.querySelector(".file pre");
      const first = editor.querySelector('[data-field="Queue"][data-inspected]');
      const last = editor.querySelector('[data-field="Queue"][data-inspected][data-end]');
      if (!first || !last) return false;
      const frame = editor.getBoundingClientRect();
      const header = document.querySelector("#nd-subnav").getBoundingClientRect();
      return (
        first.getBoundingClientRect().top >= Math.max(frame.top, header.bottom) &&
        last.getBoundingClientRect().bottom <= Math.min(frame.bottom, innerHeight)
      );
    });

  const position = () => pre.evaluate((el) => ({ page: scrollY, code: el.scrollTop }));
  const before = await position();
  const motion = await pre.evaluateHandle((editor) => {
    const result = { frames: 0, done: false };
    const count = () => result.frames++;
    editor.addEventListener("scroll", count);
    editor.addEventListener(
      "scrollend",
      () => {
        editor.removeEventListener("scroll", count);
        result.done = true;
      },
      { once: true },
    );
    return result;
  });
  await queue.hover();
  await page.waitForFunction((result) => result.done, motion);
  assert.ok(await motion.evaluate((result) => result.frames > 1), "The editor scrolls smoothly");
  await motion.dispose();
  await visible();
  const after = await position();
  assert.equal(after.page, before.page, "Hover only scrolls the editor");
  assert.ok(after.code > before.code, "The Mixed row reveals its JSX");
  await queue.click();
  assert.deepEqual(await position(), after, "Selecting visible code keeps it in place");
  await preview.locator('[data-field="Flex item"]').first().hover();
  await page.waitForFunction(
    (top) => document.querySelector(".file pre").scrollTop < top - 10,
    after.code,
  );
  await page.mouse.move(0, 0);
  await page.waitForFunction(
    (top) => Math.abs(document.querySelector(".file pre").scrollTop - top) <= 1,
    after.code,
  );
  await visible();
  assert.equal((await position()).page, after.page, "Restoring the pin keeps the page in place");
  await page.keyboard.press("Escape");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await pre.evaluate((el) => {
    el.scrollTop = 0;
  });
  await queue.click();
  assert.ok(
    Math.abs((await position()).code - after.code) <= 1,
    "Reduced motion reveals the code immediately",
  );
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "no-preference" });

  const viewport = page.viewportSize();
  await page.setViewportSize({ width: 320, height: 580 });
  await pre.evaluate((el) => {
    el.scrollTop = 0;
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  await queue.click();
  await visible();
  await page.setViewportSize(viewport);
}

async function examplePalette(page, action, card) {
  const palette = {};
  const activeLink = page.locator('#nd-sidebar a[data-active="true"]');
  const colors = (locator) =>
    locator.evaluate(async (el) => {
      // Theme changes transition the sidebar link and shadcn buttons.
      await Promise.all(el.getAnimations().map((animation) => animation.finished));
      const { color, backgroundColor, borderColor } = getComputedStyle(el);
      return { color, backgroundColor, borderColor };
    });
  for (const theme of ["dark", "light"]) {
    await page.locator("html." + theme).waitFor();
    const { color: primary, backgroundColor } = await colors(activeLink);
    if (theme === "light") {
      const themeIcon = page.getByRole("button", { name: "Toggle Theme" }).locator(".bg-fd-accent");
      assert.equal(backgroundColor, (await colors(themeIcon)).backgroundColor);
    }
    const mono = theme === "dark" ? "rgb(245, 245, 245)" : "rgb(34, 34, 37)";
    assert.equal(primary, mono, theme + " sidebar uses Mono");
    const button = await colors(action);
    assert.equal(button.backgroundColor, primary, theme + " action matches the active link");
    palette[theme] = { label: button.color, card: await colors(card) };
    await page.getByRole("button", { name: "Toggle Theme" }).click();
  }
  return palette;
}

async function checkGalleryLoad(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1746, height: 1080 } });
  // Hold the app scripts so the server-rendered gallery gets a paint before hydration.
  const scripts = Promise.withResolvers();
  await page.route(/\.js(\?|$)/, async (route) => {
    await scripts.promise;
    await route.continue();
  });
  await page.goto(new URL("/playground/gallery", url).href, { waitUntil: "commit" });
  const frames = page.locator(".gallery-item .frame");
  const overflow = () =>
    frames.evaluateAll((items) =>
      items
        .filter((frame) => {
          const box = frame.getBoundingClientRect();
          const stage = frame.parentElement.getBoundingClientRect();
          return (
            box.left < stage.left ||
            box.right > stage.right ||
            box.top < stage.top ||
            box.bottom > stage.bottom
          );
        })
        .map((frame) => frame.closest(".gallery-item").querySelector(":scope > h2").textContent),
    );
  await frames.last().waitFor();
  const count = await frames.count();
  assert.equal(
    await frames.locator('.sample[data-bones][aria-busy="true"]:visible').count(),
    count,
    "Every thumbnail shows its skeleton while app scripts load",
  );
  assert.deepEqual(await overflow(), [], "Thumbnails fit before hydration");
  scripts.resolve();
  const loaded = frames.locator('.sample[aria-busy="false"]:visible');
  await loaded.last().waitFor();
  assert.equal(await loaded.count(), count, "All examples load automatically");
  assert.deepEqual(await overflow(), [], "Thumbnails fit after hydration");
  const chart = page.locator(".sales-plot svg");
  const chartColor = () => chart.evaluate((el) => getComputedStyle(el).color);
  const original = await chartColor();
  await page.locator(".gallery-grid").getByRole("link", { name: "Sales overview" }).hover();
  assert.equal(await chartColor(), original, "Hovering the Gallery link preserves the chart color");
  await page.close();
}

async function checkColumnsDemo(browser, url) {
  const page = await browser.newPage();
  try {
    await page.goto(new URL("/examples#keep-table-columns-in-place", url).href);
    const demo = page.getByRole("group", { name: "Table columns" });
    const fixed = demo.getByRole("table", { name: "Fixed columns" });
    const seat = fixed.locator("tbody td").nth(1);
    const position = () => seat.evaluate((el) => el.getBoundingClientRect().left);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await demo.getByRole("button", { name: "Loading" }).click();
      await demo.locator('table[aria-busy="true"]').first().waitFor();
      assert.equal(await seat.evaluate((el) => getComputedStyle(el, "::before").content), '""');
      const left = await position();
      await demo.getByRole("button", { name: "Loaded" }).click();
      await fixed.getByRole("cell", { name: "0", exact: true }).waitFor();
      assert.ok(Math.abs((await position()) - left) <= 1, "The seats column stays in place");
      assert.ok(await demo.evaluate((el) => el.scrollWidth <= el.clientWidth));
    }
  } finally {
    await page.close();
  }
}

async function checkQueryDemo(browser, url) {
  const page = await browser.newPage();
  let details = Promise.withResolvers();
  await page.route("**/data/project-details.json", async (route) => {
    await details.promise;
    await route.continue();
  });
  try {
    await page.goto(new URL("/examples#use-tanstack-query", url).href, {
      waitUntil: "domcontentloaded",
    });
    await page.locator("#use-tanstack-query").waitFor();
    const demo = page.getByRole("region", { name: "Project overview" });
    const busy = demo.locator('[data-bones][aria-busy="true"]');
    const idle = demo.locator('[data-bones][aria-busy="false"]');
    await busy.getByText("Studio redesign").waitFor();
    const due = demo.locator('[data-field="Due date"]');
    assert.equal(await due.evaluate((el) => getComputedStyle(el, "::before").content), '""');
    details.resolve();
    await idle.getByText("On track").waitFor();

    details = Promise.withResolvers();
    await demo.getByRole("button", { name: "Refresh" }).click();
    await busy.getByText("On track").waitFor();
    assert.equal(await due.textContent(), "Mar 24, 2027");
    details.resolve();
    await idle.getByText("On track").waitFor();
  } finally {
    details.resolve();
    await page.close();
  }
}

async function check(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.setDefaultTimeout(10000);
  await page.goto(new URL("/playground/dashboard", url).href);
  await page.waitForFunction(
    () => parseInt(document.querySelector(".pane-title small")?.textContent) > 0,
  );
  await page.evaluate(() => document.fonts.ready);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const background = (item) => item.evaluate((el) => getComputedStyle(el).backgroundColor);
  const selectedDevice = page.locator('.devices [aria-pressed="true"]');
  const state = picker(page, "Loading state");
  const timeline = page.getByRole("slider", { name: "Loading timeline" });
  const preview = page.locator(".pane:last-child .sample");
  assert.deepEqual(await page.locator('[aria-label="View"] button').allTextContents(), [
    "Compare",
    "Code",
  ]);
  const cases = await page
    .locator('#nd-sidebar a[href^="/playground/"]:not([href="/playground/gallery"])')
    .evaluateAll((links) => links.map((a) => [a.pathname.split("/").pop(), a.textContent]));
  assert.ok(cases.length >= 29);
  const tailwind = {
    "flex-sizing": "24ch",
    "width-limits": "75%",
    truncation: "70%",
    "responsive-grid": "70%",
  };
  assert.deepEqual(
    cases.filter(([id]) => tailwind[id]).map(([id]) => id),
    Object.keys(tailwind),
  );
  for (const [id, title] of cases) {
    await page.locator(`#nd-sidebar a[href="/playground/${id}"]`).click();
    await page.waitForFunction(
      (title) => document.querySelector("h1")?.textContent === title,
      title,
    );
    assert.equal(await state.value(), "Loading", title);
    assert.equal(await page.locator(".source-panel").count(), 0);
    assert.equal(await page.locator(".sample").count(), 2);
    await button("Code").click();
    const component = await page.locator(".file code").textContent();
    assert.match(component, /^export function /, title);
    assert.equal(component.match(/export function /g).length, 1, title);
    assert.doesNotMatch(component, /data-(?:field|check)=/, title);
    assert.deepEqual(await page.locator(".source-panel button").allTextContents(), [
      "Component",
      "Setup",
    ]);
    assert.equal(await page.locator(".source-panel [role=combobox]").count(), 0);
    if (id === "flex-sizing") {
      await checkInlineLink(page.getByRole("link", { name: "Read the guide" }));
      await checkInspectorScroll(page, preview);
    }
    if (id === "stay-details") {
      const photo = preview.locator(".photo");
      await page.locator(".file pre.shiki").waitFor();
      await photo.hover();
      const line = page.locator(".file .line[data-inspected]").first();
      assert.match(await line.textContent(), /<Photo/);
      assert.equal(await line.evaluate((el) => getComputedStyle(el).boxShadow), "none");
      assert.ok(
        await photo.evaluate((el) => {
          const style = getComputedStyle(el);
          return (
            style.outlineStyle === "solid" &&
            parseFloat(style.outlineOffset) <= -parseFloat(style.outlineWidth)
          );
        }),
        "The full outline stays inside the clipped photo",
      );
      await photo.click();
      await page.mouse.move(0, 0);
      assert.equal(await button("Inspect Cover photo").getAttribute("aria-pressed"), "true");
      await button("Inspect Nightly rate").press("Enter");
      assert.equal(
        await preview.locator("[data-inspected]").getAttribute("data-field"),
        "Nightly rate",
      );
      await page.keyboard.press("Escape");
      assert.equal(await preview.locator("[data-inspected]").count(), 0);
      await button("Setup").click();
      await photo.click();
      assert.match(await line.textContent(), /<Photo/);
      await preview.locator('[data-field="Nightly rate"]').click();
      await page.waitForFunction(() => {
        const pre = document.querySelector(".file pre");
        const last = pre.querySelector('[data-field="Nightly rate"][data-end][data-inspected]');
        return last && last.getBoundingClientRect().bottom <= pre.getBoundingClientRect().bottom;
      });
      await page.keyboard.press("Escape");
      assert.equal(await preview.locator("[data-inspected]").count(), 0);
    }
    await button("Compare").click();
    // Test actual paint. Empty nodes alone are insufficient evidence that the selector works.
    const paint = await preview.evaluate((root) => {
      const elements = [...root.querySelectorAll("*")];
      const bars = elements.filter(
        (el) => getComputedStyle(el, "::before").content === '""' && el.matches(":empty"),
      );
      const blocks = elements.filter(
        (el) =>
          el.matches('[data-bone="block"]:empty') &&
          getComputedStyle(el).animationName === "bone-shimmer",
      );
      return {
        count: bars.length + blocks.length,
        controls: bars.filter((el) =>
          el.closest("button, input, select, textarea, [role=status], [data-bone=off]"),
        ).length,
      };
    });
    assert(paint.count > 0, `No bars or blocks in ${title}`);
    assert.equal(paint.controls, 0, title);
    if (tailwind[id]) await checkTailwind(page, id, tailwind[id]);
    if (id === "stay-details") {
      const save = page.locator(".pane:first-child").getByRole("button", { name: "Save stay" });
      await save.hover();
      assert.match(
        await background(save),
        /^rgb\(/,
        "The heart stays opaque over the photo on hover",
      );
      await save.click();
      await page.mouse.move(0, 0);
      assert.equal(await save.getAttribute("aria-pressed"), "true");
      assert.match(await background(save), /^rgb\(/, "The saved heart keeps its opaque background");
      await timeline.fill("600");
      assert.equal(await button("Jump to Details").getAttribute("aria-pressed"), "true");
      await button("Jump to Price").click();
      assert.equal(await timeline.inputValue(), "1200");
      assert.equal(await state.value(), "Partial");
      assert.match(await preview.textContent(), /\$284/);
      assert.equal(await preview.locator(".photo:empty").count(), 1);
      await timeline.fill("1800");
      assert.equal(await button("Jump to Photo").getAttribute("aria-pressed"), "true");
      assert.equal(await state.value(), "Loaded");
      await button("Jump to Loading").click();
    }
    if (id === "restaurant-availability") {
      await button("Jump to First table").click();
      const slot = preview.getByRole("button", { name: "Olive & Vine at 6:15 PM" });
      await slot.click();
      assert.equal(await preview.locator(".time-slot:empty").count(), 3);
      await button("Jump to All tables").click();
      assert.equal(await slot.getAttribute("aria-pressed"), "true");
      await button("Jump to Loading").click();
    }
    if (id === "storefront") {
      await button("Code").click();
      // Switching to a shorter snippet should keep the tabs under the pointer.
      const code = page.locator(".file pre.shiki");
      const position = () =>
        code.evaluate((pre) => ({
          page: window.scrollY,
          top: pre.getBoundingClientRect().top,
          height: pre.clientHeight,
          scroll: pre.scrollTop,
        }));
      await code.evaluate((pre) => {
        window.scrollTo(0, document.documentElement.scrollHeight);
        pre.scrollTop = 120;
      });
      const componentPosition = await position();
      assert.ok(componentPosition.scroll > 0);
      await button("Setup").click();
      assert.deepEqual(await position(), { ...componentPosition, scroll: 0 });
      await button("Component").click();
      assert.deepEqual(await position(), componentPosition);
      await button("Compare").click();
    }
    if (id === "dashboard" || id === "badges") {
      const selector = id === "dashboard" ? ".growth" : '[data-slot="badge"]';
      const [loaded, loading] = await page.locator(".sample").evaluateAll(
        (samples, selector) =>
          samples.map((sample) =>
            [...sample.querySelectorAll(selector)].map((badge) => ({
              height: badge.offsetHeight,
              background: getComputedStyle(badge).backgroundColor,
              padding: getComputedStyle(badge).padding,
            })),
          ),
        selector,
      );
      assert.ok(loaded.length > 0);
      assert.deepEqual(loading, loaded, title + " badge styles");
    }
    if (id === "account-preferences") {
      const digest = preview.getByRole("switch", { name: "Weekly digest" });
      assert.equal(await digest.getAttribute("aria-checked"), "true");
      await digest.click();
      assert.equal(await digest.getAttribute("aria-checked"), "false");
    }
    if (id === "team-members") {
      await button("Custom").click();
      await page.getByRole("slider", { name: "Custom width" }).fill("240");
      for (const phase of ["Loading", "Partial", "Loaded"]) {
        await state.choose(phase);
        const fits = await preview.evaluate((root) =>
          [...root.querySelectorAll("[data-check]")].every(
            (row) =>
              row.getBoundingClientRect().right <= root.getBoundingClientRect().right &&
              row.scrollWidth <= row.clientWidth,
          ),
        );
        assert.ok(fits, "Member badges fit at 240px during " + phase);
      }
      await state.choose("Loading");
      await button("Responsive").click();
    }
    if (id === "profile") {
      const avatar = preview.locator('[data-slot="avatar"]');
      for (const theme of ["Light", "Dark"]) {
        if (theme === "Dark") await button("Toggle Theme").click();
        await page.locator("html." + theme.toLowerCase()).waitFor();
        const themeIcon = button("Toggle Theme").locator(".bg-fd-accent");
        assert.equal(await background(selectedDevice), await background(themeIcon));
        const { surface, backing, overlap, height } = await avatar.evaluate((node) => {
          const card = node.closest(".profile");
          const cover = card.querySelector(".photo").getBoundingClientRect();
          const box = node.getBoundingClientRect();
          return {
            surface: getComputedStyle(card).backgroundColor,
            backing: getComputedStyle(node).backgroundColor,
            overlap: cover.bottom - box.top,
            height: box.height,
          };
        });
        assert.ok(overlap > 0 && overlap < height, "The avatar straddles the cover edge");
        assert.equal(backing, surface, theme + " avatar backing");
      }
      await button("Toggle Theme").click();
    }
    if (id === "social-feed") {
      await button("Tablet").click();
      const [loaded, loading] = await page
        .locator(".sample .example-card > p")
        .evaluateAll((captions) =>
          captions.map((caption) =>
            Math.round(caption.offsetHeight / parseFloat(getComputedStyle(caption).lineHeight)),
          ),
        );
      assert.equal(loading, 2, "The feed estimates two lines");
      assert.equal(loaded, 1, "A short caption releases the second line");
      await button("Responsive").click();
    }
    if (id === "width-limits") {
      await button("Code").click();
      assert.equal(await page.locator(".sample").count(), 1);
      const file = page.locator(".source-panel > .source .file");
      await file.locator(".bone-line").first().waitFor();
      assert.match(await file.locator(".bone-line").first().textContent(), /data-bone-width="75%"/);
      assert.equal(await file.locator("code").textContent(), component);
      for (const width of [320, 1360]) {
        await page.setViewportSize({ width, height: 860 });
        const { beside, wrapped, fits } = await page.evaluate(() => {
          const pre = document.querySelector(".file pre");
          const preview = document.querySelector(".stage").getBoundingClientRect();
          return {
            beside: pre.getBoundingClientRect().left >= preview.right,
            wrapped: pre.clientWidth === pre.scrollWidth,
            fits: document.documentElement.scrollWidth <= innerWidth,
          };
        });
        assert.deepEqual(
          { beside, wrapped, fits },
          { beside: width > 320, wrapped: true, fits: true },
        );
      }
      await button("Compare").click();
    }
    if (id === "article") {
      assert.equal(await preview.getAttribute("data-bone-reserve"), "true");
      await button("Code").click();
      await button("Setup").click();
      assert.match(await page.locator(".file code").textContent(), /data-bones data-bone-reserve/);
      await button("Compare").click();
      for (const [device, lines] of [
        ["Tablet", 3],
        ["Mobile", 5],
      ]) {
        await button(device).click();
        const sizes = await page.locator(".story").evaluateAll((articles) =>
          articles.map((article) => {
            const heading = article.querySelector("h2");
            const text = article.querySelector("p");
            const count = (node) =>
              Math.round(
                node.getBoundingClientRect().height / parseFloat(getComputedStyle(node).lineHeight),
              );
            return {
              heading: count(heading),
              text: count(text),
              byline: article.querySelector(".identity").offsetTop - heading.offsetTop,
              bars: parseFloat(getComputedStyle(heading, "::before").height) || 0,
            };
          }),
        );
        const [loaded, loading] = sizes;
        assert.equal(loading.heading, 2, device);
        assert.equal(loading.text, lines, device);
        assert.equal(loaded.heading, loading.heading, device);
        assert.equal(loaded.byline, loading.byline, device);
        assert.equal(loaded.bars, 0);
        assert.ok(loading.bars > 0);
      }
      await button("Responsive").click();
    }
    if (id === "typography") {
      const { actual, expected } = await preview.locator("h2").evaluate((title) => {
        const bar = getComputedStyle(title, "::before");
        const typed = CSS.supports(
          "inline-size",
          "attr(data-bone-width type(<length-percentage>))",
        );
        // Each rounded end of the mask spans twice the requested radius.
        return { actual: bar.maskSize, expected: typed ? ", 4px " : ", 8px " };
      });
      assert.ok(actual.includes(expected), actual);
      await button("Tablet").click();
      const paragraphs = await page
        .locator(".sample .example-card > p")
        .evaluateAll((nodes) =>
          nodes.map((p) => p.offsetHeight / parseFloat(getComputedStyle(p).lineHeight)),
        );
      assert.deepEqual(paragraphs, [3, 3], "The paragraph reserves three lines in both panes");
      await button("Responsive").click();
    }
    if (id === "unmarked-slots") {
      const titles = await preview
        .locator('[data-slot="card-title"]')
        .evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n, "::before").content));
      assert.deepEqual(titles, ["none", '""']);
    }
    if (id === "data-table") {
      const heights = await page
        .locator(".orders")
        .evaluateAll((tables) => tables.map((table) => table.offsetHeight));
      assert.equal(heights[0], heights[1], "Table row heights must stay stable");
    }
    if (id === "media") {
      // Hold the decode promise even when the reference pane warmed the cache.
      await page.evaluate(() => {
        const decode = HTMLImageElement.prototype.decode;
        const gate = new Promise((resolve) => {
          window.releaseImages = () => {
            HTMLImageElement.prototype.decode = decode;
            resolve();
          };
        });
        HTMLImageElement.prototype.decode = async function () {
          await decode.call(this);
          await gate;
        };
      });
      await state.choose("Loaded");
      assert.equal(await preview.getAttribute("aria-busy"), "false");
      const photos = preview.locator(".photo");
      assert.deepEqual(
        await photos.evaluateAll((nodes) =>
          nodes.map(
            (node) =>
              node.matches('[data-bones][aria-busy="true"]:empty') &&
              getComputedStyle(node).animationName === "bone-shimmer",
          ),
        ),
        [true, true, true],
      );
      await page.evaluate(() => window.releaseImages());
      for (const photo of await photos.all()) {
        await photo.locator("img").waitFor();
        assert.equal(await photo.getAttribute("aria-busy"), "false");
      }
      await state.choose("Loading");
    }
    if (id === "nested-requests") {
      await preview.getByText("Resolve members").click();
      assert.equal(await preview.locator("[data-bones]").getAttribute("aria-busy"), "false");
      assert.equal(await preview.getAttribute("aria-busy"), "true");
    }
    for (const phase of ["Partial", "Loaded", "Refreshing", "Empty", "Error"]) {
      await state.choose(phase);
      const busy = ["Partial", "Refreshing"].includes(phase);
      assert.equal(await preview.getAttribute("aria-busy"), String(busy), title + " " + phase);
      if (phase === "Loaded") {
        await preview
          .locator('[data-bone="block"][aria-busy="true"]')
          .first()
          .waitFor({ state: "detached" });
        assert.equal(await preview.locator("[data-bone=block]:empty").count(), 0, title);
      }
    }
    await state.choose("Loading");
  }

  await page.locator('#nd-sidebar a[href="/playground/dashboard"]').click();
  await page.getByRole("heading", { name: "Dashboard" }).waitFor();
  for (const width of [320, 390, 800, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const dimensions = await page.evaluate(() => ({
      sizes: [...document.querySelectorAll(".frame")].map((el) => [
        el.offsetWidth,
        el.offsetHeight,
      ]),
      overflow: document.documentElement.scrollWidth > innerWidth,
    }));
    assert.deepEqual(
      dimensions.sizes[0],
      dimensions.sizes[1],
      `Dashboard pane sizes at ${width}px`,
    );
    assert.equal(dimensions.overflow, false, `Page overflow at ${width}px`);
    // Scrub just inside each label's leading edge, including on narrow screens.
    const track = await timeline.boundingBox();
    for (const phase of ["Partial", "Loaded", "Loading"]) {
      const step = button("Jump to " + phase);
      const box = await step.boundingBox();
      await page.mouse.click(box.x + 6, track.y + track.height / 2);
      assert.equal(await step.getAttribute("aria-pressed"), "true", `${phase} at ${width}px`);
      assert.equal(await state.value(), phase);
    }
  }
  const report = page.getByRole("button", { name: /^Layout changes/ });
  assert.equal(await report.count(), 0);
  await page.setViewportSize({ width: 390, height: 844 });
  const hold = button("Hold to compare");
  await hold.focus();
  await page.keyboard.down("Space");
  assert.ok(await page.locator(".pane:first-child .sample").isVisible());
  assert.equal(await preview.isVisible(), false);
  await page.keyboard.up("Space");
  assert.ok(await preview.isVisible());
  await page.setViewportSize({ width: 1440, height: 900 });
  await button("Mobile").click();
  assert.equal(await preview.evaluate((el) => el.offsetWidth), 375);
  await button("Custom").click();
  await page.getByRole("slider", { name: "Custom width" }).fill("315");
  assert.equal(await preview.evaluate((el) => el.offsetWidth), 315);
  await button("Responsive").click();
  await state.choose("Loaded");
  const loadedLabel = page.locator(".pane-title").first().getByText("Loaded", { exact: true });
  const reference = await loadedLabel.boundingBox();
  assert.ok(reference);
  await button("Code").click();
  assert.equal(await page.locator(".sample").count(), 1);
  assert.equal(await report.count(), 0);
  assert.deepEqual(
    await loadedLabel.boundingBox(),
    reference,
    "Loaded stays in place across views",
  );
  await state.choose("Loading");
  const animation = () =>
    preview.locator(".plot").evaluate((el) => getComputedStyle(el).animationName);
  await button("Playground settings").click();
  const duration = picker(page, "Demo duration");
  await duration.choose("1 second");
  assert.equal(await duration.value(), "1 second");
  await button("Jump to Loaded").click();
  assert.equal(await button("Jump to Loaded").locator("small").textContent(), "0.7s");
  assert.equal(await page.locator(".timeline .clock").textContent(), "0.7 / 1.0s");
  await button("Jump to Loading").click();
  await button("Reset").click();
  assert.equal(await duration.value(), "2.4 seconds");
  await page.getByRole("combobox", { name: "Demo duration" }).click();
  await page.getByRole("listbox").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("listbox").waitFor({ state: "hidden" });
  assert.ok(await button("Reset").isVisible());
  await page.keyboard.press("Escape");
  await button("Reset").waitFor({ state: "hidden" });
  await picker(page, "Animation").choose("Pulse");
  assert.equal(await animation(), "bone-pulse");
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await animation(), "none");
  await button("Toggle Theme").click();
  const source = page.locator(".source-panel");
  await source.locator(".shiki").waitFor();
  assert.equal(
    await source.locator(".file").evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  assert.match(await source.locator(".file").textContent(), /function Dashboard/);
  assert.ok(
    await source
      .locator(".file .line")
      .first()
      .evaluate(
        (line) =>
          parseFloat(getComputedStyle(line).paddingLeft) >
          parseFloat(getComputedStyle(line, "::before").width),
      ),
    "Code clears the line numbers",
  );
  assert.equal(await state.value(), "Loading");
  const iconLeft = (name) =>
    button(name)
      .locator("svg")
      .evaluate((icon) => icon.getBoundingClientRect().left);
  const playLeft = await iconLeft("Play demo");
  assert.equal(await button("Play demo").textContent(), "");
  await button("Play demo").click();
  assert.equal(await iconLeft("Pause"), playLeft);
  await button("Pause").click();
  // Keep fractional frame positions while retaining 10 ms keyboard increments.
  await timeline.fill("808.25");
  assert.ok(Math.abs(Number(await timeline.inputValue()) - 808.25) < 0.01);
  await timeline.press("ArrowRight");
  assert.ok(Math.abs(Number(await timeline.inputValue()) - 818.25) < 0.01);
  assert.equal(await state.value(), "Partial");
  assert.equal(await iconLeft("Resume"), playLeft);
  await timeline.fill("1600");
  assert.equal(await state.value(), "Loaded");
  assert.equal(await iconLeft("Resume"), playLeft);
  await button("Resume").click();
  assert.equal(await iconLeft("Replay"), playLeft);
  assert.equal(await timeline.inputValue(), "2400");
  assert.equal(await state.value(), "Loaded");
  await button("Replay").click();
  await button("Pause").waitFor();
  assert.equal(await state.value(), "Loading");
  await button("Jump to Loaded").click();
  assert.ok(await button("Replay").isVisible());
  await state.choose("Error");
  await button("Try again").click();
  await button("Pause").waitFor();
  await page.locator('#nd-sidebar a[href="/playground/storefront"]').click();
  await button("Play demo").waitFor();
  assert.equal(await state.value(), "Loading");
  await page.keyboard.press("/");
  await page.waitForSelector('input[aria-label="Search examples"]:focus');
  await page.getByLabel("Search examples").fill("RTL");
  assert.equal(
    await page
      .locator('#nd-sidebar a[href^="/playground/"]:not([href="/playground/gallery"])')
      .count(),
    1,
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator('#nd-sidebar a[href="/playground/gallery"]').click();
  const gallery = page.locator(".gallery-grid");
  await gallery.waitFor();
  assert.equal(await gallery.locator(".gallery-item").count(), 1);
  await page.getByLabel("Search examples").clear();
  assert.equal(await gallery.locator(".gallery-item").count(), cases.length);
  const category = picker(page, "Gallery category");
  const skeletons = page.getByRole("switch", { name: "Show skeletons" });
  assert.equal(await skeletons.isChecked(), false);
  assert.equal(await gallery.locator('.sample[aria-busy="false"]').count(), cases.length);
  await skeletons.click();
  await category.choose("shadcn/ui");
  assert.equal(await gallery.locator(".gallery-item").count(), 8);
  const gap = () =>
    gallery
      .locator('[class~="bone:ms-1"]')
      .evaluate((el) => getComputedStyle(el, "::before").marginInlineStart);
  assert.equal(await gap(), "4px");
  const chart = gallery.locator('[aria-label="Loading revenue chart"]');
  assert.equal(await chart.locator('[data-bone="block"]').count(), 12);
  assert.equal(
    await chart
      .locator("div")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    "bone-shimmer",
  );
  const thumbnail = gallery.locator(".order-thumbnail .photo").first();
  assert.equal(
    await thumbnail.evaluate((el) => el.offsetHeight === el.offsetWidth && el.offsetWidth > 0),
    true,
  );
  await skeletons.click();
  assert.equal(await gap(), "0px");
  assert.equal(await gallery.locator('.sample[aria-busy="false"]').count(), 8);
  await gallery.getByRole("link", { name: "Team members" }).click();
  await page.getByRole("heading", { name: "Team members" }).waitFor();
  const nav = page.getByRole("navigation", { name: "Browse examples" });
  assert.match(await nav.textContent(), /1 \/ 8/);
  await nav.getByRole("link", { name: "Previous example" }).click();
  await page.waitForFunction(() =>
    document.querySelector(".example-nav")?.textContent.includes("8 / 8"),
  );
  assert.equal(
    await nav.getByRole("link", { name: "Next example" }).getAttribute("href"),
    "/playground/team-members",
  );
  await page.goBack();
  await page.getByRole("heading", { name: "Team members" }).waitFor();
  await button("Compare").click();
  const selected = await background(selectedDevice);
  assert.notEqual(selected, await background(button("Code")));
  assert.equal(await background(button("Compare")), selected);
  await button("Code").click();
  assert.equal(await background(button("Code")), selected);
  assert.equal(await background(button("Component")), selected);
  assert.match(await page.locator(".file code").textContent(), /function TeamMembers/);
  await button("Setup").click();
  assert.equal(await background(button("Setup")), selected);
  assert.notEqual(await background(button("Component")), selected);
  const setup = await page.locator(".file code").textContent();
  assert.match(setup, /<TeamMembers members=\{members.data\} access=\{access.data\}/);
  assert.equal(
    await page.getByRole("link", { name: "Set up TanStack Query" }).getAttribute("href"),
    "/examples#use-tanstack-query",
  );
  await page.goBack();
  await gallery.waitFor();
  assert.equal(await category.value(), "shadcn/ui");
  assert.equal(await skeletons.isChecked(), false);
  await page.setViewportSize({ width: 320, height: 760 });
  await category.choose("All categories");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await button("Open Sidebar").click();
  const sidebar = page.locator("#nd-sidebar-mobile");
  const search = sidebar.getByLabel("Search examples");
  await search.fill("no matching example");
  await sidebar.getByRole("button", { name: "Clear search" }).click();
  assert.equal(await search.inputValue(), "");
  assert.equal(await sidebar.locator('a[href^="/playground/"]').count(), cases.length + 1);
  await page.getByRole("link", { name: "Documentation", exact: true }).click();
  await page.waitForURL(new URL("/", url).href);
  await checkInlineLink(page.locator(".prose p a").first());
  const code = page.locator(".comparison-grid figure .fd-scroll-container");
  await checkCodeScroll(code);
  await page.setViewportSize({ width: 2048, height: 900 });
  await page.locator("#nd-sidebar").waitFor();
  const sidebarWidth = () => page.locator("#nd-sidebar").evaluate((el) => el.offsetWidth);
  const docsSidebar = await sidebarWidth();
  assert.ok(await page.locator("#nd-page").evaluate((el) => el.offsetWidth <= 900));
  await checkCodeScroll(code);
  const switchLink = page
    .locator("#nd-sidebar")
    .getByRole("link", { name: /^(Playground|Documentation)$/ });
  const linkTop = () => switchLink.evaluate((el) => el.getBoundingClientRect().top);
  const docsLinkTop = await linkTop();
  const docsPalette = await examplePalette(
    page,
    button("Show profile"),
    page.locator(".comparison-grid article"),
  );
  await switchLink.click();
  await gallery.waitFor();
  assert.equal(new URL(page.url()).pathname, "/playground/gallery");
  assert.equal(await sidebarWidth(), docsSidebar, "Navigation keeps its width on large screens");
  assert.equal(await linkTop(), docsLinkTop, "The link below search stays put across routes");
  const galleryPalette = await examplePalette(
    page,
    gallery.locator("button").filter({ hasText: "Delivery details" }),
    gallery.locator(".example-card").first(),
  );
  assert.deepEqual(galleryPalette, docsPalette, "Examples share card and action colors");
  await page.getByLabel("Search examples").fill("RTL");
  assert.equal(
    await linkTop(),
    docsLinkTop,
    "Hiding the shortcut while typing keeps the link in place",
  );
  assert.ok(await page.locator("html").evaluate((el) => el.classList.contains("dark")));
  assert.deepEqual(errors, []);
  console.log(
    `${browser.browserType().name()}: ${cases.length} examples, six states, responsive layout and controls passed`,
  );
}

const site = await serve();
try {
  for (const engine of [chromium, firefox, webkit]) {
    const browser = await engine.launch();
    try {
      await checkColumnsDemo(browser, site.url);
      await checkQueryDemo(browser, site.url);
      await checkGalleryLoad(browser, site.url);
      await check(browser, site.url);
    } finally {
      await browser.close();
    }
  }
} finally {
  await site.close();
}
