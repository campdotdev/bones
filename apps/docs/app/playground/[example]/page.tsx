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

  return (
    <Playground
      key={item.id}
      id={item.id}
      sources={{
        file: readFileSync(`examples/${item.file}.tsx`, "utf8"),
        shared: readFileSync("examples/shared.tsx", "utf8"),
        css: readFileSync("app/playground/examples.css", "utf8"),
      }}
    />
  );
}
