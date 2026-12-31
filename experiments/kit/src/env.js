import { defineEnvVars } from "@sveltejs/kit/env";
export const variables = defineEnvVars({
  LAB_ORIGIN: { schema: (value) => value ?? "http://127.0.0.1:4380" },
});
