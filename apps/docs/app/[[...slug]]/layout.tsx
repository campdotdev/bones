import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { PanelsTopLeft } from "lucide-react";
import { PalettePicker } from "@/components/palette-preview";
import { site } from "@/components/site";
import { source } from "@/lib/source";

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return (
    <DocsLayout
      {...site}
      tree={source.getPageTree()}
      sidebar={{ footer: <PalettePicker /> }}
      links={[{ text: "Playground", url: "/playground/gallery", icon: <PanelsTopLeft /> }]}
    >
      {children}
    </DocsLayout>
  );
}
