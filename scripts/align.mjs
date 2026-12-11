// Build-time helper: lines up the letters of a traditional spelling with the
// phonemes of its pronunciation, so that each sound knows which letters spelt
// it. Uses a small dynamic programme over a table of known letter groups.

import { isVowel } from '../src/lib/scheme.js'

const G = {
  AA: 'a o ah aa au aw ough augh ea e ow ho ar ear er al',
  AE: 'a ai au',
  AH: 'u o a e i ou oo oe io ia eo ai y au iou eou ea ie ah ough er or ar our re ure ur ir yr eur r',
  AO: 'o a au aw ou ough augh oa oo or ore oor our oar ar aur',
  // British-only vowels: lot, near, square, cure
  OH: 'o a au ow ho e ou',
  IA: 'ear eer ere ier ea ia eir e ir',
  EA: 'air are ear ere eir ayer a ar',
  UA: 'ure oor our ur ua ue u',
  AW: 'ou ow ough au',
  AY: 'i y ie igh eigh ei uy ye ai eye',
  EH: 'e ea a ai ie u ay eo ei ae',
  ER: 'er ur ir or ear our ar re ure yr eur r olo ere ier oar urr err irr orr uer',
  EY: 'a ai ay ei ey ea eigh e aigh au ae',
  IH: 'i y e a u o ui ie ee ei ai ia ea',
  IY: 'e ee ea y ie i ei ey eo ae oe ay',
  OW: 'o oa ow oe ou ough ew eau oh oo au',
  OY: 'oi oy uoy',
  UH: 'u oo ou o',
  UW: 'oo u ou o ew ue ui oe ough eu wo ieu',
  B: 'b bb', CH: 'ch tch t ti c te', D: 'd dd ed', DH: 'th the', F: 'f ff ph gh',
  G: 'g gg gh gu gue', HH: 'h wh j', JH: 'j g dg dge ge gg d di dj gi',
  K: 'c k ck ch cc q qu que cq kh', L: 'l ll', M: 'm mm mb mn', N: 'n nn kn gn pn',
  NG: 'ng n ngue', P: 'p pp', R: 'r rr wr rh rrh', S: 's ss c sc ce ps st z sw',
  SH: 'sh ti ci ssi si s ch ss sci ce c sch t', T: 't tt ed th pt bt d',
  TH: 'th', V: 'v ve f vv ph', W: 'w wh u o', Y: 'y i j', Z: 'z s zz ss x',
  ZH: 's si g ge z zi j ti',
}
const SINGLE = {}
for (const [p, list] of Object.entries(G)) SINGLE[p] = new Set(list.split(' '))

// letter groups that stand for two sounds at once
const DOUBLE = {
  'Y UW': 'u ew eu ue eau iew ieu',
  'Y UH': 'u eu',
  'Y UA': 'u eu ure ur',
  'Y AH': 'u',
  'Y ER': 'ur ure',
  'K S': 'x',
  'G Z': 'x',
  'K SH': 'x xi',
  'W AH': 'o',
  'AH L': 'le',
  'AH M': 'm',
  'T S': 'z zz',
}
const PAIR = {}
for (const [p, list] of Object.entries(DOUBLE)) PAIR[p] = new Set(list.split(' '))

const isVowelLetter = (c) => 'aeiouy'.includes(c)

/** The cheapest way of lining the letters up with the sounds. */
// For alignSegments only: among equally good alignments, prefer "sh"+"o" to
// "s"+"ho" (shot), "ee"+"d" to "e"+"ed" (feed) and "rr"+"e" to "r"+"re".
const nudge = (g, vowel) => (g === 'ed' || (vowel && /^[hr]/.test(g)) ? 0.05 : 0)
const EXTRA = { AO: new Set(['ure', 'ur']) }

function trace(word, phones, fine = false) {
  const letters = word.replace(/[^a-z]/g, '')
  const ps = phones.map((x) => x.replace(/\d/, ''))
  const L = letters.length
  const P = ps.length
  const INF = 1e9
  const cost = Array.from({ length: L + 1 }, () => new Float64Array(P + 1).fill(INF))
  const back = Array.from({ length: L + 1 }, () => new Array(P + 1).fill(null))
  cost[0][0] = 0
  const relax = (i, j, ni, nj, c, kind) => {
    if (cost[i][j] + c < cost[ni][nj]) {
      cost[ni][nj] = cost[i][j] + c
      back[ni][nj] = [i, j, kind]
    }
  }
  for (let i = 0; i <= L; i++) {
    for (let j = 0; j <= P; j++) {
      if (cost[i][j] >= INF) continue
      if (i < L) {
        // silent letter; a final e or the second of a doubled letter is cheap
        const c = letters[i]
        const cheap = (c === 'e' && i === L - 1) || (i > 0 && letters[i - 1] === c)
        relax(i, j, i + 1, j, cheap ? 0.5 : 1.2, 'silent')
      }
      if (j < P) {
        relax(i, j, i, j + 1, 3, 'nosound')
        for (let k = 1; k <= 4 && i + k <= L; k++) {
          const g = letters.slice(i, i + k)
          if (SINGLE[ps[j]].has(g) || (fine && EXTRA[ps[j]]?.has(g))) {
            relax(i, j, i + k, j + 1, fine ? nudge(g, isVowel(ps[j])) : 0, 'one')
          }
          if (j + 1 < P && PAIR[ps[j] + ' ' + ps[j + 1]]?.has(g)) {
            relax(i, j, i + k, j + 2, 0.1, 'two')
          }
        }
        const same = isVowelLetter(letters[i] ?? '') === isVowel(ps[j])
        if (i < L) relax(i, j, i + 1, j + 1, same ? 2 : 4, 'sub')
      }
    }
  }
  return { letters, back, L, P }
}

/**
 * @param {string} word lower-case traditional spelling
 * @param {string[]} phones ARPAbet phonemes with stress digits, e.g. "IH1"
 * @returns {{p: string, s: number, g: string}[]}
 */
export function align(word, phones) {
  const { letters, back, L, P } = trace(word, phones)
  const units = phones.map((x) => ({
    p: x.replace(/\d/, ''),
    s: /\d/.test(x) ? Number(x.at(-1)) : 0,
    g: '',
  }))
  let i = L
  let j = P
  while (i > 0 || j > 0) {
    const [pi, pj, kind] = back[i][j]
    const g = letters.slice(pi, i)
    if (kind === 'one' || kind === 'sub') units[pj].g = g
    else if (kind === 'two') {
      // the letters go on the vowel of the pair; "le" and "m" go on the consonant
      const second = g === 'le' || g === 'm' || isVowel(units[pj + 1].p)
      units[second ? pj + 1 : pj].g = g
    }
    i = pi
    j = pj
  }
  return units
}

/**
 * The same alignment, but in letter order and keeping the letters that stand
 * for no sound, for schemes that revise the traditional spelling.
 * @returns {{g: string, ph: string[], s: number, i: number, rough?: boolean}[]}
 *   g: letters, ph: their sounds (none for silent letters), s: stress of the
 *   vowel, i: position of the letters in the word, rough: a forced match
 */
export function alignSegments(word, phones) {
  const { letters, back, L, P } = trace(word, phones, true)
  const bare = phones.map((x) => x.replace(/\d/, ''))
  const stress = (j) => (/\d/.test(phones[j]) ? Number(phones[j].at(-1)) : 0)
  const segs = []
  let i = L
  let j = P
  while (i > 0 || j > 0) {
    const [pi, pj, kind] = back[i][j]
    const seg = { g: letters.slice(pi, i), ph: bare.slice(pj, j), s: 0, i: pi }
    for (let k = pj; k < j; k++) seg.s = Math.max(seg.s, stress(k))
    if (kind === 'sub' || kind === 'nosound') seg.rough = true
    segs.unshift(seg)
    i = pi
    j = pj
  }
  return segs
}
