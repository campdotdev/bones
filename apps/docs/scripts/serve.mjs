import { createServer } from "node:http";
import { once } from "node:events";
import next from "next";

// Exercise the production CSS, including Tailwind's reset and generated classes.
export async function serve() {
  if (process.env.PLAYGROUND_URL) return { url: process.env.PLAYGROUND_URL, close() {} };
  const app = next({ dev: false });
  await app.prepare();
  const server = createServer(app.getRequestHandler());
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    async close() {
      server.close();
      await app.close();
    },
  };
}
