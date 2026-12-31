import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { fixture } from "./fixture.mjs";

const { server, hold, releaseAll } = fixture();
const host = "127.0.0.1";
const children = [];
const base = Number(process.env.LAB_PORT ?? 4380);
const origin = (port) => "http://" + host + ":" + port;
const urls = { static: origin(base) };
function stop() {
  releaseAll();
  for (const child of children) child.kill();
  server.close();
  server.closeAllConnections();
}
process.once("SIGINT", stop);
process.once("SIGTERM", stop);

async function launch(name, port, ...args) {
  const env = { ...process.env, PORT: String(port), HOST: host, LAB_ORIGIN: urls.static };
  const child = spawn(process.execPath, args, { env, stdio: "inherit" });
  children.push(child);
  urls[name] = origin(port);
  for (let i = 0; i < 150; i++) {
    if (child.exitCode !== null) throw new Error(name + " failed to start");
    try {
      const ready = await fetch(urls[name] + "/health-check", {
        signal: AbortSignal.timeout(1000),
      });
      await ready.body?.cancel();
      return;
    } catch {
      await delay(100);
    }
  }
  throw new Error(name + " did not respond");
}

try {
  server.listen(base, host);
  await once(server, "listening");
  await Promise.all([
    launch("next", base + 1, "node_modules/next/dist/bin/next", "start", "next", "-H", host),
    launch("astro", base + 2, "astro/dist/server/entry.mjs"),
    launch("kit", base + 3, "kit/build/index.js"),
  ]);
  console.log(urls);
  if (process.argv.includes("--serve")) {
    console.log(
      "Static paths: /plain /htmx /vue /html /shadow?local. Next: / /team /query. Astro: / /query. SvelteKit: /",
    );
    await once(server, "close");
  } else {
    const { verify } = await import("./verify.mjs");
    await verify(urls, hold, releaseAll);
  }
} finally {
  stop();
}
