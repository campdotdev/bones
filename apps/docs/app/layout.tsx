import { RootProvider } from "fumadocs-ui/provider/next";
import { IconoirProvider } from "iconoir-react";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import "./global.css";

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
        <IconoirProvider iconProps={{ strokeWidth: 1.75, "aria-hidden": true }}>
          <RootProvider>{children}</RootProvider>
        </IconoirProvider>
      </body>
    </html>
  );
}
