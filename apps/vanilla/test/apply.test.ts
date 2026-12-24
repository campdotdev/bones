import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { busy } from "../src/apply.ts";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

function region() {
  const article = document.createElement("article");
  article.setAttribute("data-bones", "");
  article.innerHTML = "<h2></h2><button>Follow</button>";
  return article;
}

test("fast responses populate fields without showing skeletons", async () => {
  const article = region();
  const done = busy(article);
  const fill = vi.fn();
  vi.advanceTimersByTime(100);
  await done(fill);
  vi.runAllTimers();
  expect(fill).toHaveBeenCalledOnce();
  expect(article.hasAttribute("aria-busy")).toBe(false);
});

test("holds empty fields until the minimum duration without disabling controls", async () => {
  const article = region();
  const done = busy(article);
  vi.advanceTimersByTime(199);
  expect(article.hasAttribute("aria-busy")).toBe(false);
  vi.advanceTimersByTime(1);
  expect(article.getAttribute("aria-busy")).toBe("true");
  expect(article.hasAttribute("inert")).toBe(false);
  const fill = vi.fn();
  const complete = done(fill);
  vi.advanceTimersByTime(399);
  expect(fill).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  await complete;
  expect(fill).toHaveBeenCalledOnce();
  expect(article.hasAttribute("aria-busy")).toBe(false);
});

test("a slow request can reveal its data immediately", async () => {
  const article = region();
  const done = busy(article);
  vi.advanceTimersByTime(1000);
  await done(() => {
    article.querySelector("h2")!.textContent = "Sasha";
  });
  expect(article.querySelector("h2")!.textContent).toBe("Sasha");
  expect(article.hasAttribute("aria-busy")).toBe(false);
});
