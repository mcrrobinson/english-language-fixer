// Turns an American pronunciation into a southern British one. It is used
// for words the British dictionary does not have, and for words respelt by
// rule. The changes are the regular differences between the two accents:
//
//   - r is dropped unless a vowel follows, and the vowel before it becomes
//     long or centring: car, north, near, square, cure, letter
//   - the "bath" words take the vowel of "father"
//   - "lot" and "father" have different vowels
//   - t, d and n keep their y-sound before "oo": tune, duty, new
//   - "hurry" has the vowel of "cup", and -ile rhymes with "mile"

import { isVowel } from './scheme.js'

// Words with the "bath" vowel, less a final e. Their inflections and a few
// regular derivatives (-er, -ly, -y...) are recognised too.
const BATH = new Set(
  `advanc advantag after aghast answer ask aunt avalanch banana bask basket bath behalf blast
  branch brass calf calv cask casket cast castl chanc chancellor chant clasp class command
  contrast craft daft danc demand disaster draft draught enhanc exampl fast fasten flask franc
  gasp ghastl giraff glanc glass graft grant graph grasp grass half halv lanc last laugh
  laughter mask mast master moustach nast pass past pastor pastur path plant plaster pranc
  raft rafter ranch rascal raspberr rather reprimand sampl shaft slant staff stanc task tranc
  vantag vast`.split(/\s+/),
)
const BATH_ENDING =
  /^(e|y|ie)?(s|es|ed|d|ing|ings|er|ers|est|y|ly|ier|iest|ful|fully|less|ness|room|rooms|man|men|way|ways|work|noon|noons|wards?|time|piece)?$/
const BATH_COMPOUND =
  /(graph|grass|glass|path|craft|cast|staff|draft|master|plant|class|bath|task|mask|blast)(s|es|ed|ing|er|ers)?$/
const NOT_BATH = /^(pass(age|eng|iv|ion|é|port)|class(ic|if)|mast(if|ic|urb|od|ect)|past(a|e|el|i|r)|plant(ain)|ass)/

function isBathWord(word) {
  if (NOT_BATH.test(word)) return false
  for (let len = word.length; len >= 3; len--) {
    if (BATH.has(word.slice(0, len)) && BATH_ENDING.test(word.slice(len))) return true
  }
  return BATH_COMPOUND.test(word) && !/(gymnast|enthusiast|bombast|elast)/.test(word)
}

/**
 * @param {{p: string, s: number, g: string}[]} units American pronunciation
 * @param {string} word the traditional spelling, in lower case
 * @returns {{p: string, s: number, g: string}[]}
 */
export function toBritish(units, word) {
  const out = []
  const n = units.length
  let bath = isBathWord(word)
  const yodLetters = /^(u|ew|eu|ue)$/

  for (let i = 0; i < n; i++) {
    const u = units[i]
    const g = u.g ?? ''
    const s = u.s ?? 1
    const prev = units[i - 1]?.p
    const next = units[i + 1]
    const next2 = units[i + 2]
    const beforeVowel = next !== undefined && isVowel(next.p)
    const rNext = next?.p === 'R'
    const rSounded = rNext && next2 !== undefined && isVowel(next2.p)
    const rSilent = rNext && !rSounded
    const put = (p, extra) => out.push({ ...u, p, ...extra })
    // take the silent r into this vowel's letters
    const absorb = (p) => {
      put(p, { g: g + next.g })
      i++
    }

    switch (u.p) {
      case 'R':
        if (beforeVowel) put('R')
        else if (['AY', 'AW', 'OY', 'EY', 'OW', 'UW'].includes(prev)) put('AH', { s: 0 })
        break

      case 'AA':
        if (rSilent) absorb('AA')
        else if (rSounded) put(g.includes('o') ? 'OH' : 'AA')
        else if (/^(au|aw|augh|ough)$/.test(g)) put('AO')
        else if (g.startsWith('a') && prev !== 'W') put('AA')
        else put('OH')
        break

      case 'AO':
        if (rSilent) {
          absorb('AO')
        } else if (rSounded) {
          // "orange", "forest", "sorry" against "story", "glorious"
          const after = units[i + 3]
          const closed =
            next.g === 'rr' ||
            (['AH', 'IH', 'EH', 'AE'].includes(next2.p) && after !== undefined && !isVowel(after.p))
          put(g === 'o' && closed ? 'OH' : 'AO')
        } else {
          put(g === 'o' ? 'OH' : 'AO')
        }
        break

      case 'ER':
        if (s > 0) {
          if (beforeVowel && /^(urr|our|orr|or)$/.test(g)) {
            put('AH', { g: g.replace(/r+$/, '') }) // "hurry", "worry", "courage"
            out.push({ p: 'R', s: 0, g: 'r' })
          } else {
            put('ER')
            if (beforeVowel) out.push({ p: 'R', s: 0, g: 'r' })
          }
        } else {
          put('AH')
          if (beforeVowel) out.push({ p: 'R', s: 0, g: 'r' })
        }
        break

      case 'EH':
        if (rSilent) {
          absorb('EA')
        } else if (rSounded && g.startsWith('a')) {
          const after = units[i + 3]
          const open =
            ['IY', 'IH', 'AH'].includes(next2.p) && (after === undefined || isVowel(after.p))
          put(next.g !== 'rr' && s === 1 && open ? 'EA' : 'AE') // "vary" against "carry"
        } else {
          put('EH')
        }
        break

      case 'IH':
      case 'IY':
        if (rSilent) absorb('IA')
        else if (rSounded && !(u.p === 'IH' && /^[iy]+$/.test(g))) put('IA') // "serious", not "spirit"
        else put(u.p)
        break

      case 'UH':
        if (rNext && ['T', 'D', 'N'].includes(prev) && /^(u|eu)$/.test(g)) {
          out.push({ p: 'Y', s: 0, g: '' })
        }
        if (rSilent) absorb('UA')
        else put(rSounded ? 'UA' : 'UH')
        break

      case 'UW':
        if (['T', 'D', 'N'].includes(prev) && yodLetters.test(g)) out.push({ p: 'Y', s: 0, g: '' })
        put('UW')
        break

      case 'AE':
        if (
          bath &&
          s > 0 &&
          next !== undefined &&
          (['F', 'TH', 'S', 'DH'].includes(next.p) || (['N', 'M'].includes(next.p) && next2))
        ) {
          put('AA')
          bath = false
        } else {
          put('AE')
        }
        break

      case 'AH':
        if (s === 0 && g === 'i' && i === n - 2 && next.p === 'L' && /[^aeiou]ile$/.test(word)) {
          put('AY', { s: 2 }) // "mobile", "missile"
        } else {
          put('AH')
        }
        break

      default:
        put(u.p)
    }
  }
  return out
}
