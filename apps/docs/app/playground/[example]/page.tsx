import { readFileSync } from "node:fs";
import { notFound } from "next/navigation";
import { catalog } from "@/lib/catalog";
import { Playground, PlaygroundGallery } from "@/components/playground/playground";

type Props = { params: Promise<{ example: string }> };

export function generateStaticParams() {
  return [{ example: "gallery" }, ...catalog.map(({ id }) => ({ example: id }))];
}

export async function generateMetadata({ params }: Props) {
  const { example } = await params;
  const name = catalog.find((item) => item.id === example)?.name ?? "Gallery";
  return { title: name + " · Playground" };
}

export default async function Page({ params }: Props) {
  const { example } = await params;
  if (example === "gallery") return <PlaygroundGallery />;
  const item = catalog.find((item) => item.id === example);
  if (!item) notFound();

  const file = readFileSync(`examples/${item.file}.tsx`, "utf8");
  const start = file.indexOf(`export function ${item.component}(`);
  const end = file.indexOf("\n}", start);
  if (start < 0 || end < 0) throw new Error(`Missing example source for ${item.component}`);

  // Keep the layout test markers out of the snippet.
  const component = file
    .slice(start, end + 2)
    .replace(/\s+data-check=(?:"[^"]*"|\{.*?\}(?=[\s>]))/g, "");
  return <Playground key={item.id} id={item.id} component={component} />;
}
