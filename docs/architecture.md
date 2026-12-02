# Password Generator
## Architecture Document

**Version:** 1.1
**Status:** Current MVP Architecture
**Last Updated:** December 1, 2026
**Project:** Password Generator

---

## 1. Overview

The Password Generator application will use a lightweight, modular, client-side architecture built with Next.js, React, and TypeScript.

The application will be deployed as a statically exported Progressive Web Application (PWA) through Cloudflare Pages.

All password generation, configuration management, and sensitive operations will execute locally in the user's browser. The application will not require a backend, database, authentication system, or remote password-generation service.

The architecture emphasizes:

- Security and privacy by default.
- Clear separation of responsibilities.
- Minimal runtime dependencies.
- Testable, independently maintainable modules.
- Offline availability.
- Simplicity without unnecessary abstraction.
- Flexibility for potential future security utilities.

**Core architectural principle:**

> The application generates passwords locally and does not transmit or persist
> them. Clipboard contents and device-level security remain outside its control.

## 2. Technology Stack

| Area | Technology | Responsibility |
|---|---|---|
| Application framework | Next.js | Application structure and static build |
| UI library | React | Component-based interface |
| Language | TypeScript | Type safety and maintainability |
| Rendering | Next.js Static Export | Generate static application assets |
| Hosting | Cloudflare Pages | Static application hosting |
| Cryptography | Browser Web Crypto API | Secure random number generation |
| Clipboard | Browser Clipboard API | Copy generated passwords |
| Settings persistence | localStorage | Store user preferences |
| PWA integration | Serwist (`@serwist/next`) | Service-worker generation and integration |
| Styling | CSS Modules and standard CSS | Component and application styling |
| Test execution | Node.js built-in `node:test` | Run unit and integration test files |
| Test assertions | Node.js `node:assert` | Assertions in automated tests |
| Test bundling | esbuild | Bundle and transpile TypeScript and TSX test entry points |
| Component testing | React Testing Library | React component behavior |
| Simulated DOM | jsdom | DOM behavior for React tests running under Node.js |
| End-to-end testing | Playwright (`@playwright/test`) | Chromium smoke and core workflow tests against the production static export |

No backend framework, database, or external state-management library is required.

## 3. Architectural Principles

### 3.1 Separation of Concerns

Each module should have a clearly defined responsibility.

- React components handle presentation and user interaction.
- Application hooks coordinate application state and workflows.
- Feature modules implement application functionality.
- Services encapsulate browser API integrations.
- Constants and types define shared application contracts.

Components should not directly implement cryptographic algorithms or persistence mechanisms.

### 3.2 Client-Side Execution

All sensitive functionality executes in the browser.

- Password generation uses the Web Crypto API.
- Preferences are stored using localStorage.
- Clipboard operations use the browser Clipboard API.
- No generated password is transmitted to a server.

### 3.3 Minimal Dependencies

Third-party dependencies should be introduced only when they provide meaningful value.

The application will avoid unnecessary frameworks, libraries, and abstractions.

### 3.4 Independent Testability

Core functionality should be testable independently of the React interface.

In particular, password generation, configuration validation, and preference persistence should have independently testable interfaces.

### 3.5 Future Extensibility

The architecture should allow additional security utilities to be introduced as separate features without requiring substantial changes to existing functionality.

Potential future features include passphrase generation, PIN generation, and random string generation.

These are not part of the initial implementation.

## 4. Application Architecture

The application will use a layered architecture.

### 4.1 Presentation Layer

**Technology:** React

Responsible for:

- Rendering the application interface.
- Displaying the generated password.
- Presenting configuration controls.
- Handling user interactions.
- Displaying validation and error feedback.
- Presenting About / Privacy information.

The presentation layer communicates with application logic through the primary application hook.

### 4.2 Application Logic Layer

**Technology:** TypeScript and React hooks

Responsible for coordinating:

- Application initialization.
- Configuration loading.
- Configuration changes.
- Configuration validation.
- Password generation requests.
- Clipboard operations.
- Persistence operations.
- Application feedback and error state.

The application logic layer connects the presentation layer with the underlying feature modules and services.

### 4.3 Feature Layer

**Technology:** TypeScript

Contains the actual application functionality.

The initial implementation includes the Password Generator feature.

Responsibilities include:

- Password generation.
- Character-set construction.
- Cryptographic random selection.
- Password shuffling.
- Configuration validation.
- Generation-related constants and types.

The generation algorithm must remain independent of React and UI components.

### 4.4 Browser Services Layer

Encapsulates browser-specific functionality.

Services include:

- Settings persistence through localStorage.
- Theme preference resolution and document color-scheme application.
- Clipboard access through the Clipboard API.

These services provide small, clearly defined interfaces to the application logic layer.

### 4.5 PWA Layer

**Technology:** Serwist

Responsible for:

- Service-worker integration.
- Application resource caching.
- Offline application loading.
- Application update handling.

The PWA layer must support offline operation without introducing remote runtime dependencies.

## 5. Project Directory Structure

The current source layout keeps feature logic, browser services, application
coordination, and presentation components in separate areas. Test files are
kept beside the source they exercise; production-export browser tests and build
helpers are grouped under `tests/` and `scripts/`.

```text
password-generator/
│
├── public/
│   ├── icons/
│   │   ├── icon-192.png
│   │   ├── icon-512.png
│   │   └── apple-touch-icon.png
│   └── manifest.webmanifest
│
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   ├── error.tsx
│   │   ├── not-found.tsx
│   │   ├── service-worker-registration.tsx
│   │   └── sw.ts
│   │
│   ├── components/
│   │   ├── common/about-privacy.tsx
│   │   ├── configuration/
│   │   │   ├── character-category-controls.tsx
│   │   │   ├── password-configuration.tsx
│   │   │   └── password-length-control.tsx
│   │   ├── layout/application-layout.tsx
│   │   └── password/
│   │       ├── copy-button.tsx
│   │       ├── generate-button.tsx
│   │       └── password-display.tsx
│   │
│   ├── features/
│   │   └── password-generator/
│   │       ├── password-generator.ts
│   │       ├── password-generator.constants.ts
│   │       ├── password-generator.types.ts
│   │       └── password-generator.validation.ts
│   │
│   ├── services/
│   │   ├── settings-storage.ts
│   │   ├── theme.ts
│   │   └── clipboard.ts
│   │
│   ├── hooks/
│   │   └── use-password-generator.ts
│   │
│   └── types/
│
├── scripts/
│   ├── generate-security-headers.mjs
│   └── serve-static-export.mjs
│
├── tests/e2e/
├── next.config.ts
├── playwright.config.ts
├── serwist.config.mjs
├── package.json
├── docs/
└── ...
```

The `src/types/` directory is currently empty and reserved for types genuinely
shared across features or services. Do not add a type there when it belongs to
a specific feature or service.

### 5.1 Application Directory

`src/app/`

Contains Next.js application entry points.

- `layout.tsx`: Root application layout and metadata.
- `page.tsx`: Main application page.
- `globals.css`: Application-wide styles and design tokens.

### 5.2 Components Directory

`src/components/`

Contains reusable presentation components.

**password/** contains `PasswordDisplay`, `GenerateButton`, and `CopyButton`.

**configuration/** contains `PasswordConfiguration`, `PasswordLengthControl`,
and `CharacterCategoryControls`. The latter also renders the additional
options and theme selector.

**common/** contains the native `AboutPrivacy` disclosure.

**layout/** contains `ApplicationLayout`.

Components should remain focused on presentation and user interaction rather than implementing application or browser-service logic.

### 5.3 Features Directory

`src/features/password-generator/`

Contains the password-generation implementation.

**password-generator.ts**

Primary generation interface.

Responsibilities:

- Build enabled character sets.
- Generate required category characters.
- Fill remaining password positions.
- Cryptographically shuffle the resulting characters.
- Return a complete password or report an error.

**password-generator.types.ts**

Defines feature-specific types, including the password configuration interface.

**password-generator.validation.ts**

Contains shared configuration validation logic.

**password-generator.constants.ts**

Contains:

- Default configuration.
- Minimum and maximum password lengths.
- Character sets.
- Ambiguous-character definitions.
- Other generation-related constants.

### 5.4 Services Directory

`src/services/`

Encapsulates browser API integrations.

**settings-storage.ts**

Responsible for:

- Loading saved preferences.
- Saving preferences.
- Resetting preferences.
- Validating stored data.
- Handling storage failures.
- Supporting versioned settings data.

**theme.ts**

Defines the System, Light, and Dark preference, resolves System against the
browser's color-scheme media query, and supplies the static pre-paint bootstrap
script.

**clipboard.ts**

Responsible for:

- Copying text through the Clipboard API.
- Reporting clipboard failures.
- Providing a consistent interface to the application logic.

The clipboard service must not log or persist the supplied password.

### 5.5 Hooks Directory

`src/hooks/`

Contains application-level React hooks.

**use-password-generator.ts**

The primary application coordination hook.

Responsibilities:

- Initialize application state.
- Restore saved configuration.
- Maintain the current configuration.
- Maintain the currently displayed password.
- Validate configuration changes.
- Request password generation.
- Coordinate clipboard operations.
- Manage application feedback and error state.
- Coordinate preference persistence.
- Apply and persist the theme selection and follow system color-scheme changes while System is selected.

No external state-management library is required.

### 5.6 Types Directory

`src/types/`

Reserved for genuinely shared types that do not belong to a specific feature or service.

Feature-specific types should remain within their respective feature directories.

The directory should not become a general dumping ground for types.

## 6. Component Architecture

The application will use a relatively shallow React component hierarchy.

```text
Home (src/app/page.tsx)
└── ApplicationLayout
    ├── Password display and Generate/Copy actions
    ├── PasswordConfiguration
    │   ├── PasswordLengthControl
    │   └── CharacterCategoryControls
    │       ├── Category checkboxes
    │       ├── Ambiguous-character option
    │       ├── Category-enforcement option
    │       └── Theme selector
    ├── Application feedback
    └── AboutPrivacy
```

### 6.1 Component Responsibilities

| Component | Responsibility |
|---|---|
| ApplicationLayout | Provides the overall application structure |
| Home (`page.tsx`) | Composes the primary application interface and hook state |
| PasswordDisplay | Displays the currently generated password |
| CopyButton | Initiates copying and displays copy feedback |
| PasswordConfiguration | Groups the configuration controls |
| Configuration controls | Allow users to modify individual settings |
| GenerateButton | Initiates password generation |
| Application feedback region | Displays validation, capability, and operational status |
| AboutPrivacy | Displays privacy and application information |

### 6.2 State Management

Application state will be coordinated through `use-password-generator.ts`.

React's built-in state management is sufficient for the initial application.

No Redux, Zustand, or other external state-management library is required.

Components receive the values and callbacks they need through props.

The application should avoid duplicating state or independently maintaining conflicting representations of configuration.

## 7. Password Generation Architecture

### 7.1 Module Independence

The password-generation module must remain independent of:

- React.
- Next.js.
- Browser storage.
- Clipboard functionality.
- Presentation components.
- Application-level state management.

It accepts a configuration and returns a generated password.

### 7.2 Public Interface

The module will expose a simple generation interface.

```typescript
generatePassword(
  config: PasswordConfiguration
): string
```

The function is synchronous because `crypto.getRandomValues()` is synchronous.

It either returns a complete password or throws an appropriate error.

### 7.3 Generation Process

The generation algorithm follows these steps:

1. Validate the supplied configuration.
2. Assemble enabled character sets and apply ambiguous-character exclusions.
3. Select one character from each enabled category when category enforcement is enabled.
4. Fill remaining positions using the combined enabled character pool.
5. Cryptographically shuffle all selected characters.
6. Return the completed password.

### 7.4 Cryptographic Randomness

All randomness used for password generation and shuffling must originate from:

```typescript
crypto.getRandomValues()
```

Random integer selection must avoid modulo bias through rejection sampling.

The implementation must never use `Math.random()` for password generation or shuffling.

### 7.5 Failure Handling

The generation module must not return incomplete passwords.

If generation fails:

- The function reports an error.
- The application retains the previously displayed password.
- No partial result is exposed.
- No password is included in diagnostic output.

### 7.6 Testing

The generator must be independently testable.

Tests should cover:

- Password length.
- Enabled character categories.
- Disabled character categories.
- Ambiguous-character exclusion.
- Category enforcement.
- Invalid configurations.
- Cryptographic API availability.
- Random selection and shuffling edge cases.
- Generation failure handling.

Statistical tests may help identify implementation defects but do not establish cryptographic security.

## 8. Configuration Architecture

### 8.1 Configuration Model

Configuration will be represented by a single strongly typed object.

```typescript
interface PasswordConfiguration {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
  requireEachCategory: boolean;
}
```

This object represents the active generation preferences.

### 8.2 Default Configuration

The default configuration is:

```typescript
const DEFAULT_CONFIGURATION = {
  length: 20,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
  requireEachCategory: true
};
```

Password lengths have a permanent minimum of 8 and maximum of 128 characters.

### 8.3 Validation

Configuration validation is centralized in `password-generator.validation.ts`.

The validation module returns a structured result.

```typescript
interface ValidationResult {
  isValid: boolean;
  errors: string[];
}
```

The UI uses this result for immediate feedback.

The generation module independently validates its input before generating a password.

This provides a consistent validation mechanism and protects the generation module from invalid inputs regardless of where they originate.

The minimum length is 8 and the maximum is 128. Other category-selection and
require-each-category rules remain unchanged.

### 8.4 Configuration Changes

Configuration changes immediately update application state and trigger a persistence attempt.

Changing configuration does not automatically generate a new password.

The password-length input keeps an uncommitted editing string separate from the
validated configuration. It commits an in-range integer on Enter or blur and
restores the configured value for empty or invalid input. Its adjacent step
buttons apply a single bounded change through the same configuration callback.

The currently displayed password remains unchanged until the user explicitly requests generation.

## 9. Settings Persistence Architecture

### 9.1 Storage Mechanism

Browser localStorage will be used to persist password-generator and theme
preferences.

No database or external persistence service is required.

### 9.2 Storage Service

`settings-storage.ts` encapsulates all localStorage operations.

The service loads and returns validated configuration, the selected theme, and
storage availability. Saves and resets operate on both preference domains
through the existing storage adapter.

```typescript
loadSettings(): SettingsLoadResult

saveSettings(
  config: PasswordConfiguration,
  storage?: StorageLike,
  theme?: ThemePreference
): boolean

resetSettings(): SettingsLoadResult
```

The storage service is responsible for serialization, deserialization, validation, and storage error handling.

### 9.3 Versioned Storage Structure

Preferences will be stored in a versioned wrapper.

Example:

```json
{
  "version": 3,
  "settings": {
    "length": 20,
    "uppercase": true,
    "lowercase": true,
    "numbers": true,
    "symbols": true,
    "excludeAmbiguous": false,
    "requireEachCategory": true,
    "theme": "system"
  }
}
```

Schema version 3 stores the generator configuration and the selected theme.
Valid version-2 generator preferences remain readable and default to System;
version 1 remains unsupported. Unknown fields are discarded, and missing or
invalid themes safely default to System.

### 9.4 Storage Failure Handling

If localStorage is unavailable or throws an error:

- The application continues using in-memory configuration.
- Password generation remains available.
- The application displays the agreed persistent warning.
- No generated password is stored as a fallback.

### 9.5 Security Boundary

The storage service accepts only validated generator configuration and a
whitelisted theme preference.

Generated passwords, password history, and clipboard contents must never be passed to or stored by this service.

## 10. Clipboard Architecture

### 10.1 Clipboard Service

Clipboard functionality is isolated in `services/clipboard.ts`.

Proposed interface:

```typescript
copyToClipboard(text: string): Promise<void>
```

The service uses the browser Clipboard API.

It reports success or failure to the application logic layer.

### 10.2 User Interaction

The application hook coordinates clipboard operations.

On success:

- The current password is copied.
- The interface briefly displays "Copied!".

On failure:

- The user receives an understandable error.
- The password remains visible and selectable.
- Manual copying remains possible.

Clipboard access is initiated only following an explicit user action.

### 10.3 Security Considerations

The clipboard service must not:

- Persist copied passwords.
- Log copied passwords.
- Modify the displayed password.
- Add unrelated text to clipboard contents.

The About / Privacy information will explain that the operating system manages clipboard contents and that the application cannot control how long other applications can access them.

## 11. PWA and Offline Architecture

### 11.1 Static Export

The application will use Next.js static export.

The Next.js configuration will include:

```typescript
const nextConfig = {
  output: 'export'
};

export default nextConfig;
```

The resulting static application will be deployed through Cloudflare Pages.

There will be no Next.js runtime server, API routes, or server actions.

Browser-specific functionality must execute only in appropriate client-side contexts.

The root layout includes a small inline script in the document head. It reads
only the existing versioned localStorage preference and applies the saved or
system-resolved `data-theme` before the static page is painted. The static HTML
retains `output: "export"` and the same hook loads and tracks preferences after
hydration. The build hashes this script with the existing CSP generator; no
`unsafe-inline` exception or request-time server behavior is needed.

The root `src/app/not-found.tsx` provides the exported not-found experience and
uses a CSS Module for its styling. This replaces Next.js's default 404 markup,
which contains inline styles.

### 11.2 Service Worker

Serwist (`@serwist/next`) will provide service-worker integration.

The production build runs `next build`, `serwist build`, and then the security
header generator. The Serwist configuration scans Next.js prerendered output,
Next.js static assets, public assets, and bundled fonts, then writes the
generated worker to `out/sw.js` for static deployment.

The service worker will be responsible for:

- Precaching required application resources.
- Supporting offline application launches.
- Serving cached resources when offline.
- Managing application resource updates.

The worker uses precaching without general runtime caching. Outdated precache
caches are cleaned up when the new worker activates. Navigation fallback is
limited to the cached application shell.

### 11.3 Resource Caching

Resources required for core application functionality must be available locally after initial caching.

These include:

- Application HTML and JavaScript.
- Stylesheets.
- Fonts.
- Icons.
- Application metadata.
- Other required runtime assets.

The application must not depend on externally hosted runtime resources.

### 11.4 Offline Operation

After required resources have been cached:

- The application can launch offline.
- Password generation works offline.
- Configuration changes work offline.
- Preferences can be saved locally when browser storage is available.
- Clipboard functionality works offline when supported by the browser.

### 11.5 Application Updates

Application updates must not interrupt an active user session.

The current application version may continue operating until the user next launches or refreshes the application.

Updated resources become active on the next launch or refresh.

The implementation must avoid unexpectedly replacing active application resources while the user is working.

The registration checks for updates on launch. When a waiting worker is found,
the launching page requests activation; the worker accepts only if that page is
the sole in-scope window client. It then activates without claiming other clients,
and only the requesting page reloads. If other tabs remain open, activation is
deferred until a later launch or refresh after those tabs close.

## 12. Error Handling Architecture

Error handling will be distributed according to module responsibility, with application-level coordination through the primary hook.

### 12.1 Error Categories

| Category | Examples | Handling |
|---|---|---|
| Configuration | Invalid length, no categories selected | Shared validation and inline feedback |
| Generation | Web Crypto unavailable, generation failure | Generation module reports failure |
| Persistence | localStorage unavailable | Storage service reports failure |
| Clipboard | Permission denied, API unavailable | Clipboard service reports failure |
| Application | Unexpected runtime errors | Application-level error handling |

### 12.2 Application Hook

The application hook coordinates expected operational failures and determines the appropriate user feedback.

It must preserve valid application state when an operation fails.

For example, a failed generation request must not replace the previously displayed password.

### 12.3 React Error Boundary

A React Error Boundary will surround the main application interface.

Its responsibilities include:

- Catching unexpected rendering errors.
- Preventing an unhandled component failure from leaving the user with a blank screen.
- Displaying a simple recovery message.
- Providing an appropriate recovery or reload action.

Ordinary operational errors should continue to be handled locally rather than routed through the Error Boundary.

### 12.4 Sensitive Information

Passwords must never appear in:

- Console output.
- Application logs.
- Error messages.
- Diagnostic information.
- Error-reporting payloads.

Error handling must not expose sensitive application data.

## 13. Styling Architecture

The application will use standard CSS and CSS Modules.

No third-party UI framework or styling framework is required.

### 13.1 Global Styles

`globals.css` will contain:

- CSS resets or normalization where appropriate.
- Global typography.
- Shared design tokens.
- Global layout defaults.
- Application-wide accessibility styles.

### 13.2 Component Styles

Individual components may use CSS Modules.

For example:

```text
components/
└── password/
    ├── PasswordDisplay.tsx
    └── PasswordDisplay.module.css
```

This keeps component-specific styles isolated and reduces unintended styling conflicts.

### 13.3 Design Considerations

The interface should remain:

- Responsive.
- Accessible.
- Minimal and distraction-free.
- Readable on mobile and desktop.
- Consistent across supported browsers.

## 14. Testing Architecture

The implemented automated test suite runs under Node.js. esbuild bundles and transpiles TypeScript and TSX test entry points before the Node.js test runner executes them.

### 14.1 Node.js Test Runner and Assertions

Tests use Node.js's built-in `node:test` API and `node:assert` assertions for unit and integration coverage.

### 14.2 esbuild

esbuild bundles and transpiles TypeScript and TSX test entry points. It is a build tool for the tests, not a test runner.

### 14.3 React Testing Library and jsdom

React Testing Library is used for React component and interaction tests. jsdom supplies a simulated DOM for those tests in Node.js.

Browser APIs required by tests are mocked or controlled. jsdom does not verify actual browser rendering, secure-context behavior, operating-system clipboard access, service-worker lifecycle, or offline operation.

### 14.4 Playwright

Playwright runs Chromium against the production static export served from `out/`. The suite includes an infrastructure and security-header smoke test, browser workflows for initial generation, configuration and validation, clipboard copying, and preference persistence across reloads, plus CSP violation capture for normal application use and the custom 404 page. These tests use Chromium's real Web Crypto and Clipboard APIs; they do not mock application services. `npm run test:e2e` rebuilds the export before running the suite; `npm run test:e2e:quick` uses an existing export.

The local static server reads the generated `out/_headers` file and applies its Cloudflare Pages path rules to root, HTML, asset, and 404 responses. This makes local HTTP tests exercise the same header values and CSP as deployment. Local HTTP cannot demonstrate HSTS browser enforcement; only the response header is asserted locally. Deployed HTTPS/HSTS behavior and Cloudflare preview behavior require a separate preview check.

The browser suite covers responsive button layouts and the numeric password-length input at mobile, intermediate, and desktop widths. It does not yet cover clipboard-denial behavior, service-worker lifecycle, offline operation, or other browser engines. Install Chromium with `npx playwright install chromium`.

### 14.5 Security Testing Priorities

The following are verification goals; the current automated tests cover only the behaviors identified in the test plan's implemented-coverage summary:

- Generated passwords are never persisted.
- Passwords are never transmitted externally.
- `Math.random()` is not used for generation.
- Invalid configurations cannot generate passwords.
- Failed generation preserves the previous password.
- Storage and clipboard failures do not compromise generation.
- Offline operation does not require remote services.

Testing cannot mathematically prove the security of the cryptographic implementation. The implementation should also be reviewed against the relevant Web Crypto API behavior and established cryptographic practices.

## 15. Security Boundaries and Constraints

The following constraints apply across the architecture.

### 15.1 Password Handling

- Within the application, the currently displayed password is held in memory.
- An explicit copy action passes it to the operating-system-managed clipboard.
- Passwords are never persisted by the application.
- Passwords are never transmitted externally.
- Passwords are never logged.
- Passwords are not included in error messages or diagnostics.

### 15.2 Cryptographic Randomness

- Use `crypto.getRandomValues()`.
- Avoid modulo bias through rejection sampling.
- Use cryptographically secure shuffling.
- Never use `Math.random()` for password generation.

### 15.3 Browser API Isolation

Browser-specific functionality must be isolated in appropriate client-side modules.

The application must handle missing or unavailable browser APIs gracefully.

### 15.4 Content Security Policy

Cloudflare Pages applies the security headers generated in `out/_headers`.
The CSP denies resources by default and allows the application's same-origin
scripts, styles, fonts, images, connections, manifest, and service worker.
SHA-256 source expressions are generated from every inline script in the final
exported HTML; neither `'unsafe-inline'` nor `'unsafe-eval'` is permitted.

Because the application uses static export, CSP nonces cannot be generated per
request. The header-generation script therefore runs after both Next.js and
Serwist have completed their builds and writes the generated policy directly to
the Cloudflare Pages output directory. The local static server applies that
generated file instead of defining a second policy. Playwright installs CSP
violation capture before application scripts execute and verifies normal
hydration, generation, copying, and custom 404 behavior without violations.
Browser enforcement is therefore established locally in Chromium; deployed
Cloudflare HTTPS response-header behavior remains a separate preview check.

### 15.5 Dependency Management

Runtime dependencies should be kept minimal.

Fonts, icons, scripts, and styles should be bundled locally rather than loaded from CDNs.

The application should not introduce analytics, tracking, advertising, or unnecessary external services.

## 16. Deployment Architecture

The application will be deployed as a static site through Cloudflare Pages.

### 16.1 Build Process

The build runs `next build`, `serwist build`, and then
`scripts/generate-security-headers.mjs`. The final step hashes inline scripts
across every exported HTML file and writes the Cloudflare Pages `_headers` file
to `out/_headers`. No manually maintained headers file is copied from `public/`.

The generated static output is deployed to Cloudflare Pages.

The generated headers include the restrictive CSP, `X-Content-Type-Options`,
`Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`, and
`Strict-Transport-Security`.

### 16.2 Runtime

Cloudflare Pages serves the static application resources.

No application server is required to generate passwords or manage preferences.

### 16.3 Network Requirements

The application requires an Internet connection for its initial delivery and for receiving updates.

Once required resources are cached, core functionality is available offline.

No network connection is required for password generation, configuration changes, or local preference persistence.

## 17. Future Extensibility

The architecture intentionally separates feature functionality from shared application infrastructure.

Potential future security utilities could be added as independent feature modules.

For example:

```text
features/
├── password-generator/
├── passphrase-generator/
├── pin-generator/
└── random-string-generator/
```

Shared infrastructure such as configuration persistence, clipboard integration, application layout, and PWA functionality can be reused where appropriate.

Future features should not be introduced until they have defined requirements and a clear benefit.

## 18. Architectural Decision Summary

| Decision | Selected Approach |
|---|---|
| Framework | Next.js |
| UI | React |
| Language | TypeScript |
| Rendering | Static export |
| Hosting | Cloudflare Pages |
| Organization | Feature-oriented modular structure |
| Component design | Small, focused components |
| State management | Custom React hook |
| External state library | None |
| Password generation | Standalone TypeScript module |
| Randomness | Web Crypto API |
| Validation | Shared centralized module |
| Configuration model | Strongly typed object |
| Preference storage | Versioned localStorage service |
| Clipboard | Dedicated Clipboard API service |
| PWA integration | Serwist |
| Error handling | Local handling plus React Error Boundary |
| Styling | CSS Modules and standard CSS |
| Test execution | Node.js built-in `node:test` and `node:assert` |
| Test bundling | esbuild |
| Component testing | React Testing Library |
| Simulated DOM | jsdom |
| Real-browser end-to-end testing | Playwright (Chromium production-export smoke test and core application workflows) |

## 19. Current Implementation and Release Boundary

The directory layout, settings key and schema, Serwist integration, update
activation flow, component interfaces, and test commands described above are
implemented in the repository. The exact dependency versions are maintained
in `package.json` and `package-lock.json`.

The remaining release work is hosted acceptance: confirm Cloudflare Pages
build settings and deployed HTTPS/security-header behavior, then verify PWA,
offline, and cross-browser behavior in the deployed environment. Local
Chromium testing uses the production export but cannot establish deployed
HSTS enforcement.
