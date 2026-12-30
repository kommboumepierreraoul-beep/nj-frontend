import { AsYouType, getCountries, getCountryCallingCode, getExampleNumber, isValidPhoneNumber, parsePhoneNumberFromString, type CountryCode, type PhoneNumber } from "libphonenumber-js/min";
import examples from "libphonenumber-js/examples.mobile";

export type { CountryCode };
export const DEFAULT_COUNTRY: CountryCode = "CM";

export interface PhoneParts {
  country: CountryCode;
  /** Numéro tel qu'on le compose dans le pays, mis en forme. */
  national: string;
}

const digitsOf = (text: string) => text.replace(/\D/g, "");
const isInternational = (text: string) => /^\s*(\+|00)/.test(text);
const toPlus = (text: string) => text.trim().replace(/^00/, "+");

/** Pays de l'indicatif quand le numéro seul ne tranche pas : +1 pour les États-Unis, +7 pour la Russie. */
const countryOf = (phone: PhoneNumber, fallback: CountryCode) =>
  phone.country ?? (getCountryCallingCode(fallback) === phone.countryCallingCode ? fallback : (phone.getPossibleCountries()[0] ?? fallback));

/** Pays et indicatif, triés par nom. */
export function phoneCountries(locale: string): { code: CountryCode; name: string; callingCode: string }[] {
  const names = new Intl.DisplayNames(locale, { type: "region" });
  return getCountries()
    .map((code) => ({ code, name: names.of(code) ?? code, callingCode: `+${getCountryCallingCode(code)}` }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
}

export const formatNational = (text: string, country: CountryCode) => (isInternational(text) ? new AsYouType().input(toPlus(text)) : new AsYouType(country).input(digitsOf(text)));

export const nationalExample = (country: CountryCode) => getExampleNumber(country, examples)?.formatNational() ?? "";

/** Numéro complet (collé, ou enregistré avec son indicatif) ; null s'il n'est valable dans aucun pays. */
export function splitPhone(text: string, country: CountryCode): PhoneParts | null {
  const phone = parsePhoneNumberFromString(toPlus(text), country);
  return phone?.isValid() ? { country: countryOf(phone, country), national: phone.formatNational() } : null;
}

/** Garde les chiffres ; un numéro valable dans le nouveau pays s'y écrit comme on le compose là-bas (« 06 … » en France, sans ce 0 au Cameroun). */
export function changeCountry(national: string, country: CountryCode): PhoneParts {
  for (const text of [national, national.replace(/^0/, "")]) {
    const complete = splitPhone(text, country);
    if (complete?.country === country) return complete;
  }
  return { country, national: formatNational(national, country) };
}

/** Numéro enregistré, avec ou sans « + ». Un ancien numéro incorrect reste affiché en entier pour être corrigé. */
export function readPhone(stored: string): PhoneParts {
  if (!stored) return { country: DEFAULT_COUNTRY, national: "" };
  const international = `+${digitsOf(stored)}`;
  return splitPhone(international, DEFAULT_COUNTRY) ?? { country: DEFAULT_COUNTRY, national: international };
}

/** « +237698555374 », ou vide sans numéro. Un numéro incomplet garde son indicatif : il sera refusé à la vérification. */
export function writePhone({ country, national }: PhoneParts): string {
  if (!digitsOf(national)) return "";
  if (isInternational(national)) return `+${digitsOf(toPlus(national))}`;
  const typed = new AsYouType(country);
  typed.input(digitsOf(national));
  return typed.getNumberValue() ?? `+${getCountryCallingCode(country)}${digitsOf(national)}`;
}

export const isPhone = (value: string) => isValidPhoneNumber(value);

export const formatInternational = (stored: string) => parsePhoneNumberFromString(`+${digitsOf(stored)}`)?.formatInternational() ?? `+${digitsOf(stored)}`;

/**
 * Remet en forme après une frappe et replace le curseur après le même chiffre.
 * Effacer un simple espace efface le chiffre voisin, sinon il reviendrait aussitôt.
 */
export function editPhone(previous: string, text: string, caret: number, country: CountryCode, forward = false): { national: string; caret: number } {
  let before = digitsOf(text.slice(0, caret)).length;
  let kept = text;
  if (text.length < previous.length && digitsOf(text) === digitsOf(previous) && isInternational(text) === isInternational(previous)) {
    const digits = digitsOf(text);
    if (!forward) before = Math.max(0, before - 1);
    kept = (isInternational(text) ? "+" : "") + digits.slice(0, before) + digits.slice(before + 1);
  }
  const national = formatNational(kept, country);
  if (before === digitsOf(national).length) return { national, caret: national.length };
  let position = 0;
  for (let seen = 0; seen < before; position++) if (/\d/.test(national[position])) seen++;
  return { national, caret: position };
}
