import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import { createServer } from "node:http";

const files = {
  "/site.css": "shared/site.css",
  "/bones.css": "../packages/bones/src/css/bones.css",
  "/htmx.js": "node_modules/htmx.org/dist/htmx.min.js",
  "/events.js": "static/htmx.js",
  "/shadow.js": "static/shadow.js",
  "/member.js": "static/member.js",
  "/vue.js": "node_modules/vue/dist/vue.esm-browser.prod.js",
  "/list.js": "static/list.js",
};
const template = readFileSync("static/member.html", "utf8");
function member(person) {
  // Values come exclusively from the fixed seed below.
  return template
    .replace('aria-busy="true"', 'aria-busy="false"')
    .replace(
      /(data-field="(\w+)"[^>]*>)/g,
      (_, tag, key) => tag + (person?.[key === "avatar" ? "initials" : key] ?? ""),
    )
    .replace('role="status">', 'role="status">' + (person ? "" : "No member"));
}
function page(title, content) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <link rel="stylesheet" href="/bones.css"><link rel="stylesheet" href="/site.css">
  <title>${title}</title></head><body><main><h1>${title}</h1>${content}</main></body></html>`;
}

export function fixture() {
  const db = new DatabaseSync(":memory:");
  db.exec(`CREATE TABLE team(id INTEGER PRIMARY KEY,name TEXT,initials TEXT,bio TEXT,seats INTEGER);
  INSERT INTO team VALUES
  (1,'Ari Park','AP','Design systems lead in Seoul.',0),
  (2,'Lena Ortiz','LO','Research lead in Madrid.',8),
  (3,'Mina Rao','MR','Engineer in Pune.',3),
  (4,'نور إبراهيم','نإ','تصميم المنتجات الرقمية وبناء أنظمة التصميم للفرق التي تعمل بلغات متعددة في مناطق مختلفة حول العالم.',4),
  (5,'Maximilian von Westermann','MW','Designing accessible interfaces for international research teams across several time zones and devices.',7);`);
  const profile = db.prepare("SELECT * FROM team WHERE id=?");
  const list = db.prepare("SELECT id,name,seats FROM team ORDER BY id LIMIT ?");
  const sum = db.prepare("SELECT sum(seats) AS total FROM team");
  // A test only releases a response after measuring the pending DOM.
  const gates = new Map();
  function hold(run, resource = "profile") {
    const key = resource + ":" + run;
    const gate = Promise.withResolvers();
    const arrival = Promise.withResolvers();
    gates.set(key, { gate, arrival });
    return {
      requested: arrival.promise,
      release(mode = "normal") {
        gates.delete(key);
        gate.resolve(mode);
      },
    };
  }
  const server = createServer(async (req, res) => {
    const { pathname, searchParams } = new URL(req.url, "http://localhost");
    const run = searchParams.get("run") ?? "normal";
    function send(body, type = "text/html", status = 200) {
      res.writeHead(status, {
        "Content-Type": type + "; charset=utf-8",
        "Cache-Control": "no-store",
        "Access-Control-Allow-Origin": "*",
      });
      res.end(body);
    }
    if (Object.hasOwn(files, pathname))
      return send(
        readFileSync(files[pathname]),
        pathname.endsWith(".js") ? "text/javascript" : "text/css",
      );
    if (pathname === "/shadow")
      return send(
        page(
          "Web component · Member",
          `<template>
      <link rel="stylesheet" href="/site.css">
      ${searchParams.has("local") ? '<link rel="stylesheet" href="/bones.css">' : ""}
      <section data-panel class="panel" data-bones aria-busy="true">
        <h2 data-field="name"></h2><p data-field="bio" data-bone-lines="2"></p>
        <div role="status"></div>
      </section></template><member-card></member-card><script type="module" src="/shadow.js"></script>`,
        ),
      );
    if (pathname === "/plain")
      return send(
        page(
          "HTML · Fetch",
          template +
            '<button id="refresh">Refresh</button> <button id="other">Next member</button><script type="module" src="/member.js"></script>',
        ),
      );
    if (pathname === "/vue")
      return send(page("Vue · Directory", readFileSync("static/list.html", "utf8")));
    if (pathname === "/htmx")
      return send(
        page(
          "htmx · Member",
          template +
            `<button id="refresh" hx-get="/fragment?run=${encodeURIComponent(run)}" hx-target="[data-panel]" hx-trigger="load, click" hx-swap="outerHTML" hx-sync="this:replace">Refresh</button>
      <script src="/events.js"></script><script src="/htmx.js"></script>`,
        ),
      );
    if (!["/api/profile", "/api/list", "/api/total", "/fragment", "/html"].includes(pathname))
      return send("Missing", "text/plain", 404);
    const resource = pathname.startsWith("/api/") ? pathname.slice(5) : "profile";
    const held = gates.get(resource + ":" + run);
    let mode = run;
    if (held) {
      held.arrival.resolve();
      mode = await held.gate.promise;
    } else if (run !== "fast") await delay(resource === "total" ? 600 : 1500);
    if (res.destroyed || !db.isOpen) return;
    if (mode === "error") return send("Unavailable", "text/plain", 503);
    const person =
      profile.get(
        new Map([
          ["other", 2],
          ["rtl", 4],
          ["long", 5],
          ["empty", 0],
        ]).get(mode) ?? 1,
      ) ?? null;
    if (pathname === "/html") return send(page("HTML · Server rendered", member(person)));
    if (pathname === "/fragment") return send(member(person));
    const result =
      resource === "list"
        ? list.all(
            new Map([
              ["empty", 0],
              ["short", 1],
              ["long", 5],
            ]).get(mode) ?? 3,
          )
        : resource === "total"
          ? sum.get().total
          : person;
    send(JSON.stringify(result), "application/json");
  });
  server.on("close", () => db.close());
  return {
    server,
    hold,
    releaseAll() {
      for (const { gate } of gates.values()) gate.resolve("normal");
      gates.clear();
    },
  };
}
