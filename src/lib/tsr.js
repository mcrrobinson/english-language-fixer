// "ESS" mode: Traditional Spelling Revised (TSR), the scheme the English
// Spelling Society currently supports. TSR keeps a traditional spelling
// wherever its own rules already predict the pronunciation and respells the
// word only where they do not, so every rule here looks at the original
// letters as well as the sounds.
//
// The rules follow "Traditional Spelling Revised: Complete Guidance" (Stephen
// Linstead, October 2023); the section numbers in the comments are that
// document's. The word list is respelt when the dictionary is built
// (scripts/build-ess.mjs); the page itself only looks words up.

// D2: common irregular words that keep their spelling, with "being" (Annex A)
// and the -ould group (D4 xi).
export const SIGN_WORDS = new Set(
  (
    'i you he she we me us your their theirs them are was were have having ' +
    'one none once two four seven eleven twelve fourteen seventeen ' +
    'monday wednesday saturday january february april july autumn ' +
    'than that then thence there these this those thus with ' +
    'what where who whose the of to today any anyone every very eye either neither ' +
    'nothing some super woman women yes being could should would'
  ).split(' '),
)

// Spellings the guidance states outright that its rules would not produce.
export const GUIDE_WORDS = new Map([
  ['queue', 'kue'], // C3 g x
  ['son', 'sunn'], // F: told apart from "sun"
  ['aunt', 'aunt'], // Annex B: a "bath" word, left alone
  ['miser', 'miser'], // C3 d
  ['precious', 'precious'], // D3
  ['bother', 'bother'], // D4 xii
  ['worn', 'worn'], // D4 xiv
  // Annex C, table of common words
  ['bass', 'baiss'],
  ['because', 'becoz'],
  ['blood', 'bluud'],
  ['government', 'guvernment'],
  ['money', 'munny'],
  ['police', 'police'],
])

// Annex B: the only words given one spelling per accent.
export const ACCENT_WORDS = {
  uk: new Map([['tomato', 'tomaato'], ['vase', 'vaaz'], ['buoy', "b'oy"]]),
  us: new Map([['tomato', 'tomato'], ['vase', 'vaiss'], ['buoy', 'booy']]),
}

// C3 a: "al" for the sound of "law" in words with a sense of totality
const AL_WORDS = /^(also|albeit|almighty|almost|altogether|always|although|already|alright)/

// D3: endings kept as they are
const SUFFIX = /^(tion|sion|ssion|cion|cian|cean|cial|tial|cious|cient|cience|tient|tience|sure|sual)/

const VOWELS = new Set('AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW OH IA EA UA'.split(' '))
const VOICELESS = new Set(['K', 'F', 'P', 'T', 'CH'])
const isVowelLetter = (c) => c !== undefined && 'aeiouy'.includes(c)
const softens = (c) => c === 'e' || c === 'i' || c === 'y'

class Unhandled extends Error {}
const giveUp = (why) => {
  throw new Unhandled(why)
}

/**
 * British pronunciations do not sound r after a vowel, but TSR keeps the
 * letter for those who do (Annex B). Put the r back as a sound of its own so
 * that one set of rules serves both accents.
 */
export function rhoticise(input) {
  // "fairy": the i belongs with the a
  const segs = []
  for (const seg of input) {
    const prev = segs.at(-1)
    const pair = prev ? prev.g + seg.g : ''
    if (seg.ph.length === 0 && prev && prev.ph.length === 1 && ['EA', 'IA', 'UA', 'AO'].includes(prev.ph[0]) && /^(ai|ea|ee|ie|ei|oo|ou|oa)$/.test(pair)) {
      prev.g = pair
    } else segs.push({ ...seg })
  }
  const out = []
  for (const seg of segs) {
    const p = seg.ph.at(-1)
    const at = seg.g.indexOf('r')
    if (seg.ph.length === 0 || !VOWELS.has(p) || at === -1) {
      // "idea", "real": the British "near" vowel without an r is two vowels
      const following = segs[segs.indexOf(seg) + 1]?.ph[0]
      if (p === 'IA' && seg.g === 'ea' && following === 'L') out.push({ ...seg, ph: ['IY'] })
      else if ((p === 'IA' || p === 'UA') && seg.g.length === 2 && seg.ph.length === 1 && following !== 'R') {
        out.push({ ...seg, g: seg.g[0], ph: [p === 'IA' ? 'IY' : 'UW'] })
        out.push({ g: seg.g[1], ph: ['AH'], s: 0, i: seg.i + 1 })
      } else out.push(seg)
      continue
    }
    if (p === 'ER' || (p === 'AH' && seg.s === 0)) {
      out.push({ ...seg, ph: [...seg.ph.slice(0, -1), 'ER'] })
      continue
    }
    if (at === 0) {
      out.push(seg)
      continue
    }
    const head = seg.g.slice(0, at)
    const rs = /^r+/.exec(seg.g.slice(at))[0]
    const tail = seg.g.slice(at + rs.length)
    out.push({ ...seg, g: head })
    out.push({ g: rs, ph: ['R'], s: 0, i: seg.i + at })
    for (let n = 0; n < tail.length; n++) {
      out.push({ g: tail[n], ph: [], s: 0, i: seg.i + at + rs.length + n })
    }
  }
  return out
}

/**
 * Annex B: where British and American speech differ predictably the spelling
 * stays common to both. Bring a British pronunciation into line in two such
 * cases: "bath" words keep a plain <a>, and "sure" words keep their vowel.
 */
export function reconcile(uk, us) {
  const at = (i) => us.find((seg) => seg.ph.length && seg.i <= i && i < seg.i + seg.g.length)
  return uk.map((seg) => {
    const p = seg.ph.at(-1)
    const other = at(seg.i)?.ph.at(-1)
    if (p === 'AA' && (seg.g === 'a' || seg.g === 'au') && other === 'AE') return { ...seg, ph: ['AE'] }
    if (p === 'AO' && (other === 'UH' || (other === 'UW' && /^(oo|u|ou)$/.test(seg.g)))) return { ...seg, ph: [...seg.ph.slice(0, -1), 'UH'] }
    return seg
  })
}

/**
 * Respell one word.
 * @param {string} word lower-case traditional spelling, a-z only
 * @param {{g: string, ph: string[], s: number, i: number, rough?: boolean}[]} segs
 *   the letters lined up with the sounds (scripts/align.mjs: alignSegments)
 * @param {{base: 'uk'|'us', hasUk?: boolean, isWord?: (w: string) => boolean}} opts
 *   base: which accent the sounds are in; hasUk: a British reading exists too
 * @returns {{out: string, unsure: boolean}|null} null when the word has a
 *   letter-sound pairing no rule covers (most often a loan word): leave it
 */
export function tsrSpell(word, segs, opts) {
  try {
    return spellOrThrow(word, segs, opts)
  } catch (error) {
    if (error instanceof Unhandled) return null
    throw error
  }
}

function spellOrThrow(word, input, opts) {
  const us = opts.base === 'us'
  const isWord = opts.isWord ?? (() => false)
  let unsure = false
  if (input.some((seg) => seg.rough)) giveUp('rough alignment')

  // ---- tidy the alignment -------------------------------------------------
  const segs = []
  for (let k = 0; k < input.length; k++) {
    const seg = { ...input[k] }
    const next = input[k + 1]
    const prev = segs.at(-1)
    const p = seg.ph.at(-1)
    const nextIsVowel = next && next.ph.length > 0 && VOWELS.has(next.ph.at(-1)) && next.ph[0] !== 'AH'
    // "give", "since", "bridge", "bathe": the final e is a letter of its own
    if (seg.ph.length === 1 && !VOWELS.has(p) && /^(ve|the|ce|ge|dge|te)$/.test(seg.g) && !nextIsVowel && !(next && next.ph[0] === 'AH' && next.ph.length === 1)) {
      segs.push({ ...seg, g: seg.g.slice(0, -1) })
      segs.push({ g: 'e', ph: [], s: 0, i: seg.i + seg.g.length - 1 })
      continue
    }
    // "fire", "hour": an unstressed "er" after a vowel is r (and a silent e)
    if (p === 'ER' && seg.s === 0 && seg.ph.length === 1 && (seg.g === 're' || seg.g === 'r') && prev && prev.ph.length && VOWELS.has(prev.ph.at(-1))) {
      segs.push({ g: 'r', ph: ['R'], s: 0, i: seg.i })
      if (seg.g === 're') segs.push({ g: 'e', ph: [], s: 0, i: seg.i + 1 })
      continue
    }
    // the second letter of a pair: "arr" + "r", "p" + "p"
    if (seg.ph.length === 0 && prev && prev.ph.length && !isVowelLetter(seg.g) && prev.g.at(-1) === seg.g && prev.i + prev.g.length === seg.i) {
      prev.g += seg.g
      continue
    }
    // "barrel": r + "re" is "rr" + "e"
    if (prev && prev.ph[0] === 'R' && prev.g === 'r' && seg.ph.length === 1 && VOWELS.has(p) && seg.s === 0 && /^r./.test(seg.g)) {
      prev.g = 'rr'
      seg.g = seg.g.slice(1)
      seg.i += 1
      if (p === 'ER') seg.ph = ['AH']
    }
    // "willingness": ng + n, not n + gn
    if (prev && seg.g === 'gn' && prev.g === 'n' && prev.ph[0] === 'NG') {
      prev.g = 'ng'
      seg.g = 'n'
      seg.i += 1
    }
    // "acknowledge": the k stays with the c
    if (prev && seg.g === 'kn' && prev.g === 'c' && prev.ph[0] === 'K') {
      prev.g = 'ck'
      seg.g = 'n'
      seg.i += 1
    }
    // "interview": i + "ew" is the one sound of "view"
    if (prev && prev.g === 'i' && prev.ph.length === 1 && prev.ph[0] === 'Y' && seg.g === 'ew' && p === 'UW') {
      prev.g = 'iew'
      prev.ph = ['Y', 'UW']
      prev.s = seg.s
      continue
    }
    // "guilty": the u belongs with the g
    if (prev && prev.g === 'g' && prev.ph[0] === 'G' && VOWELS.has(p) && seg.ph.length === 1 && /^u[eiy]/.test(seg.g) && p !== 'UW') {
      prev.g = 'gu'
      seg.g = seg.g.slice(1)
      seg.i += 1
    }
    // "tried", "goes": the e belongs with the vowel
    if (prev && prev.ph.length && VOWELS.has(prev.ph.at(-1)) && prev.g.length === 1 && /^e[ds]$/.test(seg.g) && seg.ph.length === 1 && k === input.length - 1) {
      prev.g += 'e'
      seg.g = seg.g[1]
      seg.i += 1
    }
    // "walked": -ed after a consonant is a silent e and a d
    if (seg.g === 'ed' && seg.ph.length === 1 && (p === 'D' || p === 'T') && prev && prev.ph.length && !VOWELS.has(prev.ph.at(-1)) && k === input.length - 1) {
      segs.push({ g: 'e', ph: [], s: 0, i: seg.i, ending: 'ed' })
      segs.push({ ...seg, g: 'd', i: seg.i + 1 })
      continue
    }
    // q and its u count as one consonant
    if (prev && prev.g === 'q' && prev.ph[0] === 'K' && seg.g === 'u' && seg.ph[0] === 'W' && seg.ph.length === 1) {
      prev.g = 'qu'
      prev.ph = ['K', 'W']
      continue
    }
    segs.push(seg)
  }
  // a lesser stress on the syllable just before the main one is no stress
  // for spelling purposes: "irreverent", "illusion"
  {
    const vowels = segs.filter((seg) => seg.ph.length && VOWELS.has(seg.ph.at(-1)))
    const main = vowels.findIndex((seg) => seg.s === 1)
    vowels.forEach((seg, v) => {
      if (seg.s === 2 && vowels[v + 1]?.s === 1) seg.s = 0
      // nor is one marked on an indistinct vowel after it: "perfect"
      const p = seg.ph.at(-1)
      if (seg.s === 2 && main !== -1 && v > main && ((p === 'IH' && /^[aeou]$/.test(seg.g)) || (p === 'AH' && /^[aeio]$/.test(seg.g)))) seg.s = 0
    })
  }
  const n = segs.length
  const rest = (k) => word.slice(segs[k].i + segs[k].g.length)
  const before = (k) => word.slice(0, segs[k].i)
  const sounded = (k) => segs[k].ph.length > 0
  const nextSounded = (k) => {
    for (let j = k + 1; j < n; j++) if (sounded(j)) return j
    return -1
  }
  const prevSounded = (k) => {
    for (let j = k - 1; j >= 0; j--) if (sounded(j)) return j
    return -1
  }
  const nextPh = (k) => (nextSounded(k) === -1 ? null : segs[nextSounded(k)].ph[0])
  const prevPh = (k) => (prevSounded(k) === -1 ? null : segs[prevSounded(k)].ph.at(-1))
  const isVowelSeg = (k) => k >= 0 && sounded(k) && VOWELS.has(segs[k].ph.at(-1)) && !(segs[k].ph.length === 2 && segs[k].ph[0] === 'AH')
  const firstVowel = segs.findIndex((_, k) => isVowelSeg(k))
  // what a silent e is the end of: the word, or the stem of a longer word
  const ENDINGS = /^(s|d|ly|ful|fully|less|ness|ment|ments|ty)$/
  const stemEnd = (tail, k) => {
    if (tail === '' || ENDINGS.test(tail)) return true
    // the second half of a compound carries a stress: "homesick", not "generally"
    const nk = k === undefined ? -1 : segs.findIndex((seg, j) => j > k && seg.ph.length && VOWELS.has(seg.ph.at(-1)))
    return tail.length >= 3 && isWord(tail) && nk !== -1 && segs[nk].s > 0
  }
  // r followed by a "magic" e, or by -ing: "care", "caring" (C2 b)
  const rMagic = (r, k) => /^r(e|ing|ings)$/.test(r) || (/^re/.test(r) && stemEnd(r.slice(2), k)) || r === 'red' || r === 'res'

  // ---- vowels (section A, C2, C3, D4, Annex A) ----------------------------
  function vowel(k) {
    const seg = segs[k]
    const g = seg.g
    const p = seg.ph.at(-1)
    const yod = seg.ph.length === 2 && seg.ph[0] === 'Y'
    if (seg.ph.length === 2 && !yod) giveUp('odd pair')
    const st = seg.s
    const R = rest(k)
    const B = before(k)
    const final = R === ''
    const nextR = nextPh(k) === 'R'
    const nextVowel = isVowelSeg(nextSounded(k)) && nextSounded(k) === k + 1
    const prevP = prevPh(k)
    const V = (o, cls, extra = {}) => ({ t: 'V', o, cls, s: st, g, p, yod, k, ...extra })
    // "statute", "issue": the y of the u has melted into the consonant
    const melted = () => {
      const pk = prevSounded(k)
      if (pk === -1) return false
      const pg = segs[pk].g
      if (prevP === 'CH' || prevP === 'JH' || prevP === 'ZH') return /^(t|d|s|z)$/.test(pg)
      return prevP === 'SH' && (pg === 'x' || (/^ss?$/.test(pg) && st === 0))
    }
    const respelt = { respelt: true }

    // --- unstressed, indistinct vowels keep their letters (C3 g vii) ---
    if (st === 0 && p === 'ER') {
      if (yod) return /^(ur|ure)$/.test(g) ? V(g, 'weak') : giveUp(g)
      if (g === 'our') return V('or', 'weak') // C3 g ix
      if (g === 're') return V(/[cg]$/.test(B) ? 're' : 'er', 'weak') // Annex B
      if (g === 'yr') return V('ir', 'weak')
      if (g === 'oar') return V('or', 'weak')
      if (g === 'ure') return V(['CH', 'JH', 'SH', 'ZH', 'Y'].includes(prevP) ? 'ure' : 'ur', 'weak')
      if (/^(er|or|ar|ur|ir|eur)$/.test(g)) return V(g, 'weak')
      if (/^(err|orr|arr|urr|irr)$/.test(g)) return V(g.slice(0, 2), 'weak')
      return giveUp('er ' + g)
    }
    if (st === 0 && (p === 'UH' || p === 'UW') && g === 'u' && !final && !yod) return V('u', 'weak')
    if (st === 0 && (p === 'AH' || p === 'IH' || yod) && !(p === 'UW' && final)) {
      if (yod) return /^(u|eu|ew|ue)$/.test(g) ? V(g, 'weak') : giveUp('yod ' + g)
      if (g === 'y') return V(final ? 'y' : 'i', 'weak') // C3 f
      if (g === 'u' && p === 'IH') return V('i', 'weak')
      if (g.length === 1) return V(g, 'weak')
      if (g === 'ia') return V(/^ge/.test(R) ? 'i' : 'ia', 'weak')
      if (g === 'ei') return V('e', 'weak')
      if (g === 'ie') return V(/^[ds]?$/.test(R) ? 'ie' : 'i', 'weak')
      if (g === 'ea') return V(/[gc]$/.test(B) ? 'ea' : 'e', 'weak')
      if (g === 'ui') return V('i', 'weak')
      if (g === 'ough') return V('o', 'weak')
      if (g === 'ho') return V('o', 'weak')
      return V(g, 'weak')
    }

    const full = () => {
      switch (p) {
        case 'AE':
          if (g === 'a') return V('a', 'short')
          if (g === 'ai' || g === 'au') return V('a', 'short', respelt)
          return giveUp('ae ' + g)

        case 'EA':
        case 'EH': {
          // "air" as in stair, bare (C2 b i); <ear> is no longer used for it
          const air = p === 'EA' || (us && nextR && g !== 'e')
          if (air) {
            if (/^(ai|ae|ay|aye)$/.test(g)) return V(g, 'safe')
            if (g === 'a') {
              if (R.startsWith('rr')) return V('a', 'short')
              if (rMagic(R, k)) return V('a', 'safe')
              if (!nextR) return giveUp('ea a')
              if (us && isVowelLetter(R[1])) {
                // "parent" or "parish"? American speech does not say
                unsure = true
                return V('a', 'safe')
              }
              return V('ai', 'safe', respelt)
            }
            if (/^(ea|ei|e)$/.test(g)) return V('ai', 'safe', respelt)
            return giveUp('air ' + g)
          }
          if (g === 'e') return V('e', 'short')
          if (/^(ea|ai|a|ie|u|eo|ei|ay|ae)$/.test(g)) return V('e', 'short', respelt)
          return giveUp('eh ' + g)
        }

        case 'IA':
        case 'IH': {
          // "ear" as in near, here, serious (C2 b ii)
          const near = p === 'IA' || (us && nextR && /^(e|ea|ee|ie|ei)$/.test(g))
          if (near) {
            if (g === 'ea' || g === 'ee') return V(g, 'safe')
            if (g === 'e') return /^r?[aeiouy]/.test(R) ? V('e', 'safe') : V('ee', 'safe', respelt)
            if (g === 'ie' || g === 'ei' || g === 'i') return V('ee', 'safe', respelt)
            return giveUp('near ' + g)
          }
          if (g === 'ea' && nextPh(k) === 'L') return V('ea', 'safe') // really
          if (g === 'i') return V('i', 'short')
          if (g === 'y') return V('i', 'short') // C3 f
          if (/^(e|u|ui|o|ie|ee|ei|ia|a|ea)$/.test(g)) return V('i', 'short', respelt)
          return giveUp('ih ' + g)
        }

        case 'IY':
          if (us && nextR && /^(e|ea|ee|ie|ei|i)$/.test(g)) {
            if (g === 'ea' || g === 'ee') return V(g, 'safe')
            if (g === 'e') return /^r[aeiouy]/.test(R) ? V('e', 'safe') : V('ee', 'safe', respelt)
            return V('ee', 'safe', respelt)
          }
          if (g === 'ee' || g === 'ea') return V(g, 'safe')
          if (g === 'e') return V('e', 'long')
          if (g === 'ie') {
            if (st === 0 && /^[sd]?$/.test(R)) return V(final ? 'y' : 'ie', 'safe')
            return V('ee', 'safe', respelt) // A: <ie> never stands for this sound
          }
          if (g === 'y') return V('y', 'safe')
          if (g === 'ey') return st === 0 ? V('ey', 'safe') : V('ee', 'safe', respelt)
          if (g === 'i') {
            if (final || nextVowel) return V('i', 'safe')
            if (/^(que|gue)/.test(R)) return V('i', 'safe')
            if (/^[^aeiouy]+[aoi]$/.test(R)) return giveUp('loan') // pizza, kilo, bikini
            return V('ee', 'safe', respelt)
          }
          if (/^(ei|eo|ae|oe|ay)$/.test(g)) return V('ee', 'safe', respelt)
          return giveUp('iy ' + g)

        case 'AY':
          if (g === 'i') {
            // Annex A: "lion" is respelt lyon
            const skipped = k + 1 < n && !sounded(k + 1) && /^[aou]/.test(R) // trial, said in two syllables or one
            if ((nextVowel || skipped) && B !== '') return V('y', 'safe')
            if (/^(nd|ld|gn)/.test(R)) return V('i', 'safe', { group: R.slice(0, 2) }) // D4
            if (final) return V('i', 'safe')
            return V('i', 'long')
          }
          if (g === 'y' || g === 'igh' || g === 'uy' || g === 'ye') return V(g, 'safe')
          if (g === 'ie') return /^[sd]?$/.test(R) ? V('ie', 'safe') : V('i', 'long')
          if (g === 'eigh') return V('igh', 'safe', respelt)
          if (g === 'ei' || g === 'ai') return V('i', 'long')
          return giveUp('ay ' + g)

        case 'OW':
          if (g === 'o') {
            if (R.startsWith('ld')) return V('o', 'safe') // D4 viii
            if (/^lks?$/.test(R)) return V('o', 'safe', { group: 'lk' }) // D4 ix
            if (R === 's' && isWord(word.slice(0, -1))) return V('oe', 'safe', respelt) // C3 c: plurals
            return V('o', 'long')
          }
          if (g === 'oa' || g === 'oh') return V(g, 'safe')
          if (g === 'oe') return /^[sd]?$/.test(R) ? V('oe', 'safe') : giveUp('oe')
          if (/^(ow|ough|ou|ew|oo)$/.test(g)) {
            // C3 c: <ow> is kept for the sound of "town" only
            if (g === 'ou' && R.startsWith('ld')) return V('o', 'safe', respelt)
            if (final || nextVowel || R === 'e' || R === 'ed' || /^ings?$/.test(R)) return V('o', 'safe', respelt)
            if (R === 's') return V('oe', 'safe', respelt)
            return V('oa', 'safe', respelt)
          }
          return giveUp('ow ' + g)

        case 'AW':
          if (g === 'ou' || g === 'ow' || g === 'ough') return V(g, 'safe')
          if (g === 'hou') return V('ou', 'safe')
          return giveUp('aw ' + g)

        case 'OY':
          if (g === 'oi' || g === 'oy') return V(g, 'safe')
          if (g === 'uoy') return V('oy', 'safe', respelt)
          return giveUp('oy ' + g)

        case 'AO':
          if (nextR) {
            if (g === 'o') {
              if (R.startsWith('rr')) return V('o', 'short')
              if (us && /^r[aeiouy]/.test(R) && !rMagic(R, k)) unsure = true // "story" or "sorry"?
              return V('o', 'safe') // C2 b iv, D4 "-ore"
            }
            if (g === 'a') {
              // D4 xiii: war-
              if (/w$/.test(B) && !/[sdt]w$/.test(B)) return V('a', 'safe')
              return V('o', 'safe', respelt)
            }
            if (g === 'aw') return V(g, 'safe')
            if (/^(oo|oa|ou|au)$/.test(g)) return V('o', 'safe', respelt)
            return giveUp('or ' + g)
          }
          if (g === 'au' || g === 'aw' || g === 'augh') return V(g, 'safe')
          if (g === 'ough') return R.startsWith('t') ? V(g, 'safe') : giveUp('ough')
          if (g === 'o') return V('o', 'short')
          if (g === 'ou') return V('o', 'short', respelt)
          if (g === 'oa') return V('au', 'safe', respelt)
          if (g === 'a') {
            // C3 a and D4 i-iii: all, al-, ald, alk, alt
            if (R.startsWith('ll') && st > 0) return V('a', 'safe', { group: 'll' })
            if (B === '' && AL_WORDS.test(word)) return V('a', 'safe')
            if (/^(ld|lt)/.test(R)) return V('a', 'safe')
            if (R.startsWith('lk')) return V('a', 'safe', { group: 'lk' })
            return V('au', 'safe', respelt)
          }
          return giveUp('ao ' + g)

        case 'OH':
          if (g === 'o') return V('o', 'short')
          if (/^(a|au|ow|ou|ho)$/.test(g)) return V('o', 'short', respelt)
          return giveUp('oh ' + g)

        case 'AA':
          if (nextR) {
            if (g === 'a') return V('a', R.startsWith('rr') || /^r[aeiouy]/.test(R) ? 'short' : 'safe')
            if (g === 'o') return V('o', 'short') // sorry
            if (/^(ea|e|aa)$/.test(g)) return V('a', 'safe', respelt)
            return giveUp('ar ' + g)
          }
          if (g === 'al' || g === 'ah' || g === 'aa') return V(g, 'safe')
          if (g === 'a' && final) return V('a', 'safe') // ha, spa
          if (us) {
            if (g === 'o') return V('o', 'short') // "lot" (Annex B)
            if (g === 'a') {
              if (prevP === 'W') return V('o', 'short', respelt)
              if (/^l[mfv]/.test(R)) return V('a', 'safe')
              // "father" is faather, but only a British reading can confirm it
              return opts.hasUk ? V('aa', 'safe', respelt) : V('a', 'safe')
            }
            if (/^(au|aw|augh)$/.test(g)) return V(g, 'safe')
            if (g === 'ough') return R.startsWith('t') ? V(g, 'safe') : giveUp('ough')
            if (g === 'ho' || g === 'ow' || g === 'ou') return V('o', 'short', respelt)
            return giveUp('aa ' + g)
          }
          if (g === 'a') return V('aa', 'safe', respelt)
          return giveUp('aa ' + g)

        case 'AH':
          if (g === 'u') return V('u', 'short')
          if (g === 'o' && R.startsWith('ther')) return V('o', 'safe') // D4 xii
          if (/^(o|ou|oo|oe)$/.test(g)) return V('u', 'short', respelt)
          return giveUp('ah ' + g)

        case 'UA':
        case 'UH':
          if (nextR || p === 'UA') {
            if (yod) return g === 'u' || g === 'eu' ? V(g, 'safe') : giveUp('ure ' + g)
            if (g === 'oo') return V('oo', 'safe')
            if (/^(u|ou|eu|o)$/.test(g)) return V('oo', 'safe', respelt)
            return giveUp('oor ' + g)
          }
          if (yod) return giveUp('yuh')
          if (g === 'u' && melted()) return V('u', 'weak')
          if (g === 'u' && st !== 1 && /f$/.test(B) && /^l(ly|s|ness)?$/.test(R)) return V('u', 'weak') // -ful
          // A: the new grapheme <uu>
          if (/^(oo|u|ou|o)$/.test(g)) return V('uu', 'safe', { respelt: true, uu: true })
          return giveUp('uh ' + g)

        case 'UW': {
          const uLike = /^(u|ue|ew|eu)$/.test(g)
          // Americans drop the y of "tune", "new", "assume": TSR keeps one
          // spelling for both (Annex B), so these count as the sound of "due"
          const before2 = prevSounded(k) > 0 ? prevPh(prevSounded(k)) : null
          const dropped = uLike && ((us && ['T', 'D', 'N'].includes(prevP)) || ['S', 'Z', 'TH'].includes(prevP) || (prevP === 'L' && (before2 === null || VOWELS.has(before2))))
          if (yod || dropped || (prevP === 'Y' && uLike) || (uLike && melted())) {
            if (g === 'u') return V('u', 'long', { yod: true })
            if (g === 'ue' || g === 'ew' || g === 'eu') return V(g, 'safe')
            if (g === 'iew') return V('ew', 'safe', respelt)
            if (/^(eau|ui)$/.test(g)) return V('ue', 'safe', respelt)
            return giveUp('yuw ' + g)
          }
          // A: <oo> alone stands for the sound of "food"
          if (g === 'oo') return V('oo', 'safe')
          if (g === 'u' && nextVowel) return V('u', 'safe') // Annex A: ruin
          if (/^(u|ue|ew|eu|o|ou|oe|ough|ui|wo)$/.test(g)) return V('oo', 'safe', respelt)
          return giveUp('uw ' + g)
        }

        case 'EY':
          if (g === 'a') {
            if (/^ng[eiy]/.test(R) || /^st[eiy]/.test(R)) return V('a', 'safe') // D4 iv, v
            return V('a', 'long')
          }
          if (/^(ai|ay|ei|eigh|ey)$/.test(g)) return V(g, 'safe')
          if (/^(ea|aigh|au)$/.test(g)) return V('ai', 'safe', respelt)
          return giveUp('ey ' + g) // cafe, ballet

        case 'ER': {
          if (yod) return giveUp('yer')
          // "hurry", "worry", "courage": a short vowel and r in British speech
          if (us && nextVowel) {
            if (/^(u|o|ou)/.test(g)) return V('urr', 'safe', { respelt: g !== 'urr' })
            if (/^(i|y)/.test(g)) return V('irr', 'safe')
            if (/^e/.test(g)) return V('err', 'safe')
          }
          if (/^(er|ir|ur|err|irr|urr)$/.test(g)) return V(g, 'safe')
          if (g === 'ear') return V('er', 'safe', respelt)
          if (g === 'or') return /w$/.test(B) ? V('or', 'safe') : V('ur', 'safe', respelt) // D4 xiv
          if (g === 'our') return V('ur', 'safe', respelt)
          if (g === 'yr') return V('ir', 'safe')
          if (g === 'olo') return V('er', 'safe', respelt)
          return giveUp('er ' + g)
        }
      }
      return giveUp('vowel ' + p)
    }

    const tok = full()
    if (st === 0) {
      // an unstressed i that says its name at the start of a word (idea)
      if (tok.cls === 'long' && p === 'AY' && k === firstVowel && !final) tok.cls = 'fail'
      else if (tok.cls === 'long' || tok.cls === 'short') {
        tok.full = tok.cls === 'long'
        tok.cls = 'weak'
      }
    }
    return tok
  }

  // ---- consonants (section B, C3, D3, E) ----------------------------------
  // s for /s/: C3 d
  // Returns false, true, or 'fixed' when a prefix or word boundary settles it.
  function sKeeps(k, idx, voiced) {
    const a = prevPh(k)
    const pk = prevSounded(k)
    let nk = nextSounded(k)
    // the -ed of "increased" is an ending, not part of the word
    if (nk !== -1 && nk === n - 1 && segs[nk].g === 'd' && segs[nk - 1]?.ending) nk = -1
    const b = nk === -1 ? null : segs[nk].ph[0]
    const shortI = word[1] === 'i' && segs.find((seg) => seg.i === 1)?.ph[0] === 'IH'
    const dis = /^(dis|mis)/.test(word) && idx === 2 && shortI
    const con = /^(con|per)s/.test(word) && idx === 3
    if (voiced) {
      // s for /z/ wherever the rules above do not make it /s/
      if (pk === -1 || dis || con) return false
      if (VOICELESS.has(a) || VOICELESS.has(b)) {
        // "newspaper": the s ends the first of two words
        const head = word.slice(0, idx + 1)
        const tail = word.slice(idx + 1)
        return head.length >= 3 && tail.length >= 3 && isWord(head) && isWord(tail)
      }
      return true
    }
    if (pk === -1 || dis || con) return 'fixed'
    if (VOICELESS.has(a) || VOICELESS.has(b)) return true
    if (a === 'TH' && b === null) return true
    if (idx === 2 && AL_WORDS.test(word)) return 'fixed'
    // the endings -ous and -us
    const tail = word.slice(idx + 1)
    if (segs[pk].s === 0 && (/ou$/.test(segs[pk].g) || segs[pk].g === 'u') && /^(|ly|ness)$/.test(tail)) return true
    // two halves, each a word
    const head = word.slice(0, idx)
    const SHORT = /^(be|in|on|up|to|by|no|so|it|he|me|we|my|re|un|co)$/
    const half = word.slice(idx)
    if (half.length >= 3 && isWord(half) && (SHORT.test(head) || (head.length >= 3 && isWord(head)))) return 'fixed'
    // after a consonant inside a word (insist, answer), but not where the
    // stem ends in -se (horses, from horss)
    if (!isVowelLetter(word[idx - 1]) && nk !== -1) {
      const stem = word.slice(0, idx + 1) + 'e'
      if (isVowelSeg(nk) && /^(es|ed|ing|ings|er|ers)$/.test(tail) && isWord(stem)) return false
      return true
    }
    return false
  }

  const DOUBLES = { b: 'bb', d: 'dd', f: 'ff', l: 'll', m: 'mm', n: 'nn', p: 'pp', r: 'rr', t: 'tt', v: 'vv', z: 'zz' }

  function consonant(k) {
    const seg = segs[k]
    const g = seg.g
    const p = seg.ph[0]
    const R = rest(k)
    const final = R === ''
    const C = (o, extra = {}) => ({ t: 'C', o, p, g, k, ...extra })
    const nk = nextSounded(k)
    const nextStressedU = nk !== -1 && isVowelSeg(nk) && segs[nk].g[0] === 'u' && segs[nk].s > 0
    const plain = (letter) => {
      if (g === letter) return C(letter, { dform: DOUBLES[letter] })
      if (g === letter + letter) return C(g, { dbl: true, single: letter })
      return null
    }
    if (seg.ph.length === 2) {
      if (g === 'x') return C('x', { two: true })
      if (g === 'qu') return C('qu', { unit: true })
      if (g === 'le' && seg.ph[0] === 'AH') return { t: 'V', o: 'le', cls: 'weak', s: 0, g, p: 'AH', syl: true, k }
      if (g === 'm' && seg.ph[0] === 'AH') return C('m')
      return giveUp('pair ' + g)
    }
    // D3: endings such as -tion keep their spelling
    const m = SUFFIX.exec(word.slice(seg.i))
    if (m && ['SH', 'ZH', 'CH'].includes(p) && m[0].startsWith(g) && prevSounded(k) !== -1) {
      // "ensure" is not "measure": there the s starts a stressed syllable
      const stressed = nk !== -1 && segs[nk].s > 0
      if (!(m[0] === 'sure' && p === 'SH' && stressed)) {
        frozen = seg.i + m[0].length
        return C(g, { suffix: m[0] })
      }
    }
    switch (p) {
      case 'B': case 'L': case 'P':
        return plain(g[0]) ?? giveUp(p + g)
      case 'D':
        if (g === 'ed') return C('ed')
        return plain('d') ?? giveUp(p + g)
      case 'F':
        if (g === 'ph') return C('ph')
        if (g === 'gh') return R[0] === 't' ? C('f') : C('ff', { dbl: true })
        return plain('f') ?? giveUp(p + g)
      case 'G':
        if (g === 'g') return C('g', { dform: 'gg', hard: true })
        if (g === 'gg') return C('gg', { dbl: true })
        if (g === 'gh') return C('g', { dform: 'gg', hard: true })
        if (g === 'gu') return C('gu', { hardU: true })
        if (g === 'gue') {
          const pv = prevSounded(k)
          const long = pv !== -1 && ['OW', 'IY', 'EY', 'AA', 'UW'].includes(segs[pv].ph.at(-1)) && segs[pv].s > 0
          return C(long ? 'gue' : 'g') // Annex B: -og over -ogue
        }
        return giveUp(p + g)
      case 'HH':
        if (g === 'h') return C('h')
        if (g === 'wh') return C('h')
        return giveUp(p + g)
      case 'JH':
        if (g === 'j') return C('j')
        if (g === 'g') return C('g', { soft: true, dform: 'dg' })
        if (g === 'ge') return C('ge', { softE: true })
        if (g === 'dg') return C('dg', { soft: true, dbl: true })
        if (g === 'gg') return C('g', { soft: true, dform: 'dg' })
        if (g === 'd') return C('d', { dform: 'dd' })
        if (g === 'di' || g === 'dj' || g === 'gi') return C(g)
        return giveUp(p + g)
      case 'K':
        if (g === 'c' || g === 'k') return C(g, { dform: 'ck', hardC: g === 'c' })
        if (g === 'ck') return C('ck', { dbl: true })
        if (g === 'cc') return C('ck', { dbl: true, single: 'c', hardC: true }) // C3 g viii
        if (g === 'ch') return C('ch', { dform: 'ck' })
        if (g === 'qu') return C('k', { dform: 'ck' })
        if (g === 'que' || g === 'cq') return C(g)
        if (g === 'kh') return C('k')
        if (g === 'q') return C('q')
        return giveUp(p + g)
      case 'M':
        if (g === 'mb' || g === 'mn') return C('m', { dform: 'mm' })
        return plain('m') ?? giveUp(p + g)
      case 'N':
        if (g === 'kn' || g === 'pn') return C('n', { dform: 'nn' })
        if (g === 'gn') return C('n', { dform: 'nn', gn: true })
        return plain('n') ?? giveUp(p + g)
      case 'NG':
        if (g === 'ng') return C('ng', { ng: true })
        if (g === 'n') return C('n')
        if (g === 'ngue') return C('ng')
        return giveUp(p + g)
      case 'R':
        if (g === 'wr' || g === 'rh') return C('r', { dform: 'rr' })
        if (g === 'rrh') return C('rr', { dbl: true, single: 'r' })
        return plain('r') ?? giveUp(p + g)
      case 'S': {
        if (g === 'ss') return C('ss', { dbl: true })
        if (g === 'c') return C(g, { softC: true, dform: 'ss' })
        if (g === 'sc') return C(g, { softC: true, dbl: true })
        if (g === 'ce') return C('ce', { softCE: true })
        if (g === 'z') return C('z')
        const idx = g === 'ps' ? seg.i + 1 : seg.i
        if (/^(s|ps|st|sw)$/.test(g)) {
          const keeps = sKeeps(k, idx, false)
          if (!keeps) return C('ss', { dbl: true, forced: true })
          return C('s', keeps === 'fixed' ? {} : { dform: 'ss' })
        }
        return giveUp(p + g)
      }
      case 'SH':
        if (g === 'sh') return C('sh')
        if (g === 'ch' || g === 'sch') return C('sh')
        if (g === 's' || g === 'ss') return nextStressedU ? C('sh') : C(g, g === 'ss' ? { dbl: true } : {})
        if (/^(ti|ci|si|ssi|sci|ce|c|t|xi)$/.test(g)) return C(g)
        return giveUp(p + g)
      case 'T':
        if (g === 'ed' || g === 'd') return C(g)
        if (g === 'th' || g === 'pt' || g === 'bt' || g === 'ct') return C('t', { dform: 'tt' })
        return plain('t') ?? giveUp(p + g)
      case 'CH':
        if (g === 'ch') return C('ch')
        if (g === 'tch') return C('tch', { dbl: true, single: 'ch' })
        if (g === 't') return C('t', { dform: 'tt' })
        if (g === 'ti' || g === 'te') return C(g)
        return giveUp(p + g)
      case 'TH': case 'DH':
        return g === 'th' ? C('th') : giveUp(p + g)
      case 'V':
        if (g === 'f' || g === 'ph') return C('v', { dform: 'vv' })
        return plain('v') ?? giveUp(p + g)
      case 'W':
        if (g === 'w' || g === 'wh') return C(g)
        if (g === 'u') return C(/g$/.test(before(k)) ? 'w' : 'u') // C3 b: langwage
        return giveUp(p + g)
      case 'Y':
        if (g === 'y') return C(g)
        // Annex A: the i of "bastion" behaves as a vowel letter
        if (g === 'i') return { t: 'V', o: 'i', cls: 'weak', s: 0, g, p: 'Y', glide: true, k }
        return giveUp(p + g)
      case 'Z':
        if (g === 'z') return C('z', { dform: 'zz' })
        if (g === 'zz') return C('zz', { dbl: true })
        if (g === 'x') return C('x')
        if (g === 's' || g === 'ss') return sKeeps(k, seg.i, true) ? C('s', { dform: 'zz' }) : C('z', { dform: 'zz' })
        return giveUp(p + g)
      case 'ZH':
        if (/^(s|si|g|ge|z|ti|zi)$/.test(g)) return C(g, g === 'g' || g === 'ge' ? { soft: true } : {})
        return giveUp(p + g)
    }
    return giveUp('consonant ' + p)
  }

  // ---- letters with no sound (section E) -----------------------------------
  function silent(k) {
    const seg = segs[k]
    const c = seg.g
    const R = rest(k)
    if (c === 'e') {
      const pk = prevSounded(k)
      if (seg.ending) return { t: 'E', o: 'e', kind: 'ed', k }
      if (R === '') return { t: 'E', o: 'e', kind: 'final', k }
      if (pk !== -1 && !isVowelSeg(pk)) {
        if (R === 's') return { t: 'E', o: 'e', kind: 'es', k }
        if (R === 'd') return { t: 'E', o: 'e', kind: 'ed', k }
        if (stemEnd(R, k)) return { t: 'E', o: 'e', kind: 'stem', k }
      }
    }
    // a vowel letter that speech skips: "different", "chocolate"
    if (isVowelLetter(c) && c !== 'y') return { t: 'V', o: c, cls: 'weak', s: 0, g: c, p: null, k, mute: true }
    if (c === 'h' && R === '' && k > 0 && isVowelSeg(prevSounded(k))) return { t: 'X', o: 'h', k } // oh, ah
    if (c === 'l') {
      // D4: -alk, -olk; also the l of "half" and "calm"
      const pk = prevSounded(k)
      const pv = pk === -1 ? null : segs[pk].ph.at(-1)
      if (pk !== -1 && isVowelSeg(pk) && /^[kfmv]/.test(R) && (pv !== 'AE' || /^[fv]/.test(R))) return { t: 'X', o: 'l', k }
    }
    if (c === 'g' && /^n/.test(R)) {
      const pk = prevSounded(k)
      if (pk !== -1 && segs[pk].ph.at(-1) === 'AY') return { t: 'X', o: 'g', k } // D4 vi: -ign
    }
    // a silent consonant at the very end marks a French loan: ballet, debris
    if (R === '' && 'tsxzpd'.includes(c)) return giveUp('loan')
    if ('bghklpstw'.includes(c) || (c === 'c' && !/[xs]$/.test(before(k)))) {
      // E: redundant letters go, but not on the strength of a casual
      // pronunciation when another sounds the letter ("clothes", "often")
      if (opts.sounded?.has(seg.i)) return giveUp('sounded elsewhere')
      return { t: 'X', o: '', k }
    }
    return { t: 'C', o: c, p: null, g: c, k }
  }

  let frozen = -1
  const toks = segs.map((seg, k) => {
    if (seg.i + seg.g.length <= frozen) {
      if (!sounded(k) && !isVowelLetter(seg.g)) return { t: 'X', o: seg.g, k }
      if (!sounded(k) || isVowelSeg(k)) return { t: 'V', o: seg.g, cls: 'weak', s: 0, g: seg.g, p: seg.ph.at(-1), k, kept: true }
      return { t: 'C', o: seg.g, p: seg.ph[0], g: seg.g, k }
    }
    return !sounded(k) ? silent(k) : isVowelSeg(k) ? vowel(k) : consonant(k)
  })

  // -ign keeps its g (D4 vi)
  toks.forEach((tok, a) => {
    if (tok.gn && toks[a - 1]?.group === 'gn') tok.o = 'gn'
  })

  const live = () => toks.filter((tok) => tok.o !== '' || tok.t !== 'X')
  const letterAfter = (a) => {
    for (let b = a + 1; b < toks.length; b++) if (toks[b].o) return toks[b].o[0]
    return undefined
  }

  // ---- a final silent e (C1, E, Annex D) -----------------------------------
  for (let a = 0; a < toks.length; a++) {
    const e = toks[a]
    if (e.t !== 'E') continue
    const cluster = []
    let b = a - 1
    while (b >= 0 && toks[b].t !== 'V' && toks[b].t !== 'E') {
      if (toks[b].t === 'C') cluster.unshift(toks[b])
      b--
    }
    const v = b >= 0 && toks[b].t === 'V' ? toks[b] : null
    const last = cluster.at(-1)
    if (!v || !last) continue
    const soft = last.soft || last.softC
    const single = cluster.length === 1 && !last.two
    let drop = false
    if (soft || last.p === 'DH' || last.p === 'TH') drop = false
    else if (last.forced) drop = e.kind !== 'ed'
    else if (last.o === 'ss' && e.kind === 'final') drop = true
    else if (v.respelt && e.kind !== 'ed') drop = true
    else if (single && last.p === 'R' && v.cls !== 'short') drop = false
    else if (single && v.cls === 'short') drop = !last.dbl // giv, livd
    else if (single && v.cls === 'weak' && !v.syl) drop = v.o === 'i' && !v.full && last.o !== 'l' && e.kind !== 'ed' // engin, activ
    else if (last.p === 'V' && v.cls !== 'long' && (e.kind === 'final' || e.kind === 'es' || e.kind === 'stem')) drop = true // serv, leav
    if (drop) {
      e.o = ''
      e.t = 'X'
    }
  }

  // ---- letters that depend on the next one (B, C3 b) ----------------------
  toks.forEach((tok, a) => {
    if (tok.t !== 'C') return
    const nx = letterAfter(a)
    if (tok.hardC && tok.o === 'c' && softens(nx)) tok.o = 'k'
    if (tok.hardC && tok.single === 'c' && softens(nx)) tok.single = 'k'
    if (tok.hard && softens(nx)) {
      // <gg> keeps the g hard after n: lingger, longger
      let b = a - 1
      while (b >= 0 && toks[b].t === 'X') b--
      if (b >= 0 && toks[b].p === 'NG') tok.o = 'gg'
    }
    if (tok.ng && nx === 'e') {
      // D4 iv: hangger, to keep it apart from "danger"
      let b = a - 1
      while (b >= 0 && toks[b].t === 'X') b--
      if (b >= 0 && toks[b].t === 'V' && toks[b].o === 'a' && toks[b].p === 'AE') tok.o = 'ngg'
    }
    if (tok.hardU) tok.o = softens(nx) ? 'gu' : 'g'
    if (tok.p === 'JH' && tok.soft && tok.o === 'g' && !softens(nx)) {
      tok.o = 'j'
      tok.dform = null
    }
    if (tok.p === 'JH' && tok.soft && tok.o === 'g') {
      // D4 iv: flandge, to keep it apart from "change"
      let b = a - 1
      while (b >= 0 && toks[b].t === 'X') b--
      if (b > 0 && toks[b].p === 'N' && toks[b - 1].t === 'V' && toks[b - 1].p === 'AE' && toks[b - 1].s > 0) tok.o = 'dg'
    }
    if (tok.softE && softens(nx)) tok.o = 'g'
    if (tok.softCE && softens(nx)) tok.o = 'c'
    if (tok.softC && !softens(nx)) tok.o = tok.o === 'sc' ? 'ss' : 's' // mussle
  })

  // ---- magic e and doubling (C1, C2) ---------------------------------------
  const seq = live()
  const main = segs.findIndex((seg) => seg.s === 1)
  const strong = (v) => v.s === 1 || (v.s === 2 && (main === -1 || v.k < main))
  // C2 c i: un- and up- are short without help
  const unUp = /^un/.test(word) && isWord(word.slice(2)) ? 'n' : /^up/.test(word) ? 'p' : ''
  const LIQUID = new Set(['r', 'l'])
  const STOPS = new Set(['b', 'c', 'd', 'f', 'g', 'k', 'p', 't', 'th', 'ph', 'ch'])
  for (let a = 0; a < seq.length; a++) {
    const v = seq[a]
    if (v.t !== 'V') continue
    const cluster = []
    let b = a + 1
    while (b < seq.length && seq[b].t !== 'V' && seq[b].t !== 'E') {
      if (seq[b].t === 'C') cluster.push(seq[b])
      else if (seq[b].o) cluster.push(seq[b]) // a kept silent consonant
      b++
    }
    const nextV = seq[b] ?? null
    const c = cluster[0]
    const single = cluster.length === 1 && c.t === 'C' && !c.two

    if (v.uu && c?.dbl && c.single) {
      c.o = c.single // puuding
      c.dbl = false
    }
    const prefix = a === 0 && v.o === 'u' && c?.o === unUp
    if (v.cls === 'short' && strong(v) && single && nextV && !c.dbl && !prefix) {
      const ing = (t) => t && t.o === 'i' && seq[seq.indexOf(t) + 1]?.o === 'ng' && seq.indexOf(t) + 2 >= seq.length
      // C2 a: i + consonant + i is short anyway, except before -ing
      const iRule = v.o === 'i' && nextV.t === 'V' && (nextV.o[0] === 'i' || nextV.o === 'y') && !ing(nextV)
      if (c.suffix) {
        // D3: -ssion keeps the vowel short where -tion would not
        if (c.o[0] === 't' && v.o !== 'i') c.o = 'ss' + c.o.slice(1)
      } else if (!iRule && c.dform) {
        c.o = c.dform
        c.dbl = true
      }
    }
    const tailText = seq.slice(b).map((t) => t.o).join('')
    if (v.cls === 'short' && strong(v) && v.o === 'i' && cluster.length === 2 && /^(|er|ers|ing|ings)$/.test(tailText) && /^[ln]$/.test(c.o) && cluster[1].o === 'd') {
      c.o += c.o // D4 vii: winnd, apart from "wind" as in "find"
    }
    if (v.cls === 'long' || v.cls === 'fail') {
      let ok = false
      if (v.cls === 'fail') ok = false
      else if (cluster.length === 0) ok = true
      else if (single && nextV && !c.dbl) ok = !(c.suffix && v.o === 'i')
      else if (cluster.length === 2 && nextV && !c.dbl && STOPS.has(c.o) && LIQUID.has(cluster[1].o)) ok = true
      if (!ok) {
        const first = !seq.slice(0, a).some((t) => t.o)
        v.o = { a: 'ai', e: 'ee', i: first ? 'ie' : 'y', o: 'oa', u: v.yod || v.p !== 'UW' ? 'ue' : 'oo' }[v.o] ?? v.o
        v.respelt = true
        // the e that no longer has a job
        const e = seq[b]
        if (e && e.t === 'E' && e.kind !== 'ed' && !cluster.at(-1).soft && !cluster.at(-1).softC) {
          e.o = ''
          e.t = 'X'
        }
      }
    }
    const beforeLiquid = cluster.length === 2 && c.t === 'C' && cluster[1].t === 'C' && LIQUID.has(cluster[1].o)
    if (v.cls === 'weak' && v.s === 0 && !v.syl && !v.glide && (single || beforeLiquid) && nextV && c.dbl && c.single) {
      c.o = c.single // G: doubling marks a stressed vowel: comittee
      c.dbl = false
    }
  }

  // ---- two vowels side by side (Annex A) -----------------------------------
  const HYPHEN = new Set(['ea', 'ee', 'ei', 'ie', 'oa', 'oe', 'oi', 'oo', 'ou', 'ai', 'au'])
  const seq2 = live()
  for (let a = 0; a + 1 < seq2.length; a++) {
    const x = seq2[a]
    const y = seq2[a + 1]
    if (x.t !== 'V' || y.t !== 'V' || y.syl || x.mute || y.mute || !x.o || !y.o) continue
    const pair = x.o.at(-1) + y.o[0]
    if (x.o.length > 1 && x.respelt && x.o.at(-1) === y.o[0]) {
      y.pre = '-' // throo-out
      continue
    }
    if (!HYPHEN.has(pair) || x.o.length > 1) continue
    const last = a + 2 >= seq2.length
    if (y.o === 'i' && seq2[a + 2]?.o === 'ng' && a + 3 >= seq2.length) continue // going
    if (pair === 'ea' && last && y.o === 'a') x.o = 'i' // idea
    else y.pre = '-'
  }

  let out = seq2.map((tok) => (tok.pre ?? '') + tok.o).join('')
  // k for the hard sound before e, i and y
  out = out.replace(/c(?=[eiy])/g, (m, at) => {
    const tok = hardAt(seq2, at)
    return tok ? 'k' : m
  })
  return { out, unsure }
}

/** Is the c at this place in the output one that stands for /k/? */
function hardAt(seq, at) {
  let pos = 0
  for (const tok of seq) {
    const text = (tok.pre ?? '') + tok.o
    if (at < pos + text.length) return tok.t === 'C' && tok.p === 'K' && tok.o.endsWith('c') && at === pos + text.length - 1
    pos += text.length
  }
  return false
}
