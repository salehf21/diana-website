import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Diana's delivered source assets and the QA screenshot archive. They
    // contain no JavaScript, but they contain thousands of files, and this
    // project lives in an iCloud-synced folder — walking them made `eslint .`
    // hang for over ten minutes at 0% CPU, blocked on stat().
    "1/**",
    "2/**",
    "3/**",
    "4/**",
    "public/assets/**",
    "docs/qa-screens/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
