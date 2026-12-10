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
//
// Two accents are supported. 'us' pronunciations are General American, as in
// the CMU dictionary, and keep every r. 'uk' pronunciations are southern
// British: r is only sounded before a vowel, and there are four extra vowels:
//   OH the vowel of "lot", IA of "near", EA of "square", UA of "cure".

const VOWELS = new Set([
  'AA', 'AE', 'AH', 'AO', 'AW', 'AY', 'EH', 'ER', 'EY', 'IH', 'IY', 'OW', 'OY', 'UH', 'UW',
  'OH', 'IA', 'EA', 'UA',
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
 * @param {'uk'|'us'} accent
 * @returns {string}
 */
export function spell(units, accent = 'us') {
  const uk = accent === 'uk'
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
      } else if (p === 'Y' && next === 'UA') {
        out += next2 === 'R' ? 'ue' : 'uer' // "pure" -> puer, "curious" -> kuerius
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
        if (next === 'R' && !uk) {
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
        if (next === 'R' && !uk) {
          const keepShort = next2 !== null && isVowel(next2) && /^[iy]+$/.test(g)
          out += keepShort ? 'i' : 'ee'
        } else if (s === 0 && g === 'e' && !(next === 'JH' && i === n - 2)) {
          out += 'e'
        } else {
          out += 'i'
        }
        break

      case 'AA':
        if (uk) out += 'aa' // "father" -> faather, "car" -> kaa, "bath" -> baath
        else if (next === 'R') out += g.includes('o') ? 'o' : 'a'
        else if (/^(au|aw|augh|ough)$/.test(g)) out += last || beforeVowel ? 'aw' : 'au'
        else if (g.startsWith('a')) out += prev === 'W' ? 'o' : 'aa'
        else out += 'o'
        break

      case 'AO':
        if (uk) out += last || beforeVowel ? 'aw' : 'au' // "more" -> maw, "north" -> nauth
        else if (next === 'R' || g === 'o') out += 'o'
        else if (g.includes('r')) out += 'or'
        else out += last || beforeVowel ? 'aw' : 'au'
        break

      case 'OH':
        out += 'o'
        break

      case 'IA':
        out += next === 'R' ? 'ee' : 'eer'
        break

      case 'EA':
        out += next === 'R' ? 'ai' : 'air'
        break

      case 'UA':
        out += next === 'R' ? 'uu' : 'uur'
        break

      case 'AH':
        if (s > 0) {
          out += 'u'
        } else if (uk && last) {
          out += 'a' // "water" -> wauta, "sofa"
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
        if (s > 0 || uk) out += 'ur'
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
        out += 'oo'
        break

      case 'UH':
        out += 'uu'
        break

      case 'AW':
        if (
          g === 'ou' &&
          (next === 'ER' ||
            (uk && next === 'AH' && units[i + 1].s === 0 && /^r/.test(units[i + 1].g ?? '')))
        ) {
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
  'a', 'an', 'the', 'i', 'be', 'he', 'me', 'she', 'we', 'you', 'your', 'to', 'into', 'onto',
  'do', 'of', 'off', 'or', 'for', 'is', 'as', 'has', 'his', 'was', 'are', 'by', 'my', 'no',
  'so', 'go',
])

// Words where the dictionary's first pronunciation is a reduced form or the
// rarer of two readings, and would give a spelling that looks wrong.
export const OVERRIDES = {
  uk: new Map([
    ['sometimes', 'sumtiems'],
    ['wanted', 'wonted'],
  ]),
  us: new Map([
    ['saturday', 'saturdae'],
    ['february', 'febrooary'],
    ['sometimes', 'sumtiems'],
    ['read', 'reed'],
    ['live', 'liv'],
    ['wanted', 'wonted'],
  ]),
}

// Contractions whose first half is not a word on its own.
export const CONTRACTIONS = {
  uk: new Map([
    ["don't", "doen't"],
    ["can't", "kaan't"],
    ["won't", "woen't"],
    ["shan't", "shaan't"],
    ["ain't", "aen't"],
  ]),
  us: new Map([
    ["don't", "doen't"],
    ["can't", "kan't"],
    ["won't", "woen't"],
    ["shan't", "shan't"],
    ["ain't", "aen't"],
  ]),
}

/**
 * British speech drops a final r but sounds it again before a vowel:
 * "water" is wauta, "watering" is wautering. This puts the r back on a
 * respelt word whose traditional spelling ends in r or re.
 */
export function restoreR(respelt) {
  if (/[^a]a$/.test(respelt)) return respelt.slice(0, -1) + 'er'
  if (respelt.endsWith('aw')) return respelt.slice(0, -2) + 'aur'
  return respelt.endsWith('r') ? respelt : respelt + 'r'
}

/** True if a British r comes back when a vowel is added to this word. */
export const hasSilentR = (word, accent) => accent === 'uk' && /re?$/.test(word)

/**
 * Join a respelt stem and an inflection. Inflections keep their traditional
 * spelling (-s, -es, -ed, -ing) however they are pronounced.
 * @param {string} stem respelt stem
 * @param {'s'|'ed'|'ing'} suffix
 * @param {boolean} silentR the stem ends in an r that -ing brings back
 */
export function inflect(stem, suffix, silentR = false) {
  // a final "y" is the unstressed vowel of "city", except in "oy"
  const y = /[^o]y$/.test(stem)
  if (suffix === 's') {
    if (y) return stem.slice(0, -1) + 'ies'
    return stem + (/(s|z|sh|ch|j|zh)$/.test(stem) ? 'es' : 's')
  }
  if (suffix === 'ed') {
    if (y) return stem.slice(0, -1) + 'ied'
    // "tried", and British "wautad" for "watered"
    return stem + (/[ae]$/.test(stem) ? 'd' : 'ed')
  }
  return (silentR ? restoreR(stem) : stem) + 'ing'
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
