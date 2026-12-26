import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { AppWindowIcon } from "hairline-icons";
import { site } from "@/components/site";
import { source } from "@/lib/source";

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return (
    <DocsLayout
      {...site}
      tree={source.getPageTree()}
      links={[
        { text: "Playground", url: "/playground/gallery", icon: <AppWindowIcon size={16} /> },
      ]}
    >
      {children}
    </DocsLayout>
  );
}
