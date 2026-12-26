import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium, firefox, webkit } from "playwright";
import { picker } from "./select.mjs";
import { serve } from "./serve.mjs";
import { probe } from "./probe.mjs";

function summarize(examples) {
  const summary = {};
  for (const [name, rows] of Object.entries(examples)) {
    const defaults = rows.filter((row) => row.profile === "default" && row.phase === "Loading");
    const baseline = defaults.find((r) => r.width === 375);
    const automatic = rows.find((r) => r.profile === "automatic" && r.width === 375);
    const worst = defaults.reduce((prev, row) =>
      Math.abs(row.changes.Example?.[3] ?? 0) > Math.abs(prev.changes.Example?.[3] ?? 0)
        ? row
        : prev,
    );
    summary[name] = {
      fields: baseline.active.length,
      retained: baseline.active.filter((k) => automatic.active.includes(k)).length,
      extra: automatic.active.filter((k) => !baseline.active.includes(k)).length,
      heightDelta: worst.changes.Example?.[3] ?? 0,
      atWidth: worst.changes.Example ? worst.width : null,
      maxY: Math.max(
        0,
        ...defaults.flatMap((r) =>
          Object.values(r.changes)
            .filter(Array.isArray)
            .map((d) => Math.abs(d[1])),
        ),
      ),
    };
  }
  return summary;
}

async function checkViewports(page) {
  const sizes = [];
  for (const width of [320, 390, 768, 1360]) {
    await page.setViewportSize({ width, height: 900 });
    sizes.push(
      await page.evaluate(() => {
        const root = document.querySelector(".pane:last-child .sample");
        return {
          viewport: innerWidth,
          frame: root.clientWidth,
          pageOverflow: document.documentElement.scrollWidth - innerWidth,
          exampleOverflow: root.scrollWidth - root.clientWidth,
        };
      }),
    );
  }
  return sizes;
}

function validate({ examples, viewports }) {
  for (const [name, rows] of Object.entries(examples)) {
    const baseline = rows.find(
      (row) => row.phase === "Loading" && row.profile === "default" && row.width === 375,
    );
    assert.ok(baseline.active.length, name);
    for (const row of rows) {
      const label = [name, row.phase, row.profile, row.width].join(" ");
      if (row.profile === "automatic") continue;
      assert.deepEqual(row.collapsed, [], label);
      assert.deepEqual(row.overflow, [0, 0], label);
      if (row.phase === "Loading") {
        assert.deepEqual(row.active, baseline.active, label);
        if (row.profile === "default" && name === "Flex sizing") {
          // Auto-sized labels can change width, but equal columns and row heights must hold.
          assert.equal(row.changes.Example, undefined, label);
          for (const [key, delta] of Object.entries(row.changes)) {
            assert.ok(!key.startsWith("flex-1"), label + " " + key);
            assert.deepEqual([delta[1], delta[3]], [0, 0], label + " " + key);
          }
        }
        if (row.profile === "default" && name === "Flex and grid") {
          assert.equal(row.changes["Build status"], undefined, label);
        }
        if (
          row.profile === "default" &&
          [
            "Stay details",
            "Sales overview",
            "Product shelf",
            "Restaurant availability",
            "Team members",
            "Dashboard",
            "Article",
            "Data table",
            "Profile",
            "Cards",
            "Truncation",
            "Width limits",
            "Responsive grid",
          ].includes(name)
        ) {
          assert.deepEqual(row.changes, {}, label);
        }
      }
      if (row.phase === "Loaded" || row.phase === "Refreshing") {
        assert.deepEqual(row.changes, {}, label);
        assert.equal(row.active.length, name === "Nested requests" ? 1 : 0, label);
      }
    }
    for (const size of viewports[name]) {
      assert.equal(size.pageOverflow, 0, name + " at " + size.viewport);
      assert.equal(size.exampleOverflow, 0, name + " at " + size.viewport);
    }
  }
}

const widths = [240, 280, 314, 315, 320, 360, 375, 389, 390, 414, 480, 600, 768, 1024, 1280];

// Run all widths synchronously so the two panes always see the same React state.
function measure({ widths, phase, dense }) {
  const app = document.querySelector(".playground");
  const stage = app.querySelector(".stage");
  const [reference, live] = stage.querySelectorAll(".sample");
  const frames = [reference.parentElement, live.parentElement];
  const fields = [...live.querySelectorAll(":empty")];
  const label = (el) => el.dataset.check || el.dataset.slot || el.classList[0] || el.localName;
  function painted() {
    const active = [];
    const collapsed = [];
    for (const [i, field] of fields.entries()) {
      const block = field.dataset.bone === "block";
      const style = getComputedStyle(field, block ? null : "::before");
      if (!style.getPropertyValue("--bones-color")) continue;
      const key = label(field) + "#" + i + (block ? ":block" : ":text");
      if (!field.getClientRects().length) continue;
      if (
        field.offsetWidth &&
        field.offsetHeight &&
        (block ||
          (style.content === '""' && parseFloat(style.width) > 0 && parseFloat(style.height) > 0))
      )
        active.push(key);
      else collapsed.push(key);
    }
    return { active, collapsed };
  }
  function boxes(root) {
    const rect = root.getBoundingClientRect();
    const result = new Map([["Example", [0, 0, rect.width, rect.height]]]);
    for (const el of root.querySelectorAll("[data-check]")) {
      const r = el.getBoundingClientRect();
      if (r.width || r.height)
        result.set(el.dataset.check, [r.x - rect.x, r.y - rect.y, r.width, r.height]);
    }
    return result;
  }
  const rows = [];
  function scan(profile, sizes) {
    for (const width of sizes) {
      for (const frame of frames) frame.style.width = width + "px";
      const a = boxes(live),
        b = boxes(reference);
      if (a.get("Example")[2] !== width || b.get("Example")[2] !== width)
        throw Error("Unexpected frame width");
      const changes = {};
      for (const key of new Set([...a.keys(), ...b.keys()])) {
        if (!a.has(key) || !b.has(key)) changes[key] = a.has(key) ? "removed" : "added";
        else {
          const delta = b.get(key).map((n, i) => Math.round(n - a.get(key)[i]));
          if (delta.some(Boolean)) changes[key] = delta;
        }
      }
      const overflow = [live, reference].map((root) => root.scrollWidth - root.clientWidth);
      rows.push({ profile, phase, width, changes, overflow, ...painted() });
    }
  }
  const saved = [];
  function save(node, attr, value) {
    const before = node.getAttribute(attr);
    saved.push(() =>
      before === null ? node.removeAttribute(attr) : node.setAttribute(attr, before),
    );
    if (value === null) node.removeAttribute(attr);
    else node.setAttribute(attr, value);
  }
  try {
    const sizes =
      dense && phase === "Loading"
        ? [...Array.from({ length: 561 }, (_, i) => 240 + i), 1024, 1280]
        : widths;
    scan("default", sizes);
    if (phase === "Loading") {
      for (const frame of frames) save(frame, "dir", "rtl");
      scan("rtl", [280, 375, 768]);
      for (const frame of frames) frame.removeAttribute("dir");
      for (const root of [live, reference]) root.style.fontSize = "21px";
      scan("large", [280, 375, 768]);
      for (const root of [live, reference]) root.style.removeProperty("font-size");
      const root = document.documentElement;
      save(root, "class", "dark");
      stage.style.setProperty("--bone-base", "#6a74bf");
      scan("dark-tint", [280, 375, 768]);
      stage.style.removeProperty("--bone-base");
      root.className = "light";
      // Keep the same HTML, layout rules, and request boundaries. Remove field hints
      // and inherited sizing overrides from both the reference and the pending pane.
      const reset = document.createElement("style");
      reset.textContent =
        ".sample,.sample * {--bone-lines:initial!important;--bone-width:initial!important}";
      document.head.append(reset);
      saved.push(() => reset.remove());
      for (const attr of [
        "data-bone",
        "data-bone-width",
        "data-bone-radius",
        "data-bone-lines",
        "data-bone-reserve",
      ]) {
        for (const el of stage.querySelectorAll("[" + attr + "]")) save(el, attr, null);
      }
      scan("automatic", widths);
    }
  } finally {
    for (const undo of saved.reverse()) undo();
    for (const frame of frames) frame.style.removeProperty("width");
  }
  return rows;
}

async function run(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto(new URL("/playground/dashboard", url).href);
  await page.waitForFunction(
    () => parseInt(document.querySelector(".pane-title small")?.textContent) > 0,
  );
  await page.evaluate(() => document.fonts.ready);
  const state = picker(page, "Loading state");
  const cases = await page
    .locator('#nd-sidebar a[href^="/playground/"]:not([href="/playground/gallery"])')
    .evaluateAll((links) => links.map((a) => [a.pathname.split("/").pop(), a.textContent]));
  assert(cases.length >= 25);
  const examples = {},
    viewports = {};
  for (const [id, title] of cases) {
    await page.locator(`#nd-sidebar a[href="/playground/${id}"]`).click();
    await page.waitForFunction(
      (title) => document.querySelector("h1")?.textContent === title,
      title,
    );
    const rows = [];
    for (const phase of ["Loading", "Partial", "Loaded", "Refreshing"]) {
      if (phase !== "Loading") await state.choose(phase);
      assert.equal(await state.value(), phase, title);
      await page
        .locator('.sample [data-bone="block"][aria-busy="true"]')
        .first()
        .waitFor({ state: "detached" });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map((img) =>
            img.decode().catch((error) => {
              if (img.isConnected) throw error;
            }),
          ),
        );
      });
      rows.push(
        ...(await page.evaluate(measure, {
          widths,
          phase,
          dense: process.env.STRESS_DENSE === "1",
        })),
      );
    }
    examples[title] = rows;
    await state.choose("Loading");
    // The closing menu can still occupy its desktop position during the first mobile measurement.
    await page.locator('[data-slot="select-content"]:visible').waitFor({ state: "hidden" });
    viewports[title] = await checkViewports(page);
  }
  assert.deepEqual(errors, []);
  return {
    viewports,
    summary: summarize(examples),
    probes: await probe(browser),
    version: browser.version(),
    typedAttr: await page.evaluate(() =>
      CSS.supports("width", "attr(data-size type(<length-percentage>))"),
    ),
    examples,
  };
}

const failures = [];
const output = process.env.AUDIT_OUTPUT || "test-results/stress";
await mkdir(output, { recursive: true });
const site = await serve();
try {
  for (const engine of [chromium, firefox, webkit]) {
    const browser = await engine.launch();
    try {
      const data = await run(browser, site.url);
      const rows = Object.values(data.examples).flat();
      await writeFile(output + "/" + engine.name() + ".json", JSON.stringify(data));
      console.table(data.summary);
      console.log(
        engine.name(),
        browser.version(),
        rows.length,
        "comparisons",
        rows.filter((r) => r.collapsed.length).length,
        "with collapsed fields",
      );
      validate(data);
    } catch (error) {
      failures.push(new Error(engine.name(), { cause: error }));
    } finally {
      await browser.close();
    }
  }
} finally {
  await site.close();
}
if (failures.length) throw new AggregateError(failures, "Stress checks failed");
