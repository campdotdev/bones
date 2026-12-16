import { RootProvider } from "fumadocs-ui/provider/next";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import "./global.css";
import { PalettePreview } from "@/components/palette-preview";

export const metadata: Metadata = {
  title: {
    template: "%s | bones",
    default: "Bones: automatic skeleton loaders for any stack.",
  },
  description: "Use one stylesheet to show skeletons in empty fields while your data loads.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <PalettePreview>
          <RootProvider>{children}</RootProvider>
        </PalettePreview>
      </body>
    </html>
  );
}
