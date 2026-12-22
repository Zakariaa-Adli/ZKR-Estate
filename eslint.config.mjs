import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = defineConfig([
  ...nextVitals,
  {
    rules: {
      // Next 16 enables react-hooks v7 recommended rules. Existing client pages
      // load data in mount effects; keep this as a warning until the frontend
      // milestone replaces those screens. Tracked in discovery/M0-HANDOFF.md.
      "react-hooks/set-state-in-effect": "warn"
    }
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"])
]);

export default eslintConfig;
