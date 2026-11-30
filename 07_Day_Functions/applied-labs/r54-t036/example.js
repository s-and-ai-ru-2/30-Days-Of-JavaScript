// Applied lab R54-T036 (Day 7: Functions) — function default parameters.
// Added activity; not one of the original numbered exercises.
//
// Contract:
//   greet('Ada', 'en') -> 'Hello, Ada!'
//   greet('Ada')       -> 'Hello, Ada!'   (language defaults to 'en')
//   greet('   ')       -> throws TypeError (blank name is rejected)

const GREETINGS = {
  en: 'Hello',
  es: 'Hola',
  fr: 'Bonjour'
}

// Step 1 — the working version we started from. Kept so the tests can prove
// the refactor did not change behaviour (a "characterization" check).
function greetOriginal(name, language = 'en') {
  if (typeof name !== 'string' || name.trim() === '') {
    throw new TypeError('name must be a non-empty string')
  }
  const word = GREETINGS[language]
  if (word === undefined) {
    throw new RangeError(`unsupported language: ${language}`)
  }
  return `${word}, ${name.trim()}!`
}

// Step 2 — the extracted responsibility: deciding whether a name is usable.
// It returns the cleaned name or throws, so greet() no longer mixes
// validation with building the sentence.
function normalizeName(name) {
  if (typeof name !== 'string' || name.trim() === '') {
    throw new TypeError('name must be a non-empty string')
  }
  return name.trim()
}

// Step 3 — the refactored function. Same contract, one job: build the greeting.
function greet(name, language = 'en') {
  const cleanName = normalizeName(name)
  const word = GREETINGS[language]
  if (word === undefined) {
    throw new RangeError(`unsupported language: ${language}`)
  }
  return `${word}, ${cleanName}!`
}

module.exports = { greet, greetOriginal, normalizeName, GREETINGS }

if (require.main === module) {
  console.log(greet('Ada', 'en')) // Hello, Ada!
  console.log(greet('Ada')) // Hello, Ada!  (default language)
  try {
    greet('   ')
  } catch (err) {
    console.log(`${err.name}: ${err.message}`) // TypeError: name must be a non-empty string
  }
}
