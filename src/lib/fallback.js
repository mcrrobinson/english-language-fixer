// Letter-to-sound rules for words that are not in the dictionary (names,
// invented words, rare words). They guess a pronunciation from the spelling
// using the commonest English patterns, so the scheme can respell it.
//
// Each rule is [pattern, phonemes]. Rules are tried in order at the current
// position and the first match wins. Patterns may look behind and ahead.
// A phoneme may carry a stress digit; vowels without one count as stressed.

const C = '[bcdfghjklmnpqrstvwxz]'
const V = '[aeiouy]'

const RULES = [
  // endings
  ['(?<=.)tion(?=s?$)', 'SH AH0 N'],
  ['(?<=.)ssion(?=s?$)', 'SH AH0 N'],
  [`(?<=${V})sion(?=s?$)`, 'ZH AH0 N'],
  ['(?<=.)sion(?=s?$)', 'SH AH0 N'],
  ['(?<=.)[ct]ial(?=s?$)', 'SH AH0 L'],
  ['(?<=.)[ct]ious$', 'SH AH0 S'],
  ['(?<=..)ture(?=s?$)', 'CH ER0'],
  [`(?<=${V})sure(?=s?$)`, 'ZH ER0'],
  ['(?<=..)ous$', 'AH0 S'],
  [`(?<=${V}${C}+)ing(?=s?$)`, 'IH0 NG'],
  [`(?<=${V}.*[sxz]|ch|sh)es$`, 'IH0 Z'],
  [`(?<=${V}.*[td])ed$`, 'IH0 D'],
  [`(?<=${V}.*[pkfs]|ch|sh)ed$`, 'T'],
  [`(?<=${V}.*${C})ed$`, 'D'],
  [`(?<=${V}.*${C})le(?=s?$)`, 'AH0 L'],
  [`(?<=${V}.*${C})er(?=s?$)`, 'ER0'],
  [`(?<=${V}.*${C})er(?=${C})`, 'ER0'],
  [`(?<=${V}.*${C})or(?=s?$)`, 'ER0'],
  [`(?<=${V}.*${C})al(?=s?$)`, 'AH0 L'],
  [`(?<=${V}.*${C})a$`, 'AH0'],
  [`(?<=${V}.*${C})(y|ey|ie)(?=s?$)`, 'IY0'],
  [`(?<=${V}.*${C})i$`, 'IY0'],
  [`(?<=${V}.*${C})o(?=s?$)`, 'OW'],
  [`(?<=${V}.*${C})u$`, 'UW'],
  [`(?<=${V}.*${C})ow$`, 'OW'],
  [`(?<=${V}.*[cg])e(?=s?$)`, ''],
  [`(?<=${V}.*)e$`, ''],
  [`(?<=${V}.*[pkft])s$`, 'S'],
  [`(?<=${V}.*[^s])s$`, 'Z'],

  // vowel groups
  ['eigh', 'EY'],
  ['igh', 'AY'],
  ['ough(?=t)', 'AO'],
  ['augh', 'AO'],
  ['ough', 'OW'],
  ['eau(?=t)', 'Y UW'],
  ['eau', 'OW'],
  ['oul(?=d)', 'UH'],
  ['air', 'EH R'],
  ['ear(?=' + C + ')', 'ER'],
  ['ear', 'IH R'],
  ['eer', 'IH R'],
  ['oar', 'AO R'],
  ['oor', 'AO R'],
  ['our', 'AW R'],
  ['are$', 'EH R'],
  ['ire$', 'AY ER0'],
  ['ore', 'AO R'],
  ['ure$', 'Y UH R'],
  [`arr(?=${V})`, 'AE R'],
  [`ar(?=${V})`, 'EH R'],
  ['(?<=w)ar', 'AO R'],
  ['ar', 'AA R'],
  [`err(?=${V})`, 'EH R'],
  [`er(?=${V})`, 'EH R'],
  [`[iy]rr?(?=${V})`, 'IH R'],
  [`orr?(?=${V})`, 'AO R'],
  [`urr(?=${V})`, 'ER'],
  [`ur(?=${V})`, 'Y UH R'],
  ['(?<=w)or', 'ER'],
  ['or', 'AO R'],
  ['(er|ir|ur|yr)r?', 'ER'],
  ['ee', 'IY'],
  ['ea', 'IY'],
  ['(?<=c)ei', 'IY'],
  ['ei', 'EY'],
  ['ey', 'EY'],
  [`(?<=^${C}*)ie$`, 'AY'],
  ['ie', 'IY'],
  ['ai', 'EY'],
  ['ay', 'EY'],
  ['au', 'AO'],
  ['aw', 'AO'],
  ['oa', 'OW'],
  ['oe', 'OW'],
  ['oi', 'OY'],
  ['oy', 'OY'],
  ['oo(?=k)', 'UH'],
  ['oo', 'UW'],
  ['ou', 'AW'],
  ['ow', 'AW'],
  ['(?<=[rlj]|ch)(ew|eu|ue)', 'UW'],
  ['(ew|eu|ue)', 'Y UW'],
  ['ui', 'UW'],
  ['ae', 'IY'],

  // single vowels in special surroundings
  ['a(?=ll|lk)', 'AO'],
  ['(?<=w|qu)a(?=[^r])', 'AA'],
  ['a(?=nge|tion|ture)', 'EY'],
  ['o(?=tion)', 'OW'],
  ['u(?=tion)', 'UW'],
  ['a(?=ste$)', 'EY'],
  ['i(?=nd$|ld$)', 'AY'],
  ['o(?=ld|lt|ll$)', 'OW'],
  // "magic e": vowel, one consonant, final e
  [`a(?=(${C}|th)e(s|d|ly|ment|ful|less)?$)`, 'EY'],
  [`e(?=(${C}|th)e(s|d)?$)`, 'IY'],
  [`[iy](?=(${C}|th)e(s|d|ly|ment|ful|less)?$)`, 'AY'],
  [`o(?=(${C}|th)e(s|d|ly|ment|ful|less)?$)`, 'OW'],
  [`(?<=[rlj]|ch)u(?=(${C}|th)e(s|d|ly|ment|ful|less)?$)`, 'UW'],
  [`u(?=(${C}|th)e(s|d|ly|ment|ful|less)?$)`, 'Y UW'],
  // the silent e itself, before an inflection
  [`(?<=${V}(${C}|th))e(?=(s|d|ly|ment|ful|less)$)`, ''],
  // a lone vowel at the end of a one-syllable word
  [`(?<=^${C}*)e$`, 'IY'],
  [`(?<=^${C}*)[iy]$`, 'AY'],
  [`(?<=^${C}*)o$`, 'OW'],
  [`(?<=^${C}*)u$`, 'UW'],
  // short vowels
  ['a', 'AE'],
  ['e', 'EH'],
  ['i', 'IH'],
  ['o', 'AA'],
  ['u', 'AH'],
  [`y(?=${V})`, 'Y'],
  ['y', 'IH'],

  // consonants
  ['tch', 'CH'],
  ['ch(?=[rl])', 'K'],
  ['sch', 'S K'],
  ['ch', 'CH'],
  ['sh', 'SH'],
  ['ph', 'F'],
  ['th', 'TH'],
  ['^who', 'HH UW'],
  ['wh', 'W'],
  ['ck', 'K'],
  ['dge?', 'JH'],
  ['ght', 'T'],
  ['^gh', 'G'],
  ['gh', ''],
  ['^kn', 'N'],
  ['^gn', 'N'],
  ['^wr', 'R'],
  ['^ps', 'S'],
  ['^x', 'Z'],
  ['mb$', 'M'],
  ['qu', 'K W'],
  ['q', 'K'],
  ['xx?', 'K S'],
  ['cc(?=[eiy])', 'K S'],
  ['cc', 'K'],
  ['c(?=[eiy])', 'S'],
  ['c', 'K'],
  ['gg', 'G'],
  ['g(?=[eiy])', 'JH'],
  ['n(?=ge(s|d)?$)', 'N'],
  ['ng$', 'NG'],
  [`ng(?=${C})`, 'NG'],
  ['ng', 'NG G'],
  ['n(?=[kxq])', 'NG'],
  ['n(?=c[^eiy])', 'NG'],
  [`(?<=${V})s(?=${V})`, 'Z'],
  ['ss', 'S'],
  ['j', 'JH'],
  [`(?<=${V})h$`, ''],
  ['h', 'HH'],
  ['bb?', 'B'],
  ['dd?', 'D'],
  ['ff?', 'F'],
  ['g', 'G'],
  ['kk?', 'K'],
  ['ll?', 'L'],
  ['mm?', 'M'],
  ['nn?', 'N'],
  ['pp?', 'P'],
  ['rr?', 'R'],
  ['s', 'S'],
  ['tt?', 'T'],
  ['vv?', 'V'],
  ['w', 'W'],
  ['zz?', 'Z'],
].map(([pattern, phones]) => [new RegExp(pattern, 'y'), phones ? phones.split(' ') : []])

/**
 * Guess the pronunciation of a word from its spelling.
 * @param {string} word lower-case letters a-z
 * @returns {{p: string, s: number, g: string}[]}
 */
export function guessPronunciation(word) {
  const units = []
  let i = 0
  while (i < word.length) {
    let matched = false
    for (const [re, phones] of RULES) {
      re.lastIndex = i
      const m = re.exec(word)
      if (!m || m[0].length === 0) continue
      phones.forEach((x, k) => {
        const digit = /\d$/.test(x)
        units.push({
          p: digit ? x.slice(0, -1) : x,
          s: digit ? Number(x.at(-1)) : 1,
          g: k === 0 || /^[AEIOU]/.test(x) ? m[0] : '',
        })
      })
      i += m[0].length
      matched = true
      break
    }
    if (!matched) i++
  }
  return units
}
