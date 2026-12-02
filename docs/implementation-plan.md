# Implementation Plan

**Project:** Password Generator
**Document Version:** 1.0
**Status:** Active release plan; deployed acceptance remains
**Last Updated:** December 1, 2026

## 1. Purpose

This document defines the implementation roadmap for the Password Generator application.

It translates the approved Product Requirements, Functional Requirements, Architecture, and Architecture Decision Records into an ordered set of development phases and deliverables.

The plan is intended to:

- Provide a clear implementation sequence.
- Identify dependencies between development activities.
- Establish completion criteria for each phase.
- Keep implementation aligned with the approved architecture and requirements.
- Provide a practical roadmap without unnecessarily restricting implementation details.

The implementation should prioritize correctness, security, privacy, maintainability, and a straightforward user experience.

## 2. Implementation Principles

The following principles will guide development:

1. **Follow the approved architecture.** Avoid introducing new frameworks, services, or architectural patterns without a clear reason.
2. **Build incrementally.** Complete and verify foundational functionality before building on top of it.
3. **Keep core functionality independent.** Password generation, validation, persistence, and clipboard functionality should have clearly defined responsibilities.
4. **Test as functionality is developed.** Do not defer all testing until the end.
5. **Protect sensitive information.** Generated passwords must never be logged, persisted, transmitted, or included in diagnostics.
6. **Prefer simple solutions.** Avoid abstractions and dependencies that do not provide meaningful value.
7. **Maintain documentation.** Update affected requirements, architecture, and decision records when implementation reveals a necessary change.

## 3. Implementation Overview

Development will proceed through the following phases.

| Phase | Description | Status |
|---|---|---|
| 1 | Project Foundation | Foundation complete; hosting integration, starter cleanup, and formatting baseline remain |
| 2 | PWA Foundation | Implemented; offline and installation acceptance remain |
| 3 | Core Types and Configuration Validation | Completed |
| 4 | Password Generation Engine | Implemented; exhaustive category-combination tests remain |
| 5 | Settings Persistence | Completed |
| 6 | Clipboard Service | Implemented; secure-context verification remains |
| 7 | User Interface | Implemented; manual accessibility acceptance remains |
| 8 | Application Integration and Error Handling | Completed |
| 9 | Testing and Security Verification | Local automated/static verification complete; browser, device, PWA, accessibility, and deployed acceptance remain |
| 10 | Deployment and Release | Remaining |
| 11 | Password Actions and Extended Lengths | Completed |

The phases are ordered by dependency, although some independent tasks may be developed in parallel where practical.

---

## 4. Phase 1 — Project Foundation

### Objective

Verify the existing project configuration and establish a clean, maintainable development foundation.

The project already exists in GitHub. Verify the Cloudflare Pages integration
and settings rather than assuming the earlier hosting setup remains active.

### Tasks

- [x] Review the existing project structure.
- [x] Review `package.json` and installed dependencies.
- [x] Review Next.js configuration.
- [x] Verify TypeScript configuration.
- [x] Verify ESLint configuration.
- [ ] Verify the existing GitHub repository and Cloudflare Pages integration; hosted settings remain unverified.
- [x] Configure Next.js static export.
- [x] Verify that the application builds successfully.
- [x] Establish the agreed source directory and project organization.
- [x] Create the initial documentation and feature directories.
- [ ] Remove unused starter content and unnecessary dependencies (unused Next.js starter SVGs remain under `public/`).
- [ ] Establish baseline formatting and linting conventions (a formal formatting standard has not been established).

### Deliverables

- Verified Next.js project.
- Working TypeScript configuration.
- Static export configuration.
- Initial project directory structure.
- Successful production build.

### Completion Criteria

The project builds successfully and produces static output. Cloudflare Pages
integration, unused starter-content cleanup, and a formal formatting baseline
remain to be verified or completed.

---

## 5. Phase 2 — PWA Foundation

### Objective

Establish the Progressive Web App infrastructure and verify compatibility with the static-export architecture.

### Tasks

- [x] Verify compatibility between the selected Next.js version, static export, and Serwist.
- [x] Install and configure Serwist.
- [x] Configure service worker generation and registration.
- [x] Create the web app manifest.
- [x] Create application icons in the required sizes.
- [x] Configure application name, description, theme color, and display behavior.
- [x] Configure precaching for the application shell and required static resources.
- [x] Establish appropriate caching behavior for application assets.
- [x] Implement the agreed non-interruptive update strategy.
- [ ] Verify that cached application resources support offline startup.
- [x] Verify that no unnecessary external runtime dependencies are introduced.

### Deliverables

- Configured PWA infrastructure.
- Web app manifest.
- Application icons.
- Generated service worker.
- Initial offline-capable application shell implementation (runtime behavior not yet verified).

### Completion Criteria

The static-export PWA infrastructure, manifest, icons, and precaching are
implemented and build successfully. Installation, offline startup, and offline
operation have not yet been verified and remain release acceptance work.

---

## 6. Phase 3 — Core Types and Configuration Validation

### Objective

Implement the shared data structures, default configuration, character definitions, and validation rules required by the password generator.

### Tasks

- [x] Define the `PasswordConfiguration` interface.
- [x] Define the default configuration.
- [x] Define the allowed password length range.
- [x] Define the four character categories.
- [x] Define ambiguous-character exclusion rules.
- [x] Implement centralized configuration validation.
- [x] Implement validation for at least one enabled character category.
- [x] Implement validation for minimum password length when category enforcement is enabled.
- [x] Define a consistent validation result structure.
- [x] Create unit tests covering valid and invalid configurations.

### Deliverables

- `password-generator.types.ts`
- `password-generator.constants.ts`
- `password-generator.validation.ts`
- Configuration validation tests.

### Completion Criteria

Configuration types and validation rules accurately represent the approved functional requirements and are independently testable.

---

## 7. Phase 4 — Password Generation Engine

### Objective

Implement the core password-generation algorithm independently of React and the user interface.

This is the most security-sensitive functional component of the application.

### Tasks

- [x] Implement secure random number generation using Web Crypto.
- [x] Implement rejection sampling to eliminate modulo bias.
- [x] Implement character-pool construction based on configuration.
- [x] Implement ambiguous-character exclusion.
- [x] Implement required-category character selection.
- [x] Implement secure shuffling of the completed password.
- [x] Ensure the generator independently validates its input.
- [x] Implement explicit failure handling when Web Crypto is unavailable.
- [x] Ensure failures never produce partial or invalid passwords.
- [x] Verify that no insecure random-number fallback exists.
- [x] Implement generator unit tests for core constraints, failure cases, bounds, rejection sampling, and shuffling.
- [ ] Exercise every enabled-category combination in generator tests.

### Testing Considerations

Tests should cover:

- All character categories individually.
- Every combination of enabled categories.
- Minimum and maximum password lengths.
- Ambiguous-character exclusion.
- Required-category enforcement.
- Category enforcement disabled.
- Invalid configurations.
- Web Crypto unavailable or failing.
- Random-number edge cases.
- Shuffle behavior.
- Password length and character-set correctness.

Statistical testing may be used as an additional diagnostic, but must not be treated as proof of cryptographic security.

### Deliverables

- `password-generator.ts`
- Generator unit tests.

### Completion Criteria

The generator produces valid passwords using cryptographically secure randomness, satisfies all configured constraints, and handles failures safely.

---

## 8. Phase 5 — Settings Persistence

### Objective

Implement reliable persistence of user preferences without ever storing generated passwords.

### Tasks

- [x] Implement the settings storage service.
- [x] Define the versioned localStorage data structure.
- [x] Implement `loadSettings()`.
- [x] Implement `saveSettings()`.
- [x] Implement `resetSettings()`.
- [x] Validate persisted values before using them.
- [x] Handle missing, corrupt, and incompatible stored settings.
- [x] Implement graceful fallback when localStorage is unavailable.
- [x] Ensure the application can continue operating with in-memory settings.
- [x] Implement the agreed persistent storage warning.
- [x] Verify that only approved generator and theme preferences are persisted.

### Deliverables

- `settings-storage.ts`
- Storage service tests.

### Completion Criteria

Preferences load and save correctly, invalid persisted data is handled safely, and storage failures do not prevent password generation.

No generated password is ever written to localStorage.

---

## 9. Phase 6 — Clipboard Service

### Objective

Implement the application's clipboard functionality using the browser Clipboard API.

### Tasks

- [x] Implement `copyToClipboard(text: string): Promise<void>`.
- [ ] Verify secure-context requirements in a deployed HTTPS browser context.
- [x] Handle successful clipboard writes.
- [x] Handle denied permissions and unavailable clipboard functionality.
- [x] Ensure the service does not store, log, or otherwise retain copied passwords.
- [x] Implement service-level tests using mocked browser APIs.

### Deliverables

- `clipboard.ts`
- Clipboard service tests.

### Completion Criteria

The service can copy text when supported and reports failures cleanly without introducing any password-persistence behavior.

---

## 10. Phase 7 — User Interface

### Objective

Build the responsive application interface and connect it to the underlying functionality.

The interface should be simple, approachable, and focused on generating and copying passwords.

### Tasks

#### Application Layout

- [x] Implement the main application layout.
- [x] Establish global styles and design tokens.
- [x] Implement responsive layouts for desktop and mobile.
- [x] Establish consistent spacing, typography, and control styling.

#### Password Display

- [x] Implement the password display component.
- [x] Display generated passwords as plain text.
- [x] Use a monospaced font.
- [x] Ensure passwords can be selected manually.
- [x] Implement the Copy button.
- [x] Provide clear copy-success and copy-failure feedback.

#### Configuration Controls

- [x] Implement the password length control.
- [x] Implement uppercase, lowercase, number, and symbol toggles.
- [x] Implement ambiguous-character exclusion.
- [x] Implement required-category enforcement.
- [x] Display configuration validation feedback.
- [x] Implement Restore Defaults.

#### Generation Controls

- [x] Implement the Generate button.
- [x] Ensure changing settings does not automatically regenerate the password.
- [x] Ensure generation occurs only through the explicit Generate action or initial application initialization.

#### Application Information

- [x] Implement the About/Privacy section.
- [x] Explain local password generation.
- [x] Explain the use of Web Crypto.
- [x] Explain local preference persistence.
- [x] Explain offline support.
- [x] Explain that passwords are not transmitted or stored by the application.
- [x] Explain the distinction between application storage and the operating system clipboard.
- [x] Display the application version.

#### Accessibility

- [x] Provide accessible labels for all controls.
- [ ] Verify keyboard navigation.
- [ ] Verify screen-reader compatibility.
- [x] Provide visible focus indicators.
- [ ] Verify appropriate contrast.
- [x] Ensure feedback is communicated accessibly.

Accessible labels, focus indicators, native controls, and live feedback are
implemented. Manual keyboard-navigation, screen-reader, and contrast
acceptance testing remains outstanding.

### Deliverables

- Main application interface.
- Password display and copy controls.
- Configuration controls.
- About/Privacy information.
- Responsive styling.

### Completion Criteria

The interface implementation supports the approved workflows and responsive
layouts. Manual keyboard, screen-reader, contrast, cross-browser, and
real-device acceptance remains outstanding.

---

## 11. Phase 8 — Application Integration and Error Handling

### Objective

Connect all application layers and implement the complete initialization, interaction, and recovery workflows.

### Tasks

- [x] Implement `use-password-generator.ts`.
- [x] Coordinate configuration state.
- [x] Coordinate generated password state.
- [x] Implement first-launch initialization using default settings.
- [x] Implement subsequent initialization using persisted settings.
- [x] Generate a fresh password on every application initialization.
- [x] Ensure previously generated passwords are never restored.
- [x] Implement automatic persistence of configuration changes.
- [x] Implement Restore Defaults behavior without changing the currently displayed password.
- [x] Implement Copy behavior using the currently displayed password.
- [x] Ensure generation failures preserve the previous password.
- [x] Implement Web Crypto unavailable behavior.
- [x] Implement localStorage unavailable behavior.
- [x] Implement clipboard failure behavior and manual-copy fallback.
- [x] Implement the React Error Boundary.
- [x] Verify that unexpected rendering failures display an appropriate recovery interface.
- [x] Ensure sensitive password data never appears in logs, diagnostics, or error messages.

### Deliverables

- Integrated application state and behavior.
- Initialization and recovery workflows.
- Application-level error handling.

### Completion Criteria

All application functionality works together according to the Functional Requirements document, including initialization, configuration changes, generation, copying, persistence, and failure recovery.

---

## 12. Phase 9 — Testing and Security Verification

### Objective

Verify that the completed application satisfies its functional, architectural, security, privacy, and usability requirements.

**Status:** Local automated and static-infrastructure verification is complete through **Phase 9.3.5.4**. The Node.js and Playwright suites pass for covered workflows and production-static security headers. Dependency-vulnerability review, cross-browser and real-device compatibility, keyboard/screen-reader acceptance, offline operation, PWA installation and updates, clipboard permission failures, and deployed HTTPS/HSTS and security/privacy verification remain outstanding.

### Tasks

#### Automated Testing

- [x] Complete generator unit tests.
- [x] Complete configuration validation tests.
- [x] Complete persistence service tests.
- [x] Complete clipboard service tests.
- [x] Complete component tests using React Testing Library.
- [x] Implement end-to-end tests using Playwright.
- [x] Test first-launch behavior.
- [x] Test subsequent-launch behavior.
- [x] Test settings persistence.
- [x] Test generation and clipboard workflows.
- [x] Test validation and error handling.
- [x] Test Restore Defaults behavior.
- [x] Test responsive layouts in Chromium at narrow, intermediate, and desktop widths.
- [ ] Test offline startup and operation.
- [ ] Test PWA installation where supported.
- [ ] Test service worker update behavior.

#### Security and Privacy Verification

- [x] Verify that password generation occurs entirely in the browser.
- [x] Verify that Web Crypto is used for all random generation.
- [x] Verify that `Math.random()` is not used by the generation implementation.
- [x] Verify rejection sampling and secure shuffling.
- [x] Verify that generated passwords are not written to localStorage.
- [x] Verify that passwords are not included in logs or error messages.
- [x] Verify that the application makes no password-transmitting network requests.
- [x] Verify that no analytics or tracking code is present.
- [x] Verify that no unnecessary external runtime requests occur.
- [x] Review third-party dependencies.
- [ ] Review and evaluate known dependency vulnerabilities.
- [x] Configure and verify an appropriate Content Security Policy.
- [x] Verify that clipboard functionality requires explicit user action.
- [x] Review the application against the Security & Privacy Specification.

#### Browser Compatibility

Test supported functionality in current versions of:

- Chrome
- Edge
- Firefox
- Safari

Also verify relevant mobile browser and PWA behavior where practical.

### Deliverables

- [x] Automated test suite.
- [x] Automated security and privacy verification results.
- [ ] Browser compatibility and real-device results.
- [x] Documented review findings and resolved documentation discrepancies; no implementation defect was identified.

### Completion Criteria

Core automated critical functionality passes testing. Local security and
privacy checks are verified by the implemented suites, and no unresolved
critical implementation defects were identified in this review. Dependency
vulnerability, cross-browser, device, accessibility, PWA, and deployed
environment verification remains outstanding.

#### Phase 9.3.5.4 completion note

The static-export regression work completed in Phase 9.3.5.4 includes generated Cloudflare `_headers`, inline-script CSP hash generation, local static-server header enforcement, browser CSP violation capture, and 400/404/405/500 response-header coverage. The automated Chromium suite now exercises the production export under that local production-like policy. Local HTTP cannot establish deployed HTTPS/HSTS behavior.

---

## 13. Phase 10 — Deployment and Release

### Objective

Prepare and deploy the production application through the existing GitHub and Cloudflare Pages integration.

**Status:** Remaining work. Phase 10 consists of confirming Cloudflare Pages build and hosting, verifying the deployed HTTPS and PWA behavior, performing manual acceptance tests on real browsers and devices, and publishing the initial release.

### Tasks

- [x] Verify production build configuration.
- [x] Verify static export output.
- [ ] Verify Cloudflare Pages build settings.
- [ ] Verify production environment behavior.
- [ ] Verify HTTPS.
- [ ] Verify PWA installation and offline functionality on the deployed application.
- [ ] Verify service worker registration and update behavior.
- [ ] Verify the deployed Content Security Policy and security headers.
- [ ] Verify deployed application version information.
- [ ] Perform a final deployed functional smoke test.
- [x] Review project documentation for consistency.
- [ ] Publish the initial production release.

### Deliverables

- Production deployment.
- Verified PWA functionality.
- Initial release.
- Updated project documentation.

### Completion Criteria

The application is deployed successfully, accessible over HTTPS, installable
where supported, and fully functional under the production configuration.
These criteria remain incomplete until the outstanding hosted and manual
acceptance tasks above pass.

### Phase 11 — Password Actions and Length Range

**Status:** Completed

#### Objective

Keep the primary password actions with the displayed password and provide an
8–128 password-length range.

#### Completed Tasks

- [x] Move Generate Password into the password card beside Copy.
- [x] Apply stacked narrow-mobile, equal-width intermediate, and 2:1 wider-screen button layouts.
- [x] Set the default password length to 20 and permanent maximum to 128.
- [x] Validate the permanent range while preserving existing category and generation behavior.
- [x] Persist settings using schema version 3, preserving valid version-2 preferences; version 1 remains unsupported.
- [x] Add validation, hook/UI, persistence, and production-export browser tests.
- [x] Update requirements, architecture, security, UI, and test documentation.

#### Completion Criteria

The permanent range controls the numeric input maximum and validation limit,
is restored from local preferences, and never causes generated passwords to
be persisted.
The existing Web Crypto generation algorithm and failure behavior remain
unchanged.

---

### Phase 12 — System, Light, and Dark Themes

**Status:** Completed

#### Completed Tasks

- [x] Add System, Light, and Dark choices, with System as the new-install default.
- [x] Follow live `prefers-color-scheme` changes only while System is selected.
- [x] Persist theme with the existing preferences in schema version 3 and preserve valid version-2 generator settings.
- [x] Apply saved/system theme before first paint using a static head bootstrap and the existing generated CSP hashes.
- [x] Add coordinated accessible palettes, reduced-motion handling, and a compact selector under Additional Options.
- [x] Add storage, resolution, and production Chromium coverage for selection, reloads, system changes, CSP, and unchanged password generation.
- [x] Update functional, architecture, security, UI, test, and project documentation.

#### Completion Criteria

System, Light, and Dark are available, persisted locally, applied without an
avoidable initial theme flash, and do not affect password generation or PWA
static-export behavior.

---

## 14. Final MVP Acceptance Criteria

The project is considered complete when all of the following are true:
Checked items below have local implementation, test, or documentation evidence.
Offline/PWA lifecycle, accessibility, cross-browser, real-device, hosted
security/privacy verification, and release acceptance remain outstanding.

- [x] Users can generate passwords using configurable character categories.
- [x] Password generation uses cryptographically secure randomness.
- [x] All approved password configuration rules are enforced.
- [x] Users can copy generated passwords.
- [x] Passwords are never persisted or transmitted by the application.
- [x] Preferences persist locally when browser storage is available.
- [x] The application remains usable when localStorage is unavailable.
- [x] A fresh password is generated on every application initialization.
- [ ] The application works offline after required resources are cached.
- [ ] The application can be installed as a PWA where supported.
- [ ] Application updates do not interrupt active sessions.
- [x] Responsive layouts are implemented and covered at the tested Chromium widths.
- [ ] Cross-browser and real-device compatibility has been verified.
- [ ] Keyboard, screen-reader, and accessibility acceptance testing is complete.
- [x] Expected errors are handled gracefully.
- [x] Unexpected rendering failures have a recovery experience.
- [x] Automated tests cover core functionality and important user workflows.
- [x] Local automated security and privacy checks have been completed.
- [ ] Known dependency vulnerabilities have been reviewed and addressed or evaluated.
- [ ] Deployed security and privacy verification is complete.
- [ ] The final MVP build is deployed successfully to Cloudflare Pages.
- [x] Documentation accurately reflects the implemented application.

## 15. Change Management

This plan is based on the approved requirements and architecture as of version 1.0.

Implementation may reveal issues or opportunities that justify changes.

When a proposed change affects an established requirement or architectural decision:

1. Identify the affected document and requirement or decision.
2. Evaluate the impact of the proposed change.
3. Update the relevant documentation.
4. Create a new ADR when a significant architectural decision is changed or introduced.
5. Update this implementation plan if the development sequence or deliverables are affected.

Minor implementation details do not require new ADRs.

The implementation plan should be updated as necessary to reflect meaningful changes in project scope or technical direction.

---

## 16. Document Relationships

This document is subordinate to the approved product and technical direction established by the following documents:

- `product-requirements.md`
- `functional-requirements.md`
- `architecture.md`
- `architecture-decisions.md`

The implementation must satisfy the requirements and architectural constraints established by those documents.

Where an inconsistency is discovered, the relevant documents should be reviewed and reconciled rather than allowing conflicting specifications to persist.
