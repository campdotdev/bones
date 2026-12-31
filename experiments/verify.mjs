import assert from "node:assert/strict";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { chromium, firefox, webkit } from "playwright";
import { capture, measure, checkFields, pixels, shifts } from "./measure.mjs";

// Firefox keeps document.fonts.ready pending until the SSR stream closes.
// These fixtures only use system fonts and must be captured before that.
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY = "1";
let sequence = 0;
const waitForRequest = (gate) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Request never reached SQLite fixture")), 8000);
    gate.requested.then(() => {
      clearTimeout(timer);
      resolve();
    });
  });
async function state(panel, busy) {
  await panel
    .page()
    .locator('[data-panel][aria-busy="' + busy + '"]')
    .waitFor();
  return measure(panel);
}

export async function verify(urls, hold, releaseAll) {
  const routes = {
    next: urls.next + "/",
    nextQuery: urls.next + "/query",
    astro: urls.astro + "/",
    astroQuery: urls.astro + "/query",
    kit: urls.kit + "/",
    plain: urls.static + "/plain",
    htmx: urls.static + "/htmx",
  };
  const results = [];
  mkdirSync("test-results", { recursive: true });
  for (const engine of [webkit, chromium, firefox]) {
    if (process.env.ENGINE && engine.name() !== process.env.ENGINE) continue;
    const browser = await engine.launch();
    const name = engine.name();
    console.log(name, browser.version());
    async function test(site, mode, width, fn) {
      const run = "case" + ++sequence;
      const compact = width === 320;
      const page = await browser.newPage({
        viewport: { width, height: 840 },
        colorScheme: compact ? "dark" : "light",
        reducedMotion: compact ? "reduce" : "no-preference",
        javaScriptEnabled: site !== "html",
      });
      page.setDefaultTimeout(8000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (msg) => {
        if (msg.type() === "error" && /hydrat|mismatch/i.test(msg.text())) errors.push(msg.text());
      });
      const row = { name, version: browser.version(), site, mode, width };
      const path = "test-results/" + [name, site, mode, width].join("-");
      try {
        Object.assign(row, await fn(page, run, path));
        assert.deepEqual(errors, []);
        row.pass = true;
        rmSync(path + "-failure.png", { force: true });
      } catch (e) {
        row.pass = false;
        row.error = e.message.slice(0, 500);
        console.error(name, site, mode, width, e.stack?.slice(0, 650), errors);
        await page.screenshot({ path: path + "-failure.png", timeout: 2000 }).catch(() => {});
        process.exitCode = 1;
      } finally {
        releaseAll();
        await page.close();
        results.push(row);
        writeFileSync("test-results/results.json", JSON.stringify(results, null, 2));
      }
    }
    try {
      for (const [site, url] of Object.entries(routes)) {
        if (process.env.SITE && site !== process.env.SITE) continue;
        for (const [mode, width] of [
          ["normal", 320],
          ["normal", 960],
          ["rtl", 320],
          ["long", 320],
          ["empty", 375],
          ["error", 375],
        ]) {
          await test(site, mode, width, async (page, run, path) => {
            const gate = hold(run);
            await page.goto(url + "?run=" + run, { waitUntil: "commit" });
            await waitForRequest(gate);
            const panel = page.locator("[data-panel]");
            if (mode === "rtl") await page.evaluate(() => (document.documentElement.dir = "rtl"));
            const before = await state(panel, true);
            assert.equal(before.fields.length, 4);
            checkFields(before, 4, width === 320 ? "none" : "bone-shimmer");
            assert.equal(await panel.locator("strong").textContent(), "Open seats");
            if (mode === "normal") await pixels(panel, before, path + "-pending.png", true);
            if (mode === "long" || mode === "rtl") await capture(panel, path + "-pending.png");
            gate.release(mode);
            const after = await state(panel, false);
            checkFields(after, 0);
            if (mode === "long" || mode === "rtl") await capture(panel, path + "-loaded.png");
            const values = after.fields.map((f) => f.value);
            const interactive = ["nextQuery", "astroQuery", "plain", "htmx"].includes(site);
            if (mode === "error" || mode === "empty") {
              assert.equal(
                await panel.locator("[role=status]").textContent(),
                mode === "error" ? "Request failed" : "No member",
              );
              assert.deepEqual(values, ["", "", "", ""]);
              if (mode === "error" && interactive) {
                const again = hold(run);
                await page.locator("button").first().click();
                await waitForRequest(again);
                checkFields(await state(panel, true), 4);
                again.release();
                assert.equal((await state(panel, false)).fields[1].value, "Ari Park");
              }
              return;
            }
            assert.equal(
              values[1],
              { normal: "Ari Park", rtl: "نور إبراهيم", long: "Maximilian von Westermann" }[mode],
            );
            const delta = shifts(before, after);
            if (mode === "normal") {
              assert.deepEqual(values, ["AP", "Ari Park", "Design systems lead in Seoul.", "0"]);
              await pixels(panel, after, path + "-loaded.png", false);
              assert.ok(delta.maxEdge <= 1 && Math.abs(delta.height) <= 1, JSON.stringify(delta));
              if (interactive) {
                const refresh = hold(run);
                await page.locator("button").first().click();
                await waitForRequest(refresh);
                const cached = await state(panel, true);
                checkFields(cached, 0);
                assert.deepEqual(
                  cached.fields.map((f) => f.value),
                  values,
                );
                refresh.release("other");
                assert.equal((await state(panel, false)).fields[1].value, "Lena Ortiz");
              }
            }
            return { ...delta, cardHeight: after.height };
          });
        }
        console.log(name, site, "finished");
      }
      if (process.env.SITE) continue;
      for (const width of [320, 960]) {
        for (const layout of ["fixed", "auto"])
          await test("team", layout, width, async (page, run, path) => {
            const list = hold(run, "list");
            const summary = hold(run, "total");
            const requests = [];
            page.on("request", (request) => {
              if (request.url().includes("/api/total")) requests.push(request.url());
            });
            const navigation = page.goto(urls.next + "/team?run=" + run);
            await waitForRequest(summary);
            summary.release();
            const response = await navigation;
            assert.match(await response.text(), /data-field="total">22<\/span>/);
            await waitForRequest(list);
            const panel = page.locator("[data-panel]");
            // Reproduce the browser's default column widths without the two utilities.
            if (layout === "auto")
              await page.addStyleTag({
                content: "table{table-layout:auto!important}th{width:auto!important}",
              });
            assert.equal(
              await panel.locator("table").evaluate((el) => getComputedStyle(el).tableLayout),
              layout,
            );
            const before = await state(panel, true);
            assert.equal(before.fields[0].value, "22");
            checkFields(before, 6);
            await pixels(panel, before, path + "-pending.png", true);
            list.release();
            const after = await state(panel, false);
            assert.deepEqual(
              after.fields.map((f) => f.value),
              ["22", "Ari Park", "0", "Lena Ortiz", "8", "Mina Rao", "3"],
            );
            checkFields(after, 0);
            await pixels(panel, after, path + "-loaded.png", false);
            const delta = shifts(before, after);
            if (layout === "fixed")
              assert.ok(delta.maxEdge <= 1 && Math.abs(delta.height) <= 1, JSON.stringify(delta));
            const failed = hold(run, "list");
            await page.locator("button").click();
            await waitForRequest(failed);
            checkFields(await state(panel, true), 0);
            failed.release("error");
            assert.deepEqual(
              (await state(panel, false)).fields.map((f) => f.value),
              after.fields.map((f) => f.value),
            );
            assert.equal(await panel.locator("[role=status]").textContent(), "Request failed");
            assert.deepEqual(requests, []);
            return { ...delta, columnShift: after.fields[2].x - before.fields[2].x };
          });
      }
      for (const local of [true, false]) {
        await test("shadow", local ? "local" : "outside", 375, async (page, run) => {
          const gate = hold(run);
          await page.goto(urls.static + "/shadow?run=" + run + (local ? "&local" : ""));
          await waitForRequest(gate);
          const panel = page.locator("[data-panel]");
          const before = await state(panel, true);
          checkFields(before, local ? 2 : 0);
          gate.release();
          const after = await state(panel, false);
          checkFields(after, 0);
          assert.equal(after.fields[0].value, "Ari Park");
          return { height: after.height - before.height };
        });
      }

      for (const [mode, count] of [
        ["normal", 3],
        ["empty", 0],
        ["short", 1],
        ["long", 5],
        ["error", 0],
      ]) {
        await test("vue", mode, 320, async (page, run, path) => {
          const list = hold(run, "list");
          const total = hold(run, "total");
          await page.goto(urls.static + "/vue?run=" + run);
          await Promise.all([waitForRequest(total), waitForRequest(list)]);
          const panel = page.locator("[data-panel]");
          const before = await state(panel, true);
          checkFields(before, 7, "none");
          if (mode === "normal") await capture(panel, path + "-pending.png");
          if (mode === "short") {
            list.release(mode);
            checkFields(await state(panel, false), 1);
            total.release();
          } else {
            total.release();
            await page.locator("footer[aria-busy=false]").waitFor();
            checkFields(await state(panel, true), 6);
            list.release(mode);
          }
          await page.locator("footer[aria-busy=false]").waitFor();
          const after = await state(panel, false);
          checkFields(after, 0);
          assert.equal(await panel.locator("[data-row]").count(), count);
          assert.equal(after.fields.at(-1).value, "22");
          if (mode === "normal") {
            assert.equal(after.height, before.height);
            await capture(panel, path + "-loaded.png");
            const update = hold(run, "list");
            await page.locator("button").click();
            await waitForRequest(update);
            checkFields(await state(panel, true), 0);
            update.release("short");
            assert.equal((await state(panel, false)).fields.length, 3);
          }
          if (mode === "error" || mode === "empty")
            assert.equal(
              await panel.locator("[role=status]").textContent(),
              mode === "error" ? "Request failed" : "No members",
            );
          return { height: after.height - before.height };
        });
      }
      for (const mode of ["normal", "long", "rtl"]) {
        await test("reserved", mode, 320, async (page, run, path) => {
          const gate = hold(run);
          await page.goto(urls.static + "/plain?reserve&run=" + run);
          await waitForRequest(gate);
          if (mode === "rtl") await page.evaluate(() => (document.documentElement.dir = "rtl"));
          const panel = page.locator("[data-panel]");
          const before = await state(panel, true);
          checkFields(before, 4);
          await capture(panel, path + "-pending.png");
          gate.release(mode);
          const after = await state(panel, false);
          checkFields(after, 0);
          await capture(panel, path + "-loaded.png");
          const delta = shifts(before, after);
          assert.equal(delta.height, 0);
          return { ...delta, cardHeight: after.height };
        });
      }
      await test("plain", "superseded", 375, async (page, run) => {
        const slow = hold(run);
        const fast = hold("other");
        await page.goto(urls.static + "/plain?run=" + run);
        await waitForRequest(slow);
        const aborted = page.waitForEvent("requestfailed", (req) =>
          req.url().includes("/api/profile?run=" + run),
        );
        await page.locator("#other").click();
        await Promise.all([waitForRequest(fast), aborted]);
        const panel = page.locator("[data-panel]");
        checkFields(await state(panel, true), 4);
        fast.release("other");
        assert.equal((await state(panel, false)).fields[1].value, "Lena Ortiz");
        slow.release();
      });
      await test("kit", "navigation", 375, async (page) => {
        await page.goto(urls.kit + "/?run=fast");
        const panel = page.locator("[data-panel]");
        await state(panel, false);
        const gate = hold("other");
        await page.evaluate(() => (window.originalDocument = true));
        await page.locator("a").click();
        await waitForRequest(gate);
        checkFields(await state(panel, true), 4);
        gate.release("other");
        assert.equal((await state(panel, false)).fields[1].value, "Lena Ortiz");
        assert.ok(await page.evaluate(() => window.originalDocument));
      });
      await test("html", "no-js", 375, async (page) => {
        await page.goto(urls.static + "/plain");
        const panel = page.locator("[data-panel]");
        checkFields(await state(panel, true), 4);
        await page.goto(urls.static + "/html?run=fast");
        const result = await state(panel, false);
        checkFields(result, 0);
        assert.equal(result.fields[1].value, "Ari Park");
      });
    } finally {
      await browser.close();
    }
  }
  assert.ok(results.length, "No matching scenarios");
  console.log(results.filter((r) => r.pass).length, "passed of", results.length);
}
