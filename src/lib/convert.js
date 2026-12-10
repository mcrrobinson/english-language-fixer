// Text conversion: splits text into words, respells each one and puts the
// capitals, punctuation and spacing back exactly as they were.

import {
  CONTRACTIONS,
  KEPT_WORDS,
  OVERRIDES,
  inflect,
  spell,
  stemCandidates,
} from './scheme.js'
import { guessPronunciation } from './fallback.js'

/**
 * Parse the dictionary file. Each line is "word<TAB>respelling", or just
 * "word" when the respelling is the same as the traditional spelling.
 * @param {string} text
 * @returns {Map<string, string>}
 */
export function parseDictionary(text) {
  const dict = new Map()
  for (const line of text.split('\n')) {
    if (!line || line.startsWith('#')) continue
    const tab = line.indexOf('\t')
    if (tab === -1) dict.set(line, line)
    else dict.set(line.slice(0, tab), line.slice(tab + 1))
  }
  return dict
}

// endings that can be taken off an unknown word to find a known one
const DERIVATIONS = [
  ['ily', 'y', 'ly'],
  ['ly', '', 'ly'],
  ['ness', '', 'nes'],
  ['less', '', 'les'],
  ['ful', '', 'ful'],
  ['ment', '', 'ment'],
  ['er', '', 'er'],
  ['est', '', 'est'],
]

/**
 * Respell a word nobody has a pronunciation for. An ending that looks like an
 * inflection is taken off first so that it keeps its traditional spelling.
 */
export function respellUnknown(word) {
  const guess = (w) => spell(guessPronunciation(w))
  const m = /^(.*[aeiouy].*[^aeiou])(ed|ing)$/.exec(word)
  if (m && m[1].length >= 3) {
    let stem = m[1]
    if (stem.at(-1) === stem.at(-2)) stem = stem.slice(0, -1)
    else if (/[^aeiou][aeiou][^aeiouwxy]$/.test(stem)) stem += 'e'
    return inflect(guess(stem), m[2])
  }
  if (/[^aeiousy]s$/.test(word) && word.length >= 4) {
    return inflect(guess(word.slice(0, -1)), 's')
  }
  return guess(word)
}

/**
 * Look a lower-case word up without falling back on guesswork.
 * @returns {string|null}
 */
function lookup(word, dict) {
  if (KEPT_WORDS.has(word)) return word
  return OVERRIDES.get(word) ?? dict.get(word) ?? null
}

/**
 * Respell a known stem plus an inflection: "zorbs" from "zorb".
 * @returns {string|null}
 */
export function respellInflected(word, dict) {
  for (const { suffix, stem } of stemCandidates(word)) {
    if (stem.length < 3 || KEPT_WORDS.has(stem)) continue
    const known = lookup(stem, dict)
    if (known !== null) return inflect(known, suffix)
  }
  for (const [ending, restore, respelt] of DERIVATIONS) {
    if (!word.endsWith(ending) || word.length - ending.length < 3) continue
    const stem = word.slice(0, -ending.length) + restore
    if (KEPT_WORDS.has(stem)) continue
    const known = lookup(stem, dict)
    if (known === null) continue
    if (restore === 'y') return known.replace(/y$/, 'i') + respelt
    return known + respelt
  }
  return null
}

/**
 * Respell one lower-case word made of the letters a-z only.
 */
export function respellWord(word, dict) {
  return lookup(word, dict) ?? respellInflected(word, dict) ?? respellUnknown(word)
}

const SUFFIXES = new Set(['s', 're', 've', 'll', 'd', 'm'])

function respellToken(lower, dict) {
  if (!lower.includes("'")) return respellWord(lower, dict)
  if (CONTRACTIONS.has(lower)) return CONTRACTIONS.get(lower)
  const whole = dict.get(lower)
  if (whole !== undefined) return whole
  if (lower.endsWith("n't")) return respellWord(lower.slice(0, -3), dict) + "n't"
  const parts = lower.split("'")
  return parts
    .map((part, i) => {
      if (i > 0 && i === parts.length - 1 && SUFFIXES.has(part)) return part
      // single letters, as in "o'clock" or "rock'n'roll", are left alone
      return part.length > 1 || KEPT_WORDS.has(part) ? respellWord(part, dict) : part
    })
    .join("'")
}

function matchCase(original, respelt) {
  if (original.length > 1 && original === original.toUpperCase()) return respelt.toUpperCase()
  if (original[0] !== original[0].toLowerCase()) {
    return respelt[0].toUpperCase() + respelt.slice(1)
  }
  return respelt
}

// a run of letters and digits, with apostrophes allowed inside
const TOKEN = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu

/**
 * Respell a piece of text.
 * @param {string} text
 * @param {Map<string, string>} dict
 * @returns {string}
 */
export function convert(text, dict) {
  return text.replace(TOKEN, (token) => {
    // numbers, codes like "A4", and words with accents or other alphabets
    if (!/^[A-Za-z'’]+$/.test(token)) return token
    const curly = token.includes('’')
    const plain = token.replaceAll('’', "'")
    const lower = plain.toLowerCase()
    const letters = plain.replaceAll("'", '')
    // initials and single letters
    if (letters.length === 1 && !KEPT_WORDS.has(lower)) return token
    const upper = plain === plain.toUpperCase()
    const simple = upper || plain.slice(1) === plain.slice(1).toLowerCase()
    // mixed capitals such as "McDonald" or "iPhone" are names: leave them
    if (!simple) return token
    // unknown words in capitals are most likely initialisms: "BBC", "NASA"
    if (upper && letters.length > 1 && !lower.includes("'") && lookup(lower, dict) === null) {
      if (respellInflected(lower, dict) === null) return token
    }
    if (lower === 'i') return token
    const respelt = matchCase(plain, respellToken(lower, dict))
    return curly ? respelt.replaceAll("'", '’') : respelt
  })
}
