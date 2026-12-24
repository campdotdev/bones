import { PlaygroundLayout } from "@/components/playground/layout";
import "./globals.css";
import "./examples.css";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PlaygroundLayout>{children}</PlaygroundLayout>;
}
