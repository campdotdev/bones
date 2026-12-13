import { createMDX } from "fumadocs-mdx/next";

/** @type {import('next').NextConfig} */
const config = {
  transpilePackages: ["@camp.dev/bones"],
};

const withMDX = createMDX();

export default withMDX(config);
