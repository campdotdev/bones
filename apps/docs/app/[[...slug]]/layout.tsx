import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { PanelsTopLeft } from "lucide-react";
import { site } from "@/components/site";
import { source } from "@/lib/source";

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return (
    <DocsLayout
      {...site}
      tree={source.getPageTree()}
      links={[{ text: "Playground", url: "/playground/gallery", icon: <PanelsTopLeft /> }]}
    >
      {children}
    </DocsLayout>
  );
}
