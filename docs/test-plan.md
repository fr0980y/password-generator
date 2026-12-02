# Test Plan

**Project:** Password Generator  
**Document Version:** 1.0  
**Status:** Current automated coverage and manual acceptance plan
**Last Updated:** December 1, 2026

## 1. Purpose

This document defines the testing strategy, test coverage, and acceptance criteria for the Password Generator application.

The purpose of testing is to verify that the application:

- Satisfies the approved functional requirements.
- Implements the approved architecture.
- Generates passwords using cryptographically secure randomness.
- Protects generated passwords from unintended storage or transmission.
- Behaves reliably across supported browsers and devices.
- Supports offline operation as a Progressive Web App.
- Provides an accessible and predictable user experience.

Testing will be performed incrementally throughout development rather than deferred until the application is complete.

## 2. Testing Principles

The following principles guide the testing strategy.

### 2.1 Test at the Appropriate Level

Each behavior should be tested at the lowest level that provides meaningful confidence.

For example:

- Password-generation algorithms should receive unit tests.
- React component interactions should receive component tests.
- Complete user workflows should receive end-to-end tests.

### 2.2 Test Failure Conditions

Testing must cover more than successful operation.

Particular attention should be given to:

- Invalid configuration.
- Unavailable browser APIs.
- Storage failures.
- Clipboard permission failures.
- Generation failures.
- Offline operation.
- Corrupt persisted settings.

### 2.3 Protect Sensitive Information

Tests must never rely on real user passwords or expose generated passwords in test output, screenshots, reports, or diagnostic logs.

Use synthetic test values and controlled test fixtures.

### 2.4 Avoid Fragile Tests

Tests should verify observable behavior and meaningful requirements rather than depending unnecessarily on implementation details.

### 2.5 Security Requires More Than Functional Testing

Passing automated tests does not establish cryptographic security.

Security verification must also include code review, dependency review, browser behavior inspection, and examination of the application's network activity.

---

## 3. Testing Tools and Current Status

The current test command bundles the test entry points with esbuild and runs them using Node.js's built-in test runner.

| Tool | Current status | Responsibility |
|---|---|---|
| Node.js `node:test` | Implemented | Executes the automated test cases |
| Node.js `node:assert` | Implemented | Provides test assertions |
| esbuild | Implemented | Bundles and transpiles TypeScript and TSX test entry points |
| React Testing Library | Implemented | Renders React components and supports interaction tests |
| jsdom | Implemented | Provides a simulated DOM for React tests running under Node.js |
| `@playwright/test` | Implemented; Chromium smoke test and core workflow coverage | Exercise the production export, generation/configuration, clipboard, theme behavior, and preference persistence |
| Vitest and Jest | Not adopted or installed | Neither is part of the current test infrastructure |

### 3.1 Implemented and Passing

The Node.js test command bundles and runs the generator, persistence, theme,
clipboard, hook/page, error-boundary, privacy-disclosure, and static-header test
files. The theme tests cover System resolution, explicit overrides, defaults,
and invalid preference values.

- `src/features/password-generator/password-generator.validation.test.ts`: configuration validation for the permanent 8–128 range, existing category rules, and approved character sets.
- `src/features/password-generator/password-generator.test.ts`: generated-password constraints, generation at the 128-character maximum, invalid configuration, controlled Web Crypto failures, rejection sampling, and secure shuffle behavior.
- `src/services/settings-storage.test.ts`: version-3 preference serialization, preservation of valid version-2 generator settings, theme defaults and validation, password exclusion, and simulated storage failures using an in-memory adapter.
- `src/services/theme.test.ts`: System resolution for both OS choices, explicit Light/Dark overrides, and theme-value validation.
- `src/services/clipboard.test.ts`: Clipboard API forwarding and failure handling using mocked browser globals; it does not access the operating-system clipboard.
- `src/hooks/use-password-generator.test.tsx`: hook and page initialization, generation, settings behavior, errors, keyboard interaction, and feedback using React Testing Library and jsdom. Web Crypto, storage, and clipboard behavior is controlled or mocked.
- `src/app/error.test.tsx`: error fallback and recovery interactions using React Testing Library and jsdom.
- `src/components/common/about-privacy.test.tsx`: privacy disclosure content using React Testing Library and jsdom.
- `scripts/generate-security-headers.test.mjs`: browser-normalized inline-script hash extraction, deterministic header generation across nested HTML files, and failure handling when export inputs or header output are missing or incomplete.

This passing result describes the current Node.js test run, not completion of every scenario in this plan. These Node.js tests do not establish real-browser behavior; see §3.2 for implemented browser coverage.

### 3.2 Playwright Smoke Test and Implemented Browser Workflows

Playwright is configured to run against the production export in `out/`. The Chromium suite contains the infrastructure smoke test and application workflows in `tests/e2e/application-workflows.spec.ts`. In addition to existing generator workflows, it verifies the accessible selector, System changes in Chromium's real `prefers-color-scheme` emulation, Light and Dark overrides across changes and reloads, System resumption, no password generation on theme changes, initial bootstrap ordering, theme persistence, and absence of CSP violations or `unsafe-inline`. The tests use real browser APIs, isolate state using Playwright's per-test browser contexts, and do not log generated passwords.

The build generates `out/_headers`, and Node.js tests verify inline-script
hash extraction and policy generation. The local static server applies this
generated file to root, asset, HTML, and 404 responses. Playwright verifies
the response headers, CSP enforcement, same-origin resources, custom 404
behavior, password generation, and clipboard copying. Local HTTP still does not
exercise HSTS browser enforcement. These are automated Chromium checks against
the actual production static export, not jsdom or Next.js development-server
checks.

The following browser checks remain manual acceptance work:

- Category-enforcement validation at the browser level.
- Clipboard permission failure and manual-copy fallback.
- Service-worker registration, precaching, offline reload, and update behavior.
- Cross-browser and real-device layout and compatibility in Chrome, Edge, Firefox,
  Safari, Android Chrome, and iOS Safari.
- Deployed Cloudflare HTTPS/HSTS and remaining production preview behavior.
- PWA installation where supported.
- Manual accessibility and screen-reader verification.

The browser suite covers selected responsive layouts, not the full viewport
matrix or other browser engines. Clipboard-denial, service-worker, offline, and
deployed-header behavior remain manual acceptance work. jsdom remains useful for
fast component tests but does not replace these real-browser checks.

### 3.3 Planned Coverage Catalog

The unit, component, integration, and end-to-end scenarios below are coverage goals, not a claim that every listed case is implemented. Refer to §3.1 and §3.2 for current automated and browser-test coverage; checked browser cases have corresponding Chromium workflow tests.

---

## 4. Unit Testing Strategy

Unit tests should provide thorough coverage of the application's independent business logic and browser service abstractions.

The cases in this section define target coverage. The current suite covers a subset; see §3.1 for the specific implemented test files and §3.2 for browser-only gaps.

### 4.1 Configuration Validation

Test the centralized configuration validation module.

| Test ID | Scenario | Expected Result |
|---|---|---|
| UT-001 | All categories enabled | Valid configuration |
| UT-002 | Only uppercase enabled | Valid configuration |
| UT-003 | Only lowercase enabled | Valid configuration |
| UT-004 | Only numbers enabled | Valid configuration |
| UT-005 | Only symbols enabled | Valid configuration |
| UT-006 | No categories enabled | Invalid configuration |
| UT-007 | Minimum password length | Valid configuration when other rules are satisfied |
| UT-008 | Length 40 | Valid configuration |
| UT-008a | Length 41 | Valid configuration |
| UT-008b | Length 128 | Valid configuration |
| UT-009 | Length below minimum | Invalid configuration |
| UT-010 | Length 129 | Invalid configuration |
| UT-011 | Directly supplied length below the minimum with enforcement enabled | Invalid configuration; the category-count guard is also defensive |
| UT-012 | Directly supplied length below the minimum with enforcement disabled | Invalid configuration because the supported minimum still applies |
| UT-013 | Invalid length data type | Invalid configuration |
| UT-014 | Invalid category values | Invalid configuration |

Validation must return the agreed structured result:

```ts
interface ValidationResult {
  isValid: boolean;
  errors: string[];
}
```

### 4.2 Character Sets

Verify that each character category contains exactly the approved characters.

| Test ID | Scenario | Expected Result |
|---|---|---|
| UT-020 | Uppercase character set | Contains approved uppercase letters |
| UT-021 | Lowercase character set | Contains approved lowercase letters |
| UT-022 | Number character set | Contains digits 0–9 |
| UT-023 | Symbol character set | Contains only approved symbols |
| UT-024 | Ambiguous-character exclusion | Removes uppercase I/O, lowercase l, and digits 0/1 |
| UT-025 | Ambiguous characters included | Retains all approved characters |

### 4.3 Password Generation

Verify the generation algorithm independently of React and the user interface.

| Test ID | Scenario | Expected Result |
|---|---|---|
| UT-030 | Generate password with default settings | Valid 20-character password |
| UT-031 | Generate minimum-length password | Correctly generates 8 characters |
| UT-032 | Generate maximum-length password | Correctly generates 128 characters |
| UT-033 | All categories enabled | Output uses only approved character sets |
| UT-034 | Single category enabled | Output contains only that category |
| UT-035 | Multiple categories enabled | Output contains only selected categories |
| UT-036 | Required-category enforcement enabled | At least one character from each selected category |
| UT-037 | Required-category enforcement disabled | No category-presence guarantee |
| UT-038 | Ambiguous-character exclusion enabled | No excluded characters appear |
| UT-039 | Invalid configuration supplied directly to generator | Appropriate error is thrown |
| UT-040 | Web Crypto unavailable | Generation fails safely |
| UT-041 | Web Crypto throws an error | Generation fails safely |
| UT-042 | Random-number request fails | No partial password is returned |
| UT-043 | Secure shuffle | Output remains valid and has the expected length |
| UT-044 | Multiple generations | Each result independently satisfies the configuration |

### 4.4 Cryptographic Randomness

Test the random-number handling implementation independently.

Verify:

- `crypto.getRandomValues()` is used.
- `Math.random()` is never used.
- Rejection sampling rejects values outside the acceptable range.
- Accepted values map correctly to character indexes.
- Randomness requests handle the Web Crypto API's typed-array limits correctly.
- Shuffling uses cryptographically secure random values.
- Random-number failures propagate safely.

Use a controllable or mocked random-number source to test edge cases deterministically.

Do not attempt to prove cryptographic security through statistical distribution tests alone.

### 4.5 Settings Storage

| Test ID | Scenario | Expected Result |
|---|---|---|
| UT-050 | No saved settings | Defaults are returned |
| UT-051 | Saved length above 40 | Saved configuration is restored |
| UT-051a | Legacy optional length-toggle field with valid length 128 | Field is ignored and length is restored |
| UT-052 | Save settings | Correct versioned structure is stored |
| UT-053 | Reset settings | Defaults are persisted |
| UT-054 | Corrupt JSON | Application recovers using defaults |
| UT-055 | Missing settings object | Application recovers safely |
| UT-056 | Unsupported schema version | Application recovers safely |
| UT-057 | Invalid persisted values | Invalid values are not accepted |
| UT-058 | localStorage unavailable | In-memory operation remains possible |
| UT-059 | localStorage read failure | Application recovers safely |
| UT-060 | localStorage write failure | Application continues operating with a warning |
| UT-061 | Password exclusion | No generated password is persisted |
| UT-062 | Missing theme in saved settings | System is selected |
| UT-063 | Invalid theme in valid settings | Generator preferences are preserved and theme defaults to System |
| UT-064 | Valid version-2 settings | Generator preferences are preserved and theme defaults to System |
| UT-065 | Valid theme preference | System, Light, or Dark round-trips through storage |
| UT-066 | Restore Defaults | Generator defaults and System are persisted |

### 4.6 Clipboard Service

| Test ID | Scenario | Expected Result |
|---|---|---|
| UT-070 | Clipboard API available | Text is copied successfully |
| UT-071 | Clipboard API unavailable | Service reports failure |
| UT-072 | Permission denied | Service reports failure |
| UT-073 | Clipboard write rejects | Service reports failure |
| UT-074 | Empty or invalid input | Behavior follows the service contract |
| UT-075 | Service failure | No password is logged or persisted |

---

## 5. Component Testing Strategy

Component tests should verify visible behavior and interactions.

The cases in this section define target coverage. The current React Testing Library tests cover selected page, error-fallback, and privacy-disclosure behavior; they do not establish every listed component or visual requirement.

### 5.1 Password Display

Verify:

- The displayed password is visible as plain text.
- The password is selectable.
- A monospaced presentation is used.
- Long passwords remain accessible.
- A generation failure does not clear the previous password.
- The display does not expose a show/hide toggle.

### 5.2 Configuration Controls

Verify:

- The password length control displays its current value.
- The same numeric input and adjacent decrement/increment buttons are visible at mobile, intermediate, and desktop widths.
- Decrement appears before the input and increment after it; the row fills its parent width, the input flexes, and its number is centered.
- Initial mouse and keyboard focus selects the entire number, typing replaces it, and cursor movement allows partial edits afterward.
- The input starts at 20, has minimum 8, maximum 128, and step 1; helper text shows the permanent range.
- Single-digit and multi-digit valid values commit on Enter or blur and persist through localStorage.
- Empty, incomplete, and out-of-range values remain temporary while editing and restore the last valid value on commit.
- Each button changes the valid draft or configured length by exactly one, has an accessible name, and is keyboard accessible.
- Decrement is disabled at 8 and increment is disabled at 128.
- Direct entry of 40, 41, and 128 commits successfully; values below 8 or above 128 are rejected.
- Length changes persist in localStorage and do not generate or replace a password.
- Restore Defaults restores length 20.
- Changing length updates configuration.
- Each character-category checkbox updates independently.
- Ambiguous-character exclusion updates configuration.
- Category enforcement updates configuration.
- Invalid configuration is communicated clearly.
- Configuration changes do not automatically regenerate the password.

### 5.3 Theme Selector

The production Chromium workflow verifies the accessible native selector,
keyboard selection, selected value, System preference updates, manual
overrides, System resumption, saved selection across reload, and unchanged
password/Web Crypto call count for theme-only changes.

### 5.3 Generate Button

Verify:

- Generate and Copy are inside the password card directly below the password field.
- There is no separate Generate button below the configuration.
- The button invokes password generation.
- A valid configuration permits generation.
- An invalid configuration prevents generation.
- A successful generation updates the displayed password.
- A failed generation preserves the previous password.
- Keyboard activation works.

### 5.4 Copy Button

Verify:

- The button copies the currently displayed password.
- Successful copying displays temporary confirmation.
- Failed copying displays an understandable error.
- Manual-copy instructions are available after failure.
- Copying does not depend on whether the current configuration matches the displayed password.

### 5.5 Restore Defaults

Verify:

- All configuration settings return to their defaults.
- Restored settings are persisted when possible.
- Restore Defaults is right-aligned within the configuration area, separated from nearby controls, and retains a touch target of at least 44px.
- Restore Defaults can be activated using the keyboard.
- The displayed password remains unchanged.
- The user receives appropriate feedback.

### 5.6 Application Feedback

Verify:

- Success messages are communicated accessibly.
- Error messages are understandable.
- Persistent warnings remain visible while applicable.
- Temporary messages disappear as intended.
- Feedback does not cause disruptive layout changes.

### 5.7 About/Privacy

Verify:

- The section can be expanded and collapsed.
- Keyboard interaction works.
- Expanded/collapsed state is communicated to assistive technology.
- Required privacy information is present.
- The application version is displayed.

---

## 6. Integration Testing Strategy

Integration tests verify that independently implemented modules work together correctly.

The scenarios below are coverage goals. The hook/page test exercises several interactions among the UI, hook, and services, but the table is not a completion record; in particular, service-worker update behavior is not currently tested.

Important integration scenarios include:

| Test ID | Scenario | Expected Result |
|---|---|---|
| IT-001 | Configuration changed and Generate selected | New password uses updated settings |
| IT-002 | Configuration changed without Generate | Displayed password remains unchanged |
| IT-003 | Settings saved and application reinitialized | Saved configuration is restored |
| IT-004 | Application reinitialized | Fresh password is generated |
| IT-005 | Restore Defaults selected | Defaults saved without changing password |
| IT-006 | Generation fails | Previous password remains displayed |
| IT-007 | Clipboard succeeds | Current displayed password is copied |
| IT-008 | Clipboard fails | UI displays manual-copy fallback |
| IT-009 | Storage unavailable | Application remains functional |
| IT-010 | Invalid persisted settings | Application recovers using valid defaults |
| IT-011 | Web Crypto unavailable | Generation is disabled and an understandable error is displayed |
| IT-012 | Application update available | Current session continues uninterrupted |

These tests should focus on interactions between the custom hook, services, generator, and UI.

---

## 7. End-to-End Testing Strategy

Playwright runs an infrastructure smoke test and core application workflows against
the production static export. Checked cases below are implemented in Chromium;
unchecked cases remain manual acceptance testing and are not additional missing
MVP implementation work.

End-to-end tests should verify complete workflows in a real browser environment.

### 7.1 First Launch

- [x] Open the application with no previously saved settings.
- [x] Verify default settings are loaded.
- [x] Verify the control maximum is always 128 and no length-toggle control is present.
- [x] Verify Generate and Copy are inside the password card and no duplicate Generate action exists.
- [x] Verify a password is generated automatically.
- [x] Verify the password has the expected default length.
- [x] Verify all default character categories are enabled.
- [x] Verify the configuration is valid.
- [x] Verify System is selected by default and resolves to the current browser color scheme.

### 7.2 Subsequent Launch

- [x] Change configuration settings.
- [x] Select a length above 40.
- [x] Reload the application.
- [x] Verify settings are restored.
- [x] Verify the length above 40 is retained.
- [x] Verify a fresh password is generated.
- [x] Verify the previous password is not restored.
- [x] Verify explicit Light and Dark selections persist across reloads.

### 7.3 Generation Workflow

- [x] Change password length.
- [x] Change character categories.
- [x] Change ambiguous-character exclusion.
- [x] Verify the control maximum remains 128 while editing lengths above 40.
- [ ] Change category enforcement.
- [x] Verify the displayed password remains unchanged while settings are modified.
- [x] Select Generate Password.
- [x] Verify the new password satisfies the selected configuration.

### 7.4 Clipboard Workflow

- [x] Generate a password.
- [x] Select Copy.
- [x] Verify the clipboard contains the displayed password.
- [x] Verify success feedback appears and clears after its configured interval.
- [ ] Simulate clipboard failure.
- [ ] Verify understandable failure feedback and manual-copy instructions.

### 7.5 Restore Defaults Workflow

- [x] Change configuration settings, including a length above 40.
- [ ] Generate a password.
- [x] Select Restore Defaults.
- [x] Verify the length returns to 20.
- [ ] Verify the displayed password remains unchanged.
- [ ] Reload the application.
- [ ] Verify defaults remain saved.

### 7.6 Validation Workflow

- [x] Disable all character categories.
- [x] Verify generation is prevented.
- [x] Verify the validation message is clear.
- [x] Enable categories.
- [x] Verify validation recovers.
The category-count validation cannot be triggered independently through the
current UI: password length cannot be committed below 8 and there are at most
four selected categories. Generator-level validation still retains this
defensive constraint.

### 7.7 Storage Failure Workflow

- [ ] Simulate unavailable localStorage.
- [ ] Verify the application displays the required warning.
- [ ] Verify configuration changes continue to work in memory.
- [ ] Verify password generation continues to work.
- [ ] Verify the application does not repeatedly interrupt the user with errors.

### 7.8 Offline Workflow

- [ ] Load the application while online.
- [ ] Allow required resources to be cached.
- [ ] Disconnect the network.
- [ ] Reload the application.
- [ ] Verify the application loads.
- [ ] Generate a password.
- [ ] Change configuration.
- [ ] Verify core functionality remains available offline.

### 7.9 PWA Update Workflow

- [ ] Install or load a cached application version.
- [ ] Deploy a newer application version.
- [ ] Verify the active session is not interrupted.
- [ ] Verify the new version becomes available after refresh or a subsequent launch.
- [ ] Verify cached resources are updated correctly.
- [ ] Keep multiple tabs open in the same browser profile and verify the update
      waits without taking over those tabs. After the other tabs close, verify
      it activates only on a subsequent launch or refresh.
- [ ] Interrupt an update download and verify the current worker and cached
      application remain usable.

### 7.10 Theme Workflow

- [x] Verify System changes when the browser color scheme changes.
- [x] Verify Light and Dark ignore system changes.
- [x] Verify choosing System resumes media-query updates and persists `system`.
- [x] Verify keyboard operation and the selected option.
- [x] Verify the saved theme is applied by the pre-paint script before hydration.
- [x] Verify the production CSP allows the generated hash without `unsafe-inline`.
- [x] Verify theme-only interactions do not generate or replace a password.

---

## 8. Security and Privacy Testing

Security and privacy verification are critical release requirements.

The checks below distinguish implemented local verification from outstanding
coverage. A checked item has source-review or automated local evidence; it does
not imply deployed verification. Node.js tests cover the generator,
persistence, and service contracts; Playwright verifies selected browser
workflows, same-origin requests, generated headers, and CSP enforcement against
the production static export. Deployed HTTPS/HSTS, service-worker/offline
behavior, and unchecked items remain unverified.

### 8.1 Password Handling

Verify that:

- [x] Passwords are generated locally.
- [x] Passwords are never sent to an application server.
- [x] Passwords are never sent to third-party services.
- [x] Passwords are never written to localStorage.
- [x] Passwords are never written to sessionStorage.
- [x] Passwords are not stored in IndexedDB.
- [x] Passwords are not included in URL parameters.
- [x] Passwords are not included in console output.
- [x] Passwords are not included in application error messages.
- [x] Passwords are not included in test diagnostics or screenshots.

The application must not implement password history or other application-managed password persistence.

### 8.2 Randomness

Verify that:

- [x] Web Crypto is used for random-number generation.
- [x] `Math.random()` is not used for password generation or shuffling.
- [x] Rejection sampling is implemented correctly.
- [x] The final password satisfies all selected constraints.
- [x] There is no insecure fallback when Web Crypto is unavailable.

### 8.3 Network Activity

Use browser developer tools or automated network inspection to verify that:

- [x] Password generation causes no network requests.
- [x] Configuration changes cause no network requests.
- [x] Copying a password causes no application network request.
- [x] No analytics or tracking requests occur.
- [x] No advertising requests occur.
- [x] No unnecessary third-party runtime requests occur.

Normal requests for application delivery and updates are expected.

### 8.4 Browser Storage

Inspect browser storage to verify that:

- [x] Only the approved settings structure is persisted.
- [x] The stored structure includes a schema version.
- [x] No generated password is present.
- [x] No password history is present.
- [x] No unnecessary user information is stored.

### 8.5 Clipboard

Verify that:

- [x] Clipboard access occurs only following explicit user interaction.
- [x] Clipboard failures are handled safely.
- [x] The application does not attempt to read clipboard contents.
- [x] Clipboard contents are not retained by the application.

### 8.6 Dependencies and Content Security Policy

Verify that:

- [x] Production dependencies are reviewed.
- [x] Unnecessary dependencies are removed.
- [ ] Known dependency vulnerabilities are reviewed and addressed.
- [x] The Content Security Policy is appropriate for the application.
- [x] The policy does not permit unnecessary external script execution.
- [ ] The application works under the deployed security policy.

The static build generates Cloudflare Pages headers, and Node.js tests verify
the hash generator. Playwright applies `out/_headers` through the local static
server, checks the response headers and CSP directives, and captures CSP
violations before application scripts execute. These checks cover browser
enforcement in local Chromium; deployed response-header behavior and HTTPS/HSTS
still require Cloudflare Pages preview verification.

### 8.7 Service Worker

Verify that:

- [x] The service worker only caches intended application resources.
- [x] No generated password is written to Cache Storage.
- [x] No sensitive information is included in cached requests or responses.
- [ ] Cache updates do not break application functionality.
- [ ] Offline behavior does not introduce unexpected network dependencies.

---

## 9. Accessibility Testing

Accessibility is evaluated through a combination of implemented component
checks and manual interaction. The automated suite checks selected keyboard
interactions and accessible feedback in jsdom and Chromium workflows where
applicable.

The current suite does not include axe-core or real screen-reader/browser testing;
the checks below remain manual acceptance work. No additional automated
accessibility dependency is required before deployment or manual testing.

### 9.1 Automated Accessibility Checks

Use an accessibility testing tool such as axe-core, integrated with component or browser tests where appropriate.

Check for:

- Missing accessible names.
- Invalid semantic structures.
- Insufficient contrast.
- Improper form labeling.
- Invalid ARIA usage.
- Incorrect heading hierarchy.

Automated tools cannot identify every accessibility problem.

### 9.2 Manual Accessibility Checks

Verify:

- [ ] All controls are reachable by keyboard.
- [ ] Focus order is logical.
- [ ] Focus indicators are visible.
- [ ] Buttons can be activated using standard keyboard controls.
- [ ] Checkboxes work with keyboard interaction.
- [ ] Validation feedback is understandable.
- [ ] Dynamic success and error messages are announced appropriately.
- [ ] About/Privacy disclosure works with keyboard and assistive technology.
- [ ] Browser zoom does not break the interface.
- [ ] Reduced-motion preferences are respected.

### 9.3 Screen Reader Testing

Perform representative manual checks using available screen readers.

Verify that:

- Labels are announced correctly.
- Password content is accessible.
- Configuration controls communicate their states.
- Validation messages are discoverable.
- Dynamic feedback is communicated appropriately.

---

## 10. Responsive and Browser Compatibility Testing

The Chromium production-export suite verifies stacked, equal-width, and 2:1 button
layouts at representative narrow, intermediate, and desktop viewport widths.
Cross-browser and real-device behavior remains manual Phase 10 acceptance testing.

### 10.1 Responsive Layouts

Test representative viewport sizes:

| Category | Example Viewport |
|---|---|
| Small mobile | 320 × 568 |
| Standard mobile | 390 × 844 |
| Large mobile | 430 × 932 |
| Tablet | 768 × 1024 |
| Desktop | 1366 × 768 |
| Large desktop | 1920 × 1080 |

These are representative test dimensions, not exclusive supported sizes.

Verify:

- No unintended horizontal page scrolling.
- The numeric password-length input and both adjustment buttons remain visible and usable.
- Password text remains accessible.
- Controls remain usable.
- Layout spacing remains consistent.
- Touch targets remain comfortable.
- Content does not overlap or become clipped.

### 10.2 Browser Coverage

Test current stable versions of:

- Chrome.
- Edge.
- Firefox.
- Safari.

Where practical, also test:

- Android Chrome.
- iOS Safari.

Browser-specific PWA capabilities may differ. Differences in installation, service worker behavior, and clipboard support should be documented rather than treated automatically as application defects.

---

## 11. Performance Testing

The application should remain lightweight and responsive.

Verify:

- [ ] Initial application load is reasonably fast.
- [ ] Password generation completes promptly.
- [ ] Configuration changes do not cause unnecessary rendering work.
- [ ] No unnecessary runtime dependencies are loaded.
- [ ] Offline startup is responsive.
- [ ] Application assets are appropriately sized.
- [ ] No significant performance regression is introduced by PWA functionality.

Password generation should not require a loading experience that makes normal usage feel slow.

Performance testing should focus on practical user experience rather than arbitrary optimization targets.

---

## 12. Test Environments

The current automated suite runs under Node.js and uses jsdom for selected React
tests. Chromium Playwright also runs against the completed static export and
the generated security configuration. The Cloudflare Pages Preview and production
deployments below remain manual verification environments; they are not
substituted for by the local HTTP Playwright server.

### Development

Used for:

- Unit tests.
- Component tests.
- Integration tests.
- Rapid debugging.

### Local Production Build

Used for:

- Static export verification.
- Automated Chromium production-export testing.
- CSP and response-header enforcement in the production-like local server.
- Service worker behavior.
- Generated security-header file and CSP hash-generation checks.

Local HTTP can verify CSP and generated headers in Chromium, but it cannot
establish deployed HTTPS or HSTS browser behavior.

### Cloudflare Pages Preview

Used for:

- Deployment verification.
- HTTPS behavior.
- PWA installation.
- Offline functionality.
- Production-like network and browser behavior.

### Production

Used for:

- Final smoke testing.
- Release verification.
- Monitoring for unexpected deployment issues.

Do not use real passwords or sensitive personal information in any test environment.

---

## 13. Test Automation and Execution

Testing should be integrated into the normal development workflow.

The currently available project commands are:

- `npm test` bundles and runs the current Node.js test suite.
- `npm run lint` runs ESLint.
- `npm run build` builds the static export and service worker.
- `npx playwright install chromium` installs the Chromium browser used by Playwright.
- `npm run test:e2e` builds the production export, then runs the Playwright smoke and workflow tests.
- `npm run test:e2e:quick` runs Playwright against an already-built export; run `npm run build` first to avoid using stale output.
- `npm run preview` serves an already-built static export through the existing local static server for manual production-like preview.

Playwright covers the automated workflows checked in §7. Remaining browser,
device, PWA, offline, and deployed-header scenarios are manual acceptance tests.
There is no test-coverage script. `npx tsc --noEmit` runs the TypeScript check.

### Recommended Execution Sequence

During development:

1. Run the relevant unit tests.
2. Run affected component tests.
3. Run relevant integration tests.
4. Run linting and TypeScript checks.

Before a release, use this sequence. The E2E command rebuilds the production
export; there is no coverage-generation script in the current package:

1. Run `npm test`.
2. Run `npm run lint` and `npx tsc --noEmit`.
3. Run `npm run build`.
4. Run `npm run test:e2e`.
5. Complete remaining security, accessibility, cross-browser, offline, and
   deployed-environment acceptance checks.

---

## 14. Test Coverage Expectations

Testing should prioritize meaningful behavioral coverage rather than maximizing a numerical coverage percentage.

Recommended initial targets:

| Area | Target |
|---|---|
| Password generation | 100% of critical algorithm branches |
| Configuration validation | 100% of validation rules |
| Settings persistence | All defined success and failure behaviors |
| Clipboard service | All defined success and failure behaviors |
| React components | All primary user interactions |
| Integration | All critical application workflows |
| End-to-end | All MVP acceptance workflows |
| Security and privacy | All applicable security requirements verified |

Code coverage is a diagnostic tool, not proof of correctness or security.

A test suite with high line coverage can still miss important behavioral defects.

---

## 15. Defect Classification

Issues discovered during testing should be classified by severity.

| Severity | Description | Release Impact |
|---|---|---|
| Critical | Security failure, password exposure, insecure randomness, or major data-integrity failure | Release blocked |
| High | Major functionality broken or important requirements unmet | Release blocked |
| Medium | Significant usability or compatibility issue with a reasonable workaround | Generally resolve before release |
| Low | Minor visual or nonessential behavior issue | May be deferred with documentation |

Any issue involving unintended password storage, transmission, or exposure must be treated as critical.

---

## 16. Release Acceptance Criteria

The application is ready for its initial release when:

- [x] All critical unit tests pass.
- [x] All primary component interactions covered by the current suite pass.
- [x] All critical integration workflows covered by the current suite pass.
- [ ] All MVP end-to-end workflows pass.
- [x] No unresolved critical or high-severity defects have been identified in the current review.
- [x] Password generation uses the approved cryptographic implementation.
- [x] No insecure random-number fallback exists.
- [x] Generated passwords are not persisted or transmitted by the application.
- [x] Storage and clipboard failure scenarios covered by automated tests are handled correctly.
- [ ] Offline functionality has been verified.
- [ ] PWA update behavior has been verified.
- [ ] Responsive behavior has been verified.
- [ ] Accessibility checks have been completed.
- [x] Production build and static export succeed.
- [ ] Security and privacy verification is complete.
- [ ] The deployed application passes its final smoke test.

---

## 17. Test Plan Maintenance

This document should evolve as implementation progresses.

When new functionality is introduced:

1. Identify the relevant test level.
2. Add appropriate test scenarios.
3. Implement automated tests where practical.
4. Update release acceptance criteria when necessary.

When requirements or architecture change, review affected tests to ensure they remain accurate.

Test cases should not be retained merely because they once reflected an implementation detail that is no longer relevant.

---

## 18. Document Relationships

This document supports and verifies the requirements and technical direction established by:

- `product-requirements.md`
- `functional-requirements.md`
- `architecture.md`
- `architecture-decisions.md`
- `implementation-plan.md`
- `ui-ux-specification.md`

The Functional Requirements document defines what the application must do.

The Architecture document defines how it is structured.

The UI/UX Specification defines how users interact with it.

This Test Plan defines how we verify that the implementation satisfies those expectations.
