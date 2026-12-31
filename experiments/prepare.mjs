import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
// Use the docs' shadcn components without importing their Next.js path aliases.
mkdirSync("shared/generated", { recursive: true });
for (const component of ["card", "table"]) {
  const source = readFileSync("../apps/docs/components/ui/" + component + ".tsx", "utf8");
  writeFileSync("shared/generated/" + component + ".tsx", source.replace("@/lib/utils", "./utils"));
}
copyFileSync("../apps/docs/lib/utils.ts", "shared/generated/utils.ts");
