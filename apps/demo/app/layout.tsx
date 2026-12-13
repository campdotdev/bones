import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
import "@camp.dev/bones/css";
import "./examples.css";

export const metadata: Metadata = {
  title: "Bones Playground",
  description: "Compare CSS skeletons with loaded components across layouts and screen sizes.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.className}>
      <body>{children}</body>
    </html>
  );
}
