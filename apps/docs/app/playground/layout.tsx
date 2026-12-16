import { GeistSans } from "geist/font/sans";
import { PlaygroundLayout } from "@/components/playground/layout";
import "./globals.css";
import "./examples.css";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PlaygroundLayout font={GeistSans.variable}>{children}</PlaygroundLayout>;
}
