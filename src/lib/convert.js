// Text conversion: splits text into words, respells each one and puts the
// capitals, punctuation and spacing back exactly as they were.

import {
  CONTRACTIONS,
  KEPT_WORDS,
  OVERRIDES,
  hasSilentR,
  inflect,
  restoreR,
  spell,
  stemCandidates,
} from './scheme.js'
import { guessPronunciation } from './fallback.js'
import { toBritish } from './british.js'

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
export function respellUnknown(word, accent = 'uk') {
  const guess = (w) => {
    const units = guessPronunciation(w)
    return spell(accent === 'uk' ? toBritish(units, w) : units, accent)
  }
  const m = /^(.*[aeiouy].*[^aeiou])(ed|ing)$/.exec(word)
  if (m && m[1].length >= 3) {
    let stem = m[1]
    if (stem.at(-1) === stem.at(-2)) stem = stem.slice(0, -1)
    else if (/^[^aeiouy]*[aeiouy][^aeiouwxy]$/.test(stem)) stem += 'e'
    return inflect(guess(stem), m[2], hasSilentR(stem, accent))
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
function lookup(word, dict, accent) {
  if (KEPT_WORDS.has(word)) return word
  return OVERRIDES[accent].get(word) ?? dict.get(word) ?? null
}

/**
 * Respell a known stem plus an inflection: "zorbs" from "zorb".
 * @returns {string|null}
 */
export function respellInflected(word, dict, accent = 'uk', depth = 0) {
  // a stem may itself be derived: "mattering" from "matter" from "matt"
  const find = (stem) =>
    lookup(stem, dict, accent) ?? (depth === 0 ? respellInflected(stem, dict, accent, 1) : null)
  for (const { suffix, stem } of stemCandidates(word)) {
    if (stem.length < 3 || KEPT_WORDS.has(stem)) continue
    const known = find(stem)
    if (known !== null) return inflect(known, suffix, hasSilentR(stem, accent))
  }
  for (const [ending, restore, respelt] of DERIVATIONS) {
    if (!word.endsWith(ending) || word.length - ending.length < 3) continue
    const stem = word.slice(0, -ending.length) + restore
    if (KEPT_WORDS.has(stem)) continue
    const known = find(stem)
    if (known === null) continue
    if (restore === 'y') return known.replace(/y$/, 'i') + respelt
    // British "-er" is a plain vowel: "faster" -> faasta
    const tail = ending === 'er' && accent === 'uk' ? 'a' : respelt
    // "cleverer": the British r returns before a vowel
    if (ending.startsWith('e') && hasSilentR(stem, accent)) return restoreR(known) + tail
    return known + tail
  }
  return null
}

/**
 * Respell one lower-case word made of the letters a-z only.
 */
export function respellWord(word, dict, accent = 'uk') {
  return (
    lookup(word, dict, accent) ??
    respellInflected(word, dict, accent) ??
    respellUnknown(word, accent)
  )
}

const SUFFIXES = new Set(['s', 're', 've', 'll', 'd', 'm'])

function respellToken(lower, dict, accent) {
  if (!lower.includes("'")) return respellWord(lower, dict, accent)
  if (CONTRACTIONS[accent].has(lower)) return CONTRACTIONS[accent].get(lower)
  const whole = dict.get(lower)
  if (whole !== undefined) return whole
  if (lower.endsWith("n't")) return respellWord(lower.slice(0, -3), dict, accent) + "n't"
  const parts = lower.split("'")
  return parts
    .map((part, i) => {
      if (i > 0 && i === parts.length - 1 && SUFFIXES.has(part)) return part
      // single letters, as in "o'clock" or "rock'n'roll", are left alone
      return part.length > 1 || KEPT_WORDS.has(part) ? respellWord(part, dict, accent) : part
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
 * @param {Map<string, string>} dict the dictionary for the accent
 * @param {'uk'|'us'} accent
 * @returns {string}
 */
export function convert(text, dict, accent = 'uk') {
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
    if (upper && letters.length > 1 && !lower.includes("'") && lookup(lower, dict, accent) === null) {
      if (respellInflected(lower, dict, accent) === null) return token
    }
    if (lower === 'i') return token
    const respelt = matchCase(plain, respellToken(lower, dict, accent))
    return curly ? respelt.replaceAll("'", '’') : respelt
  })
}
