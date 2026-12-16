import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{ts,tsx}"],
    ignores: ["server/**", "features/*/service.ts"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [{ group: ["@/server/admin-client", "**/admin-client"], message: "Use server infrastructure or feature service.ts after authorization; never import the privileged client into UI, actions or queries." }] }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-watch/**",
    ".tsconfig.production-watch.json",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
