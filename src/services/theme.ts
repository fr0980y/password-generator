/** User-selected color-scheme preference. */
export type ThemePreference = "system" | "light" | "dark";

/** Resolved color scheme applied to the document. */
export type ResolvedTheme = Exclude<ThemePreference, "system">;

/** Theme used when no valid preference has been saved. */
export const DEFAULT_THEME_PREFERENCE: ThemePreference = "system";

/** Validates an untrusted persisted or DOM-provided theme value. */
export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

/** Resolves a selected preference against the current system color scheme. */
export function resolveTheme(
  preference: ThemePreference,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (preference === "system") {
    return systemPrefersDark ? "dark" : "light";
  }

  return preference;
}

/**
 * Runs in the document head before paint so a saved explicit preference is
 * applied before the statically rendered page becomes visible.
 */
export const THEME_INITIALIZATION_SCRIPT = `(() => {
  const root = document.documentElement;
  let preference = "system";

  try {
    const saved = JSON.parse(
      localStorage.getItem("password-generator.settings") || "null",
    );
    if (
      saved &&
      saved.version === 3 &&
      saved.settings &&
      (saved.settings.theme === "system" ||
        saved.settings.theme === "light" ||
        saved.settings.theme === "dark")
    ) {
      preference = saved.settings.theme;
    }
  } catch {
    preference = "system";
  }

  const systemPrefersDark = window.matchMedia(
    "(prefers-color-scheme: dark)",
  ).matches;
  root.dataset.theme =
    preference === "system"
      ? systemPrefersDark
        ? "dark"
        : "light"
      : preference;
})();`;
