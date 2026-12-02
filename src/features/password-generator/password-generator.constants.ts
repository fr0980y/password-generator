import type { PasswordConfiguration } from "./password-generator.types";

/** Minimum allowed password length. */
export const MIN_PASSWORD_LENGTH = 8;

/** Maximum allowed password length. */
export const MAX_PASSWORD_LENGTH = 128;

/** Complete uppercase alphabet used by the generator. */
export const UPPERCASE_CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/** Complete lowercase alphabet used by the generator. */
export const LOWERCASE_CHARACTERS = "abcdefghijklmnopqrstuvwxyz";
/** Decimal digits used by the generator. */
export const NUMBER_CHARACTERS = "0123456789";
/** Explicit symbol allow-list used by the generator. */
export const SYMBOL_CHARACTERS = "!@#$%^&*()-_=+[]{};:,.?/";

/** Approved default password configuration. */
export const DEFAULT_CONFIGURATION: PasswordConfiguration = {
  length: 20,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
  requireEachCategory: true,
};

/** Uppercase characters excluded when ambiguous-character filtering is enabled. */
export const AMBIGUOUS_UPPERCASE_CHARACTERS = "IO";
/** Lowercase characters excluded when ambiguous-character filtering is enabled. */
export const AMBIGUOUS_LOWERCASE_CHARACTERS = "l";
/** Digits excluded when ambiguous-character filtering is enabled. */
export const AMBIGUOUS_NUMBER_CHARACTERS = "01";

/**
 * Returns the uppercase pool, optionally excluding visually ambiguous letters.
 *
 * @param excludeAmbiguous - Whether to remove `I` and `O`.
 * @returns The usable uppercase character pool.
 */
export function getUppercaseCharacters(excludeAmbiguous: boolean): string {
  return excludeAmbiguous
    ? UPPERCASE_CHARACTERS.replace(/[IO]/g, "")
    : UPPERCASE_CHARACTERS;
}

/**
 * Returns the lowercase pool, optionally excluding visually ambiguous letters.
 *
 * @param excludeAmbiguous - Whether to remove lowercase `l`.
 * @returns The usable lowercase character pool.
 */
export function getLowercaseCharacters(excludeAmbiguous: boolean): string {
  return excludeAmbiguous
    ? LOWERCASE_CHARACTERS.replace(/[l]/g, "")
    : LOWERCASE_CHARACTERS;
}

/**
 * Returns the digit pool, optionally excluding visually ambiguous numbers.
 *
 * @param excludeAmbiguous - Whether to remove `0` and `1`.
 * @returns The usable number character pool.
 */
export function getNumberCharacters(excludeAmbiguous: boolean): string {
  return excludeAmbiguous
    ? NUMBER_CHARACTERS.replace(/[01]/g, "")
    : NUMBER_CHARACTERS;
}
