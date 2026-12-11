// "ESS" mode at run time: looks each word up in the Traditional Spelling
// Revised dictionary (public/dict-ess.txt) and keeps everything else as it
// is. The rules that produced the dictionary are in tsr.js.

import { ACCENT_WORDS } from './tsr.js'

/**
 * Parse the dictionary file: "word<TAB>respelling", with a third column "*"
 * for words that are also names.
 * @param {string} text
 * @returns {Map<string, {to: string, name: boolean}>}
 */
export function parseEssDictionary(text) {
  const dict = new Map()
  for (const line of text.split('\n')) {
    if (!line || line.startsWith('#')) continue
    const [word, to, flag] = line.split('\t')
    if (to) dict.set(word, { to, name: flag === '*' })
  }
  return dict
}

function matchCase(original, respelt) {
  if (original.length > 1 && original === original.toUpperCase()) return respelt.toUpperCase()
  if (original[0] !== original[0].toLowerCase()) {
    // the capital goes on the first letter, after any apostrophe: 'Our
    return respelt.replace(/[a-z]/, (c) => c.toUpperCase())
  }
  return respelt
}

// a run of letters and digits, with apostrophes allowed inside
const TOKEN = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu
// the start of the text, of a line or of a sentence, allowing for quotes
const SENTENCE_START = /(?:^|\n|[.!?…]["'”’)\]]*\s)[\s"'“‘(\[]*$/
const ENDINGS = /^(.+)'(s|re|ve|ll|d|m)$/

/**
 * Respell a piece of text in Traditional Spelling Revised.
 * @param {string} text
 * @param {Map<string, {to: string, name: boolean}>} dict
 * @param {'uk'|'us'} accent only matters for the three words TSR spells
 *   differently for British and American speech
 * @returns {string}
 */
export function convertEss(text, dict, accent = 'uk') {
  const special = ACCENT_WORDS[accent]
  const find = (lower) => (special.has(lower) ? { to: special.get(lower), name: false } : dict.get(lower))
  return text.replace(TOKEN, (token, offset) => {
    // numbers, codes like "A4", and words with accents or other alphabets
    if (!/^[A-Za-z'’]+$/.test(token)) return token
    const curly = token.includes('’')
    const plain = token.replaceAll('’', "'")
    let stem = plain
    let ending = ''
    if (plain.includes("'")) {
      // "it's", "they'll": the word before the apostrophe is respelt. Other
      // contractions ("don't", "o'clock") are left as they are.
      const m = ENDINGS.exec(plain.toLowerCase())
      if (!m || m[1].includes("'")) return token
      stem = plain.slice(0, m[1].length)
      ending = plain.slice(m[1].length)
    }
    const lower = stem.toLowerCase()
    const entry = find(lower)
    if (!entry) return token
    const upper = stem.length > 1 && stem === stem.toUpperCase()
    const capital = !upper && stem[0] !== lower[0]
    // mixed capitals such as "McDonald" or "iPhone" are names
    if (!upper && stem.slice(1) !== lower.slice(1)) return token
    // D1: proper nouns keep their spelling. A capital inside a sentence marks
    // one when the word is also a name ("Bill", "Rose").
    if (capital && entry.name && !SENTENCE_START.test(text.slice(0, offset))) return token
    const respelt = matchCase(stem, entry.to) + ending
    return curly ? respelt.replaceAll("'", '’') : respelt
  })
}
