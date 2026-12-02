# Release validation status — 0.2.0

## Checks completed in the available environment

- Core TypeScript strict compilation: passed.
- Full source TypeScript compilation against temporary Nuxt/Vue ambient API shims: passed. This is a source-level check, not a substitute for Nuxt's generated types.
- Core SSR smoke test: importing the core and calling `mount()` / `destroy()` with no `window` or `document` globals passed.
- Geometry smoke tests for center and corner origins: passed.
- Package and TypeScript configuration JSON parsing: passed.

## Checks not completed

The npm registry could not be resolved from this environment (`EAI_AGAIN registry.npmjs.org`). Dependencies could therefore not be installed. As a result, the following have **not** been run here:

- Actual Nuxt `nuxi prepare` / typecheck against Nuxt 3 and Nuxt 4.
- Vitest suite.
- unbuild package output.
- Playwright browser suite across Chromium, Firefox, and WebKit.
- `npm pack` / publish dry run.

Do not treat 0.2.0 as a verified stable release until the CI workflow passes. The project includes the automated unit and browser tests and a GitHub Actions workflow to run those checks in an environment with npm registry access.
