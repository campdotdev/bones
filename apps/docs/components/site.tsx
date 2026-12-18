import { Logo } from "@/components/logo";
import { LogoSwitch, PreviewLogo } from "@/components/logo-preview";

export const site = {
  containerProps: { className: "[--fd-layout-width:100%]" },
  nav:
    process.env.NODE_ENV === "development"
      ? { title: <PreviewLogo />, children: <LogoSwitch /> }
      : { title: <Logo width={91} height={28} /> },
  githubUrl: "https://github.com/campdotdev/bones",
};
