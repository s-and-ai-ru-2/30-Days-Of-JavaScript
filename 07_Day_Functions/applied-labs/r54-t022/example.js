const GREETINGS = {
  en: 'Hello',
  es: 'Hola',
  fr: 'Bonjour'
}

/**
 * Formats a greeting for a non-blank name using a default language of 'en'.
 *
 * Boundary conditions:
 * - name must be a string with at least one non-whitespace character.
 *   Empty (''), whitespace-only ('   '), or non-string names are rejected.
 * - language defaults to 'en' when omitted or passed as undefined, and must
 *   otherwise be a supported non-blank language code.
 */
export function greet(name, language = 'en') {
  if (typeof name !== 'string' || name.trim().length === 0) {
    throw new TypeError('Name must be a non-empty string.')
  }

  if (typeof language !== 'string' || language.trim().length === 0) {
    throw new RangeError('Language must be a non-empty string when provided.')
  }

  const normalizedLang = language.trim().toLowerCase()
  const prefix = GREETINGS[normalizedLang]
  if (!prefix) {
    throw new RangeError(`Unsupported language: ${language}`)
  }

  return `${prefix}, ${name.trim()}!`
}
