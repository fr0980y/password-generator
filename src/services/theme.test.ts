import assert from "node:assert/strict";
import { test } from "node:test";

import {
  DEFAULT_THEME_PREFERENCE,
  isThemePreference,
  resolveTheme,
} from "./theme";

test("defaults a new preference to System", () => {
  assert.equal(DEFAULT_THEME_PREFERENCE, "system");
});

test("resolves System from either browser color-scheme preference", () => {
  assert.equal(resolveTheme("system", false), "light");
  assert.equal(resolveTheme("system", true), "dark");
});

test("keeps explicit Light and Dark preferences independent of the system", () => {
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme("light", false), "light");
  assert.equal(resolveTheme("dark", true), "dark");
  assert.equal(resolveTheme("dark", false), "dark");
});

test("recognizes only supported persisted theme values", () => {
  assert.equal(isThemePreference("system"), true);
  assert.equal(isThemePreference("light"), true);
  assert.equal(isThemePreference("dark"), true);
  assert.equal(isThemePreference("sepia"), false);
  assert.equal(isThemePreference(null), false);
});
