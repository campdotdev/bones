import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { AppWindow } from "iconoir-react";
import { site } from "@/components/site";
import { source } from "@/lib/source";

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return (
    <DocsLayout
      {...site}
      tree={source.getPageTree()}
      links={[{ text: "Playground", url: "/playground/gallery", icon: <AppWindow /> }]}
    >
      {children}
    </DocsLayout>
  );
}
