import { afterEach, expect, test } from "vite-plus/test";
import { expectColor } from "./expect-color.ts";
import "../../src/css/bones.css";

afterEach(() => {
  document.body.replaceChildren();
});

function mount(content: string) {
  document.body.innerHTML = `<article data-bones aria-busy="true" style="width:320px;font:16px/24px sans-serif">${content}</article>`;
  return document.querySelector("article")!;
}

function bar(element: Element) {
  return getComputedStyle(element, "::before");
}

test("only a busy, opted-in region paints, including a standalone field", () => {
  document.body.innerHTML = `<span data-bones aria-busy="true"></span><span aria-busy="true"></span><span data-bones></span><span data-bones aria-busy="false"></span>`;
  const [field, ...others] = document.querySelectorAll("span");
  expect(field.offsetWidth).toBeGreaterThan(0);
  for (const other of others) expect(other.offsetWidth).toBe(0);
  field.removeAttribute("data-bones");
  expect(field.offsetWidth).toBe(0);
});

test("a field reveals its value immediately, including zero, and stays visible during refresh", () => {
  const root = mount('<h2 style="color: tomato"></h2><span></span>');
  const [title, count] = root.children;
  expect(bar(title).content).toBe('""');
  title.textContent = "Available";
  expect(bar(title).content).toBe("none");
  expect(getComputedStyle(title).color).toBe("rgb(255, 99, 71)");
  expect(bar(count).content).toBe('""');
  count.textContent = "0";
  root.ariaBusy = "false";
  root.ariaBusy = "true";
  expect(bar(count).content).toBe("none");
  count.textContent = "";
  expect(bar(count).content).toBe('""');
  root.removeAttribute("aria-busy");
  expect(bar(count).content).toBe("none");
});

test("only empty text fields and explicitly marked custom fields get bars", () => {
  const root = mount(`<h1></h1><h2></h2><h3></h3><h4></h4><h5></h5><h6></h6>
    <span><!-- comment --></span><p></p><dd></dd><time></time><div data-bone="text"></div>`);
  for (const field of root.children) expect(bar(field).content).toBe('""');
  root.innerHTML = `<span> </span><span data-bone="text">known</span><div></div><ul></ul>
    <p>Price: <sup>$</sup>129</p><img alt=""><input><button><span></span></button>
    <div role="status"><span></span></div><span aria-hidden="true"></span>
    <span data-bone="off"></span><div data-bone="off"><span></span></div>`;
  for (const field of root.querySelectorAll("*"))
    expect(bar(field).content, field.outerHTML).not.toBe('""');
  const button = root.querySelector("button")!;
  button.focus();
  expect(document.activeElement).toBe(button);
});

test("opting out on a region or ancestor excludes the entire subtree", () => {
  const root = mount('<span></span><div data-bones aria-busy="true"><span></span></div>');
  root.dataset.bone = "off";
  for (const field of root.querySelectorAll("span")) expect(bar(field).content).toBe("none");
  delete root.dataset.bone;
  for (const field of root.querySelectorAll("span")) expect(bar(field).content).toBe('""');
});

test("each nested region follows its own busy state", () => {
  const root = mount(`<span></span><section data-bones><span></span></section>`);
  const [outer, inner] = root.querySelectorAll("span");
  expect(bar(outer).content).toBe('""');
  expect(bar(inner).content).toBe("none");
  inner.parentElement!.ariaBusy = "true";
  root.ariaBusy = "false";
  expect(bar(outer).content).toBe("none");
  expect(bar(inner).content).toBe('""');
});

test("a heading keeps its width, position and alignment, even with a custom bar width", () => {
  const root = mount('<h2 style="position:sticky;text-align:center;--bone-width:50%"></h2>');
  const title = root.querySelector("h2")!;
  expect(title.offsetWidth).toBe(320);
  expect(getComputedStyle(title).position).toBe("sticky");
  expect(getComputedStyle(title).textAlign).toBe("center");
  expect(bar(title).width).toBe("160px");
  title.style.setProperty("--bone-width", "800px");
  expect(bar(title).width).toBe("320px");
});

test("an in-flow inline bar respects percentage padding and stays inside a flex badge", () => {
  const root = mount(
    `<div style="display:flex"><span style="padding:5%;--bone-width:48px"></span></div>`,
  );
  const pill = root.querySelector("span")!;
  expect(pill.offsetWidth).toBe(80);
  expect(pill.offsetHeight).toBe(56);
  expect(bar(pill).width).toBe("48px");
  expect(parseFloat(bar(pill).height)).toBeLessThan(24);
});

test("paragraphs reserve one line per row with no lookup table or host size override", () => {
  const root = mount('<p style="margin:0;--bone-width:75%"></p>');
  const p = root.querySelector("p")!;
  expect(p.offsetHeight).toBe(24);
  for (const count of [3, 12]) {
    p.style.setProperty("--bone-lines", String(count));
    expect(p.offsetHeight).toBe(count * 24);
    expect(bar(p).width).toBe("240px");
    expect(p.offsetWidth).toBe(320);
  }
  p.textContent = "One line";
  expect(p.offsetHeight).toBe(24);
});

test("a block paints its own shape only until a child arrives", () => {
  const root = mount(
    `<div data-bone="block" style="width:64px;aspect-ratio:1;border-radius:50%;--bone-animation:none"></div>`,
  );
  const box = root.querySelector("div")!;
  expect(box.offsetHeight).toBe(64);
  expect(getComputedStyle(box).borderRadius).toBe("50%");
  expectColor(getComputedStyle(box).backgroundColor, [0, 0, 0, 0.15]);
  expect(bar(box).content).toBe("none");
  const img = new Image(64, 64);
  box.append(img);
  expect(getComputedStyle(box).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  expect(getComputedStyle(img).objectPosition).toBe("50% 50%");
  expect(getComputedStyle(img).visibility).toBe("visible");
});

test("bars inherit local color, theme overrides, and motion settings", () => {
  const root = mount(`<span style="color:rgb(10, 120, 30);--bone-animation:none"></span>
    <section style="--bone-animation:bone-pulse;--bone-duration:3s"><p></p><div data-bone="block"></div></section>
    <h2></h2>`);
  const field = root.querySelector("span")!;
  expectColor(bar(field).backgroundColor, [10, 120, 30, 0.15]);
  root.style.setProperty("--bone-base", "red");
  expectColor(bar(field).backgroundColor, [255, 0, 0, 1]);
  expect(bar(field).animationName).toBe("none");
  for (const target of [
    bar(root.querySelector("p")!),
    getComputedStyle(root.querySelector("div")!),
  ]) {
    expect(target.animationName).toBe("bone-pulse");
    expect(target.animationDuration).toBe("3s");
  }
  expect(bar(root.querySelector("h2")!).animationName).toBe("bone-shimmer");
});
