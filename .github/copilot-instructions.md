# Copilot instructions

## Project context

Password Generator is a privacy-focused, client-side password generator and installable PWA. It uses Next.js static export, React, TypeScript, CSS Modules, and Serwist; it has no backend or database.

Read `AGENTS.md` first and follow its repository-specific guidance. Before changing behavior, read `README.md` and the relevant specifications in `docs/` (especially architecture, architecture decisions, security/privacy, and testing). Treat the implementation and current documentation as authoritative; reconcile inconsistencies rather than inventing requirements.

## Architecture and security

- Keep generation and validation independent of React in `src/features/password-generator/`.
- Keep browser integrations in `src/services/` (settings storage, theme, and clipboard); application coordination belongs in `src/hooks/use-password-generator.ts`.
- Keep routes, layout, and service-worker integration in `src/app/`; presentation components and their CSS Modules belong in `src/components/`.
- Unit and component tests live alongside source files. Production-export browser tests are in `tests/e2e/`; build and local static-server helpers are in `scripts/`.
- Preserve the privacy model: generate passwords locally with Web Crypto, never log, persist, or transmit them, and store only approved preferences and theme locally. Do not add remote generation, analytics, tracking, or unnecessary dependencies. Clipboard access must remain user-initiated.
- Preserve the restrictive generated Content Security Policy and security headers. Never weaken them to accommodate a change without explicit security review.

## Validation and deployment

- `npm test` runs the Node.js unit/component and helper tests.
- `npm run lint` runs ESLint; `npx tsc --noEmit` checks TypeScript.
- `npm run build` creates the static export and service worker, then generates `out/_headers`.
- `npm run test:e2e` rebuilds the export and runs Playwright in Chromium; install Chromium with `npx playwright install chromium` if needed. `npm run test:e2e:quick` uses the existing export.
- `npm run preview` serves an existing export locally for production-like checks.
- Deployment is Cloudflare Pages static hosting: build with `npm run build` and publish `out/`. Preserve `output: "export"` and the generated `out/_headers`; do not introduce runtime-server or request-time behavior.

Make focused changes, avoid dependencies unless clearly necessary, and add or update tests for changed behavior. Update the relevant documentation when behavior or constraints change. Before proposing a pull request, run the applicable tests and checks; include the build and production-export E2E checks for changes affecting the build, PWA, security headers, or deployment.
