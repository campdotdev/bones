import { Logo } from "@/components/logo";

export const site = {
  containerProps: { className: "[--fd-layout-width:100%]" },
  nav: {
    title: (
      <>
        <Logo height={20} />
        <span className="font-display font-bold tracking-tight">bones</span>
      </>
    ),
  },
  githubUrl: "https://github.com/campdotdev/bones",
};
