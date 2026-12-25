import * as scenarios from "@/examples/scenarios";
import * as dashboards from "@/examples/dashboard";
import * as layouts from "@/examples/layouts";
import * as components from "@/examples/components";
import * as edges from "@/examples/edge-cases";
import * as tailwind from "@/examples/tailwind";
import * as shadcn from "@/examples/shadcn";
import { playback } from "@/examples/playback";
export const examples = {
  ...scenarios,
  ...shadcn,
  ...dashboards,
  ...layouts,
  ...components,
  ...edges,
  ...tailwind,
  ...playback,
};
