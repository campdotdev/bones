import { readFileSync } from "node:fs";
import { Playground } from "@/components/playground";

// Only the example files are exposed. Read the real sources at build time.
export default function Page() {
  const read = (file: string) => readFileSync(`examples/${file}.tsx`, "utf8");
  return (
    <Playground
      sources={{
        dashboard: read("dashboard"),
        layouts: read("layouts"),
        components: read("components"),
        tailwind: read("tailwind"),
        "edge-cases": read("edge-cases"),
        shadcn: read("shadcn"),
        shared: read("shared"),
        css: readFileSync("app/examples.css", "utf8"),
      }}
    />
  );
}
