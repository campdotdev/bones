import { createMDX } from "fumadocs-mdx/next";

/** @type {import('next').NextConfig} */
const config = {
  devIndicators: false,
  transpilePackages: ["@camp.dev/bones"],
};

const withMDX = createMDX();

export default withMDX(config);
