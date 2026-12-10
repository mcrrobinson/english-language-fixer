// The respelling scheme: turns a pronunciation into regularised spelling.
//
// A pronunciation is a list of "units". Each unit is one sound, written as an
// ARPAbet phoneme (the alphabet used by the CMU Pronouncing Dictionary), plus
// two hints:
//   s - stress of a vowel: 1 primary, 2 secondary, 0 unstressed
//   g - the letters that spelt this sound in the traditional spelling
// The hints are needed because unstressed vowels keep their traditional
// letter, and because a few sounds that American and British speech treat
// differently can only be told apart by looking at the old spelling.

const VOWELS = new Set([
  'AA', 'AE', 'AH', 'AO', 'AW', 'AY', 'EH', 'ER', 'EY', 'IH', 'IY', 'OW', 'OY', 'UH', 'UW',
])

export const isVowel = (p) => VOWELS.has(p)

// One spelling for every consonant sound.
export const CONSONANTS = {
  B: 'b', CH: 'ch', D: 'd', DH: 'th', F: 'f', G: 'g', HH: 'h', JH: 'j', K: 'k',
  L: 'l', M: 'm', N: 'n', NG: 'ng', P: 'p', R: 'r', S: 's', SH: 'sh', T: 't',
  TH: 'th', V: 'v', W: 'w', Y: 'y', Z: 'z', ZH: 'zh',
}

// Letter used for an unstressed, reduced vowel: the traditional letter where
// there is a single one, otherwise a simplified choice.
function reducedLetter(g, fallback) {
  const v = g.replace(/[^aeiouy]/g, '')
  if (!v) return fallback
  if (/ou$|^au$/.test(v)) return 'u'
  const last = v[v.length - 1]
  return last === 'y' ? 'i' : last
}

/**
 * Spell a pronunciation in the scheme.
 * @param {{p: string, s?: number, g?: string}[]} units
 * @returns {string}
 */
export function spell(units) {
  let out = ''
  const n = units.length
  const ph = (i) => (i >= 0 && i < n ? units[i].p : null)

  for (let i = 0; i < n; i++) {
    const { p } = units[i]
    const s = units[i].s ?? 1
    const g = units[i].g ?? ''
    const next = ph(i + 1)
    const next2 = ph(i + 2)
    const prev = ph(i - 1)
    const last = i === n - 1
    const beforeVowel = next !== null && isVowel(next)

    if (!isVowel(p)) {
      if (p === 'NG' && next === 'G') {
        // "finger", "English": one ng, not ngg
        out += 'ng'
        i++
      } else if (p === 'NG' && next === 'K') {
        out += 'n'
      } else if (p === 'Y' && next === 'UW') {
        out += 'ue'
        i++
      } else if (p === 'Y' && next === 'UH' && next2 === 'R') {
        out += 'ue'
        i++
      } else if (p === 'Z' && last && g.startsWith('s') && prev && !isVowel(prev)) {
        // after a consonant a final s can only be read one way: "lens", "wolves"
        out += 's'
      } else {
        out += CONSONANTS[p] ?? ''
      }
      continue
    }

    switch (p) {
      case 'AE':
        out += 'a'
        break

      case 'EH':
        if (next === 'R') {
          if (next2 !== null && isVowel(next2)) {
            if (g.startsWith('a')) {
              const doubled = (units[i + 1].g ?? '') === 'rr'
              const after = ph(i + 3)
              const open =
                ['IY', 'IH', 'AH'].includes(next2) && (after === null || isVowel(after))
              out += !doubled && s === 1 && open ? 'ai' : 'a'
            } else {
              out += 'e'
            }
          } else {
            out += 'ai'
          }
        } else {
          out += 'e'
        }
        break

      case 'IH':
        if (next === 'R') {
          const keepShort = next2 !== null && isVowel(next2) && /^[iy]+$/.test(g)
          out += keepShort ? 'i' : 'ee'
        } else if (s === 0 && g === 'e' && !(next === 'JH' && i === n - 2)) {
          out += 'e'
        } else {
          out += 'i'
        }
        break

      case 'AA':
        if (next === 'R') out += g.includes('o') ? 'o' : 'a'
        else if (/^(au|aw|augh|ough)$/.test(g)) out += last || beforeVowel ? 'aw' : 'au'
        else if (g.startsWith('a')) out += prev === 'W' ? 'o' : 'aa'
        else out += 'o'
        break

      case 'AO':
        if (next === 'R' || g === 'o') out += 'o'
        else out += last || beforeVowel ? 'aw' : 'au'
        break

      case 'AH':
        if (s > 0) {
          out += 'u'
        } else if (g === '' || g === 'le' || g === 'm') {
          // syllabic l, m, n: "people" -> peepl, "rhythm" -> rithm
          out += ['L', 'M', 'N'].includes(next) ? '' : 'u'
        } else if ((g === 'a' || g === 'e') && next === 'JH' && i === n - 2) {
          out += 'i' // "village" -> vilij, "knowledge" -> nolij
        } else {
          out += reducedLetter(g, 'e')
        }
        break

      case 'ER':
        if (s > 0) out += 'ur'
        else if (/ure/.test(g)) out += 'er'
        else if (g.includes('o')) out += 'or'
        else if (g.includes('a')) out += 'ar'
        else if (g.includes('u')) out += 'ur'
        else out += 'er'
        break

      case 'EY':
        out += next === 'N' && next2 === 'JH' ? 'a' : 'ae'
        break

      case 'AY':
        out += (next === 'N' || next === 'L') && next2 === 'D' ? 'i' : 'ie'
        break

      case 'OW':
        out += next === 'L' && next2 === 'D' ? 'o' : 'oe'
        break

      case 'IY':
        if (last && s !== 1 && /^(y|ey|ie)$/.test(g)) {
          out += 'y'
        } else if (s > 0) {
          out += 'ee'
        } else if (last) {
          if (/^e+$/.test(g)) out += 'ee'
          else out += g === 'i' ? 'i' : 'y'
        } else if (beforeVowel) {
          out += units.slice(0, i).some((u) => isVowel(u.p)) ? 'i' : 'e'
        } else if (g === 'e' || g === 'i' || g === 'y') {
          out += g
        } else {
          out += 'ee'
        }
        break

      case 'UW':
        if (['T', 'D', 'N'].includes(prev) && /^(u|ew|eu|ue)$/.test(g)) out += 'ue'
        else out += 'oo'
        break

      case 'UH':
        if (next === 'R' && ['T', 'D', 'N'].includes(prev) && /^(u|eu)$/.test(g)) out += 'ue'
        else out += 'uu'
        break

      case 'AW':
        if (next === 'ER' && g === 'ou') {
          out += 'our' // "hour", "flour"
          i++
        } else {
          out += last || beforeVowel ? 'ow' : 'ou'
        }
        break

      case 'OY':
        out += last || beforeVowel ? 'oy' : 'oi'
        break
    }
  }
  return out
}

// Common words the scheme leaves alone, as SoundSpel and Traditional Spelling
// Revised both do for a short list of very frequent "sign words".
export const KEPT_WORDS = new Set([
  'a', 'an', 'the', 'i', 'be', 'he', 'me', 'she', 'we', 'you', 'to', 'into', 'onto',
  'do', 'of', 'off', 'is', 'as', 'has', 'his', 'was', 'are', 'by', 'my', 'no', 'so', 'go',
])

// Words where the dictionary's first pronunciation is American, reduced or
// the rarer of two readings, and would give a spelling that looks wrong.
export const OVERRIDES = new Map([
  ['what', 'wot'],
  ['from', 'from'],
  ['been', 'been'],
  ['tomato', 'tomaatoe'],
  ['tomatoes', 'tomaatoes'],
  ['saturday', 'saturdae'],
  ['february', 'febrooary'],
  ['edinburgh', 'edinbura'],
  ['sometimes', 'sumtiems'],
  ['read', 'reed'],
  ['live', 'liv'],
  ['wanted', 'wonted'],
])

// Contractions whose first half is not a word on its own.
export const CONTRACTIONS = new Map([
  ["don't", "doen't"],
  ["can't", "kaan't"],
  ["won't", "woen't"],
  ["shan't", "shaan't"],
  ["ain't", "aen't"],
])

/**
 * Join a respelt stem and an inflection. Inflections keep their traditional
 * spelling (-s, -es, -ed, -ing) however they are pronounced.
 * @param {string} stem respelt stem
 * @param {'s'|'ed'|'ing'} suffix
 */
export function inflect(stem, suffix) {
  // a final "y" is the unstressed vowel of "city", except in "oy"
  const y = /[^o]y$/.test(stem)
  if (suffix === 's') {
    if (y) return stem.slice(0, -1) + 'ies'
    return stem + (/(s|z|sh|ch|j|zh)$/.test(stem) ? 'es' : 's')
  }
  if (suffix === 'ed') {
    if (y) return stem.slice(0, -1) + 'ied'
    return stem + (stem.endsWith('e') ? 'd' : 'ed')
  }
  return stem + 'ing'
}

/** Traditional spellings a word could be an inflection of. */
export function stemCandidates(word) {
  const out = []
  const add = (suffix, stem) => {
    if (stem.length >= 2) out.push({ suffix, stem })
  }
  const undouble = (stem) =>
    stem.length > 2 && stem.at(-1) === stem.at(-2) && /[^aeiou]/.test(stem.at(-1))
      ? stem.slice(0, -1)
      : null

  if (word.endsWith('s') && !word.endsWith('ss')) {
    if (word.endsWith('ies')) add('s', word.slice(0, -3) + 'y')
    add('s', word.slice(0, -1))
    if (word.endsWith('es')) add('s', word.slice(0, -2))
  }
  if (word.endsWith('ed')) {
    if (word.endsWith('ied')) add('ed', word.slice(0, -3) + 'y')
    add('ed', word.slice(0, -2))
    add('ed', word.slice(0, -1))
    const u = undouble(word.slice(0, -2))
    if (u) add('ed', u)
  }
  if (word.endsWith('ing')) {
    add('ing', word.slice(0, -3))
    add('ing', word.slice(0, -3) + 'e')
    const u = undouble(word.slice(0, -3))
    if (u) add('ing', u)
  }
  return out
}
