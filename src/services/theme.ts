/** User-selected color-scheme preference persisted with generator settings. */
export type ThemePreference = "system" | "light" | "dark";

/** Resolved color scheme applied to the document. */
export type ResolvedTheme = Exclude<ThemePreference, "system">;

/** Theme used when no valid preference has been saved. */
export const DEFAULT_THEME_PREFERENCE: ThemePreference = "system";

/**
 * Checks whether an untrusted stored or DOM value is a supported preference.
 *
 * @param value - Value to validate.
 * @returns Whether `value` is one of the supported theme preferences.
 */
export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

/**
 * Resolves System against the current OS preference or returns an explicit theme.
 *
 * @param preference - Selected theme preference.
 * @param systemPrefersDark - Current `prefers-color-scheme: dark` result.
 * @returns The concrete theme to apply to the document.
 */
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
 * Inline static-document bootstrap that applies the resolved theme before paint.
 *
 * It reads only the version-3 theme preference; absent, invalid, or inaccessible
 * storage falls back to System. The static export cannot resolve localStorage
 * on the server, so this script prevents a theme flash without a server-side
 * preference or an inline-script CSP exception. The build hashes its contents.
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
