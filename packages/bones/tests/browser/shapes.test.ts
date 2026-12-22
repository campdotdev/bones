import { afterEach, expect, test } from "vite-plus/test";
import { expectColor } from "./expect-color.ts";
import "../../src/css/bones.css";
import stylesheet from "../../src/css/bones.css?inline";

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
  expect(bar(pill).height).toBe("24px");
});

test("percentage bars give shrink-to-fit fields an intrinsic width", () => {
  const root = mount(`<span style="display:inline-flex;width:fit-content;--bone-width:50%"></span>
    <span style="display:inline-flex" data-bone-width="50%"></span>
    <div style="display:flex"><p></p><span data-bone-lines="2"></span></div>`);
  const [variable, attribute] = root.querySelectorAll("span");
  for (const field of root.querySelectorAll("span,p")) {
    expect(parseFloat(bar(field).width)).toBeGreaterThan(0);
  }
  expect(parseFloat(bar(variable).width)).toBeCloseTo(
    variable.getBoundingClientRect().width / 2,
    1,
  );
  if (CSS.supports("inline-size", "attr(data-bone-width type(<length-percentage>))"))
    expect(parseFloat(bar(attribute).width)).toBeCloseTo(parseFloat(bar(variable).width), 1);
});

test("intrinsic sizes still yield to narrow flex and grid tracks", () => {
  const root = mount(`<div style="display:flex;width:100px">
      <div style="display:flex;width:50px"><span data-bone-lines="2"></span></div>
      <div style="display:flex;width:50px"><span></span></div>
    </div>
    <div style="display:grid;grid-template-columns:40px 30px">
      <span></span><p style="--bone-width:50%"></p>
    </div>`);
  const fields = root.querySelectorAll("span,p");
  expect(Array.from(fields, (field) => bar(field).width)).toEqual(["50px", "50px", "40px", "15px"]);
  expect(bar(fields[0]).height).toBe("48px");
});

for (const order of ["utilities first", "Bones first"]) {
  test(`layered utilities control sizing and display with ${order}`, () => {
    // A fresh shadow root gives each import order an independent layer list.
    const host = document.createElement("div");
    document.body.append(host);
    const root = host.attachShadow({ mode: "open" });
    const utilities = `@layer theme, base, components, utilities;
      @layer utilities {
        .floor { min-width: 32px }
        .hidden { display: none }
        .tall { min-height: 96px }
      }`;
    const sheets = order === "Bones first" ? [stylesheet, utilities] : [utilities, stylesheet];
    root.innerHTML = `<style>${sheets.join("\n")}</style>
      <section data-bones aria-busy="true" style="font:16px/24px Arial">
        <div style="display:flex;gap:8px;width:136px">
          <p class="floor" style="flex:1;margin:0"></p>
          <span style="flex:auto;--bone-width:160px"></span>
        </div>
        <p class="hidden" data-bone-lines="2" data-bone-reserve></p>
        <p class="tall" data-bone-lines="2" data-bone-reserve></p>
      </section>`;
    const [first, hidden, tall] = root.querySelectorAll("p");
    expect(bar(first).width).toBe("32px");
    expect(bar(root.querySelector("span")!).width).toBe("96px");
    expect(hidden.offsetHeight).toBe(0);
    expect(tall.offsetHeight).toBe(96);
    for (const field of [first, hidden, tall]) field.textContent = "OK";
    expect(getComputedStyle(first).minWidth).toBe("32px");
    expect(hidden.offsetHeight).toBe(0);
    expect(tall.offsetHeight).toBe(96);
  });
}

test("a thin bar takes up one line inside flex and grid badges", () => {
  const root = mount(`<div style="display:flex;align-items:center">
    <span style="display:inline-flex;align-items:center"></span>
    <span style="display:inline-grid;place-items:center"></span>
  </div>`);
  for (const badge of root.querySelectorAll("span")) {
    badge.style.padding = "2px 8px";
    badge.style.border = "1px solid";
    badge.style.font = "12px/16px sans-serif";
    const loading = badge.getBoundingClientRect().height;
    expect(bar(badge).height).toBe("16px");
    expect(bar(badge).maskImage).toContain("gradient");
    badge.textContent = "Design";
    expect(badge.offsetHeight).toBe(22);
    expect(loading).toBeCloseTo(badge.getBoundingClientRect().height, 1);
  }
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
  const surface = document.createElement("div");
  surface.style.backgroundColor = "Canvas";
  root.append(surface);
  expect(getComputedStyle(box).backgroundColor).toBe(getComputedStyle(surface).backgroundColor);
  expect(getComputedStyle(box).backgroundImage).toContain("linear-gradient");
  expect(bar(box).content).toBe("none");
  const img = new Image(64, 64);
  box.append(img);
  expect(getComputedStyle(box).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  expect(getComputedStyle(box).backgroundImage).toBe("none");
  expect(getComputedStyle(img).objectPosition).toBe("50% 50%");
  expect(getComputedStyle(img).visibility).toBe("visible");
});

test("only blocks back translucent fills with the surface, including during pulse", () => {
  const root = mount(`<div data-bone="block"></div><span style="--bone-animation:none"></span>`);
  root.style.setProperty("--bone-surface", "rgb(39, 42, 53)");
  root.style.setProperty("--bone-base", "rgb(20 80 160 / 40%)");
  const box = root.querySelector("div")!;
  const style = getComputedStyle(box);
  expectColor(bar(root.querySelector("span")!).backgroundColor, [20, 80, 160, 0.4]);
  for (const animation of ["bone-shimmer", "bone-pulse", "none"]) {
    box.style.setProperty("--bone-animation", animation);
    expect(style.animationName).toBe(animation);
    if (animation !== "none") {
      const [effect] = box.getAnimations();
      effect.pause();
      effect.currentTime = 750;
    }
    expectColor(style.backgroundColor, [39, 42, 53, 1]);
    expect(style.opacity).toBe("1");
    expect(style.backgroundImage).toContain("linear-gradient");
  }
  box.style.setProperty("--bone-surface", "transparent");
  expectColor(style.backgroundColor, [0, 0, 0, 0]);
});

test("pulse fades text and blocks through intermediate shades of the inherited color", () => {
  const root = mount('<h3></h3><div data-bone="block"></div>');
  root.style.color = "white";
  root.style.setProperty("--bone-animation", "bone-pulse");
  root.style.setProperty("--bone-duration", "2s");
  const [title, block] = root.children;
  const animations = root.getAnimations({ subtree: true });
  for (const animation of animations) animation.pause();

  const sample = (time: number, alpha: number) => {
    for (const animation of animations) animation.currentTime = time;
    expectColor(bar(title).backgroundColor, [255, 255, 255, alpha]);
    return getComputedStyle(block).backgroundImage;
  };
  const start = sample(0, 0.15);
  const fading = sample(500, 0.1125);
  const dimmest = sample(1000, 0.075);
  expect(fading).not.toBe(start);
  expect(fading).not.toBe(dimmest);
  expect(sample(1500, 0.1125)).toBe(fading);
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

test("paragraph bars follow a responsive minimum and keep the next field in place", () => {
  const root = mount(`<style>
    article { container-type: inline-size }
    .bio { margin: 0; min-block-size: 3lh }
    @container (min-width: 400px) { .bio { min-block-size: 2lh } }
  </style><p class="bio"></p><button>Follow</button>`);
  const p = root.querySelector("p")!;
  const button = root.querySelector("button")!;

  for (const [width, lines] of [
    [320, 3],
    [480, 2],
  ]) {
    root.style.width = width + "px";
    p.textContent = "";
    const top = button.getBoundingClientRect().top;
    expect(bar(p).height).toBe(lines * 24 + "px");
    p.textContent = "Short bio";
    expect(button.getBoundingClientRect().top).toBe(top);
    p.innerHTML = "One<br>Two<br>Three<br>Four";
    expect(p.offsetHeight).toBe(96);
  }
});

test("extra loading lines can exceed a paragraph's minimum", () => {
  const p = mount('<p style="min-height:48px;--bone-lines:4"></p>').querySelector("p")!;
  expect(bar(p).height).toBe("96px");
  p.textContent = "Ready";
  expect(p.offsetHeight).toBe(48);
});

test("a padded badge reserves its own minimum without adding the padding twice", () => {
  const root = mount(`<div style="display:flex">
    <span style="box-sizing:border-box;min-inline-size:120px;padding:0 12px;text-align:center"></span>
    <button>Details</button>
  </div>`);
  const badge = root.querySelector("span")!;
  const button = root.querySelector("button")!;
  const left = button.getBoundingClientRect().left;
  expect(badge.offsetWidth).toBe(120);
  badge.textContent = "Fire";
  expect(button.getBoundingClientRect().left).toBe(left);
});

test("paragraphs fill the content box without counting padding or borders twice", () => {
  const root =
    mount(`<p style="box-sizing:border-box;min-block-size:96px;padding:10px;border:2px solid"></p>
    <p hidden></p><p style="display:inline"></p>`);
  const [p, hidden, inline] = root.querySelectorAll("p");
  expect(bar(p).height).toBe("72px");
  expect(p.offsetHeight).toBe(96);
  p.textContent = "Done";
  expect(p.offsetHeight).toBe(96);
  expect(hidden.offsetHeight).toBe(0);
  expect(getComputedStyle(inline).display).toBe("inline");
});

test("attributes and variables release the space as soon as a field fills", () => {
  const root = mount(`<p data-bone-lines="3"></p><p style="--bone-lines:3"></p>
    <h2 data-bone-lines="3"></h2><h2 style="--bone-lines:3"></h2>
    <div data-bone-lines="3"></div><div data-bone="text" style="--bone-lines:3"></div>`);
  for (const field of root.querySelectorAll<HTMLElement>("p, h2, div")) {
    expect(bar(field).height).toBe("72px");
    expect(bar(field).width).toBe("320px");
    field.textContent = "Short";
    expect(field.offsetHeight).toBe(24);
    expect(bar(field).content).toBe("none");
    field.toggleAttribute("data-bone-reserve", true);
    expect(field.offsetHeight).toBe(72);
    field.dataset.boneReserve = "false";
    expect(field.offsetHeight).toBe(24);
  }
  root.ariaBusy = "false";
  root.querySelector("p")!.textContent = "";
  expect(root.querySelector("p")!.offsetHeight).toBe(0);
});

test("reserved lines fit inside padding in both sizing models without changing width", () => {
  const root = mount(`<p data-bone-lines="3"></p><p style="--bone-lines:3"></p>
    <span data-bone-lines="3"></span><time style="--bone-lines:3"></time>`);
  root.dataset.boneReserve = "";
  for (const box of ["border-box", "content-box"]) {
    for (const el of root.querySelectorAll<HTMLElement>("p,span,time")) {
      Object.assign(el.style, {
        boxSizing: box,
        padding: "10px",
        border: "1px solid",
        width: "180px",
      });
      el.textContent = "";
      expect(bar(el).height).toBe("72px");
      expect(el.offsetHeight).toBe(94);
      el.textContent = "Short";
      expect(el.offsetHeight).toBe(94);
      expect(el.offsetWidth).toBe(box === "border-box" ? 180 : 202);
      el.textContent = "Long text ".repeat(20);
      expect(el.offsetHeight).toBeGreaterThan(94);
    }
  }
});

test("responsive inline reservations leave unrelated labels and rich text in normal flow", () => {
  const root = mount(`<style>.resized {--bone-lines:3}</style>
    <span>Label</span><span class="resized">Short</span>
    <strong data-bone="text">Label</strong>
    <table><tr><td data-bone-width="3ch">123</td></tr></table>
    <p data-bone-lines="2">Read <a href="#">details</a> here</p>`);
  root.dataset.boneReserve = "";
  const [label, value] = root.querySelectorAll("span");
  expect(getComputedStyle(label).display).toBe("inline");
  expect(getComputedStyle(root.querySelector("strong")!).display).toBe("inline");
  expect(getComputedStyle(root.querySelector("td")!).display).toBe("table-cell");
  expect(value.offsetHeight).toBe(72);
  value.className = "";
  expect(getComputedStyle(value).display).toBe("inline");
  const p = root.querySelector("p")!;
  expect(p.offsetHeight).toBe(48);
  expect(getComputedStyle(p.querySelector("a")!).display).toBe("inline");
});

test("region reservation respects nested regions, local overrides and opt-outs", () => {
  const root = mount(`<p data-bone-lines="3">Short</p>
    <p style="--bone-lines:3">Short</p>
    <p data-bone-lines="3" data-bone-reserve="false">Short</p>
    <section data-bones><p data-bone-lines="3">Short</p></section>
    <section data-bone="off"><p data-bone-lines="3">Short</p></section>
    <p data-bone-reserve data-bone-lines="3">Short</p>
    <p></p>`);
  root.ariaBusy = "false";
  const heights = () => Array.from(root.querySelectorAll("p"), (p) => p.offsetHeight);
  root.dataset.boneReserve = "true";
  expect(heights()).toEqual([72, 72, 24, 24, 24, 72, 0]);
  root.dataset.boneReserve = "false";
  expect(heights()).toEqual([24, 24, 24, 24, 24, 72, 0]);
});

test("unreserved inline fields return to inline layout after loading", () => {
  const span = mount('<span data-bone-lines="3"></span>').querySelector("span")!;
  expect(bar(span).height).toBe("72px");
  span.textContent = "Short";
  expect(getComputedStyle(span).display).toBe("inline");
});

test("reserved line counts keep the next field in place through partial data, completion and refresh", () => {
  const root = mount(
    '<h2 data-bone-lines="2" data-bone-reserve style="margin:0;font:20px/30px serif"></h2><button>Read</button>',
  );
  const title = root.querySelector("h2")!;
  const next = root.querySelector("button")!;
  const top = next.getBoundingClientRect().top;
  expect(bar(title).height).toBe("60px");
  expect(bar(title).width).toBe("320px");
  expect(bar(title).maskImage).toContain("gradient");
  title.textContent = "Short";
  for (const busy of ["true", "false", "true"]) {
    root.ariaBusy = busy;
    expect(bar(title).content).toBe("none");
    expect(next.getBoundingClientRect().top).toBe(top);
  }
  title.innerHTML = "One<br>Two<br>Three";
  expect(title.offsetHeight).toBe(90);
  title.removeAttribute("data-bone-reserve");
  title.textContent = "Short";
  expect(title.offsetHeight).toBe(30);
});

test("common line counts work without typed attr and larger counts degrade to one", () => {
  const root = mount("<div data-bone-lines data-bone-reserve></div>");
  const field = root.querySelector("div")!;
  const typed = CSS.supports(
    "min-block-size",
    "calc(attr(data-bone-lines type(<integer>), 1) * 1lh)",
  );
  for (const count of ["1", "2", "3", "4", "5", "6", "11", "0", "-2", "1.5", "3px", ""]) {
    field.dataset.boneLines = count;
    const lines = /^[1-6]$/.test(count) || (typed && count === "11") ? Number(count) : 1;
    expect(bar(field).height, count).toBe(lines * 24 + "px");
    field.textContent = "Loaded";
    expect(field.offsetHeight, count).toBe(lines * 24);
    field.textContent = "";
  }
});

test("custom display rules preserve the bars and line counts stay local", () => {
  const root = mount(`<div data-bone-lines="3" style="display:block"></div>
    <div data-bone-lines="4"><p></p></div>`);
  expect(bar(root.firstElementChild!).height).toBe("72px");
  expect(bar(root.querySelector("p")!).height).toBe("24px");
});

test("responsive line overrides control both bars and the loaded minimum", () => {
  const root = mount(`<style>
    article { container-type: inline-size }
    @container (width < 400px) { .summary { --bone-lines: 8 } }
  </style><p class="summary" data-bone-lines="3" data-bone-reserve></p>`);
  const p = root.querySelector("p")!;
  for (const [width, lines] of [
    [320, 8],
    [480, 3],
  ]) {
    root.style.width = width + "px";
    p.textContent = "";
    expect(bar(p).height).toBe(lines * 24 + "px");
    p.textContent = "One";
    expect(p.offsetHeight).toBe(lines * 24);
  }
});

test("sizing respects scope boundaries and works on standalone and inline fields", () => {
  const root = mount(`<span data-bone-reserve data-bone-lines="2"></span>
    <section data-bones><div data-bone-reserve data-bone-lines="3"></div></section>
    <div data-bone="off"><p data-bone-reserve data-bone-lines="3"></p></div>
    <p data-bone="block" data-bone-reserve data-bone-lines="3"></p>
    <p hidden data-bone-reserve data-bone-lines="3"></p>
    <button><span data-bone-reserve data-bone-lines="3"></span></button>`);
  const field = root.querySelector("span")!;
  field.textContent = "Ready";
  expect(field.offsetHeight).toBe(48);
  const idle = root.querySelector<HTMLElement>("section div")!;
  expect(bar(idle).content).toBe("none");
  expect(idle.offsetHeight).toBe(72);
  for (const el of root.querySelectorAll<HTMLElement>("p, button span")) {
    expect(el.offsetHeight).toBe(0);
  }
  root.outerHTML =
    '<div data-bones aria-busy="true" data-bone-reserve data-bone-lines="2" style="line-height:20px"></div><div data-bone-reserve data-bone-lines="2"></div>';
  const [single, outside] = document.querySelectorAll("div");
  expect(bar(single).height).toBe("40px");
  single.removeAttribute("aria-busy");
  expect(single.offsetHeight).toBe(40);
  expect(bar(single).content).toBe("none");
  expect(outside.offsetHeight).toBe(0);
});

test("width and radius size only the bar and CSS variables override attributes", () => {
  const root = mount(`<span></span><span data-bone-width="48px" data-bone-radius="2px"></span>
    <p data-bone-lines="2" data-bone-width="75%"></p>`);
  const [plain, label] = root.querySelectorAll("span");
  const p = root.querySelector("p")!;
  const typed = CSS.supports("inline-size", "attr(data-bone-width type(<length-percentage>))");
  expect(bar(label).width).toBe(typed ? "48px" : bar(plain).width);
  // Each end of the repeating mask has a diameter of twice the radius.
  expect(bar(label).maskSize).toContain(typed ? ", 4px 24px" : ", 8px 24px");
  expect(bar(p).width).toBe(typed ? "240px" : "320px");
  label.dataset.boneWidth = "bad";
  expect(bar(label).width).toBe(bar(plain).width);
  label.dataset.boneWidth = "48px";
  root.style.setProperty("--bone-width", "800px");
  root.style.setProperty("--bone-radius", "0px");
  expect(bar(p).width).toBe("320px");
  expect(bar(label).maskSize).toContain(", 0.02px 24px");
  label.style.setProperty("--bone-width", "24px");
  expect(bar(label).width).toBe("24px");
  label.textContent = "Loaded";
  expect(bar(label).content).toBe("none");
  expect(getComputedStyle(label).borderRadius).toBe("0px");
});

test("an explicit loading radius leaves the populated block's corners alone", () => {
  const root = mount('<div data-bone="block" data-bone-radius="50%"></div>');
  const block = root.querySelector("div")!;
  const typed = CSS.supports("border-radius", "attr(data-bone-radius type(<length-percentage>))");
  expect(getComputedStyle(block).borderRadius).toBe(typed ? "50%" : "0px");
  block.style.setProperty("--bone-radius", "12px");
  expect(getComputedStyle(block).borderRadius).toBe("12px");
  block.append(new Image());
  expect(getComputedStyle(block).borderRadius).toBe("0px");
});

test("an inline bar sits at the x-height without moving neighboring text", () => {
  const root = mount(
    '<strong data-bone="inline" data-bone-width="3ch" data-bone-radius="2px"></strong> done<strong style="display:inline-block;width:3ch;height:1ex;vertical-align:middle"></strong>',
  );
  const [count, reference] = root.querySelectorAll("strong");
  for (const font of ["13px/19px Arial", "20px/20px serif", "16px/32px monospace"]) {
    root.style.font = font;
    count.textContent = "";
    const style = bar(count);
    expect(style.content).toBe('""');
    expect(style.verticalAlign).toBe("middle");
    expect(style.maskImage).toBe("none");
    expect(parseFloat(style.height)).toBeCloseTo(reference.getBoundingClientRect().height, 1);
    if (CSS.supports("inline-size", "attr(data-bone-width type(<length-percentage>))")) {
      expect(style.borderRadius).toBe("2px");
      expect(parseFloat(style.width)).toBeCloseTo(reference.getBoundingClientRect().width, 1);
    }
    const line = root.getBoundingClientRect().height;
    const top = reference.getBoundingClientRect().top;
    count.textContent = "0";
    expect(bar(count).content).toBe("none");
    expect(root.getBoundingClientRect().height).toBe(line);
    expect(reference.getBoundingClientRect().top).toBe(top);
  }
  count.textContent = "";
  root.ariaBusy = "false";
  expect(bar(count).content).toBe("none");
});

test("paragraphs and line counts keep their full lines with an inline marker", () => {
  const root = mount(
    '<p data-bone="inline"></p><span data-bone="inline" data-bone-lines="2"></span>',
  );
  const [paragraph, lines] = root.children;
  expect(bar(paragraph).height).toBe("24px");
  expect(bar(lines).height).toBe("48px");
  expect(bar(lines).maskImage).toContain("gradient");
});
