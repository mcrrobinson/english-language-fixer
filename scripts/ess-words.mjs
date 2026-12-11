// Respells whole words in Traditional Spelling Revised for the ESS dictionary:
// picks the pronunciations, applies the word-level rules (sign words,
// compounds, American spellings, homonym apostrophes) and calls the letter
// rules in src/lib/tsr.js.

import { alignSegments } from './align.mjs'
import { british, britishSpelt, common, names, prons } from './sources.mjs'
import { GUIDE_WORDS, SIGN_WORDS, reconcile, rhoticise, tsrSpell } from '../src/lib/tsr.js'

const isWord = (w) => common.has(w) && prons.has(w)

// sign words that begin or end compounds: "anyone", "somewhere", "without"
const SIGN_FIRST = /^(any|every|some|there|where|what|who|with|one|two|four|seven|eye|super|woman|your|them|to)(.+)$/
const SIGN_LAST = /^(.+)(one|where|what|with|some|ever|self|selves)$/
const SHORT_WORDS = new Set(['as', 'in', 'by', 'to', 'of', 'on', 'at', 'so', 'no', 'up'])
const TO_WORDS = new Set(['today', 'tonight', 'tomorrow', 'toward', 'towards'])
// words kept whole that also keep their spelling inside compounds
const KEPT = new Set([...SIGN_WORDS, 'ever', 'self', 'selves', 'into', 'onto', 'unto', 'wherever'])

// Annex B: American spellings are preferred where the two differ
const AMERICAN = [
  [/our(s|ed|ing|ite|ites|ful|less|able|hood|hoods|ly)?$/, 'or$1'],
  [/is(e|es|ed|ing|er|ers|ation|ations)$/, 'iz$1'],
  [/ys(e|es|ed|ing)$/, 'yz$1'],
  [/re$/, 'er'],
  [/res$/, 'ers'],
  [/red$/, 'ered'],
  [/ogue(s?)$/, 'og$1'],
  [/ll(ed|ing|er|ers)$/, 'l$1'],
]
const same = (a, b) => a.map((x) => x.replace(/\d/, '')).join(' ') === b.map((x) => x.replace(/\d/, '')).join(' ')
function american(word) {
  if (!britishSpelt.has(word)) return null
  for (const [pattern, to] of AMERICAN) {
    if (!pattern.test(word)) continue
    const other = word.replace(pattern, to)
    if (!prons.has(other) || !common.has(other)) continue
    if (!prons.has(word) || same(prons.get(word)[0], prons.get(other)[0])) return other
  }
  return null
}

// The American pronunciation closest to the British one: "live" as a verb
// when the British reading is the verb.
const LIKE = { OH: 'AA', IA: 'IH', EA: 'EH', UA: 'UH' }
const plain = (phones) => phones.map((x) => x.replace(/\d/, '')).map((x) => LIKE[x] ?? x).filter((x) => x !== 'R')
function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    let diag = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const up = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1))
      diag = up
    }
  }
  return row[b.length]
}
function americanReading(word) {
  const list = prons.get(word)
  if (list.length === 1 || !british.has(word)) return list[0]
  const target = plain(british.get(word))
  let best = list[0]
  let bestScore = Infinity
  for (const reading of list) {
    const score = distance(plain(reading), target)
    if (score < bestScore) {
      best = reading
      bestScore = score
    }
  }
  return best
}

const memo = new Map()
export const stats = { unhandled: 0, bothAccents: 0 }

// The letters of a word that some pronunciation gives a sound to: a consonant
// is only redundant if no listed pronunciation sounds it ("clothes").
function soundedLetters(word, ukSegs) {
  const set = new Set()
  const all = (prons.get(word) ?? []).map((reading) => alignSegments(word, reading))
  if (ukSegs) all.push(ukSegs)
  for (const segs of all) {
    for (const seg of segs) {
      if (seg.ph.length) for (let n = 0; n < seg.g.length; n++) set.add(seg.i + n)
    }
  }
  return set
}

/** The letter rules alone, for a word with a known pronunciation. */
function byRules(word) {
  if (!prons.has(word) && !british.has(word)) return null
  const usSegs = prons.has(word) ? alignSegments(word, americanReading(word)) : null
  let ukSegs = british.has(word) ? rhoticise(alignSegments(word, british.get(word))) : null
  if (ukSegs && usSegs) ukSegs = reconcile(ukSegs, usSegs)
  const sounded = soundedLetters(word, ukSegs)
  const us = usSegs && tsrSpell(word, usSegs, { isWord, base: 'us', hasUk: !!ukSegs, sounded })
  if (!ukSegs) {
    if (!us) stats.unhandled++
    return us?.out ?? word
  }
  const uk = tsrSpell(word, ukSegs, { isWord, base: 'uk', sounded })
  stats.bothAccents++
  if (!uk) {
    stats.unhandled++
    return us && !us.unsure ? us.out : word
  }
  // Annex B: no change if either accent already reads the word by the rules
  // (a difference of stress alone, shown by doubling, does not count)
  if (uk.out === word) return word
  const undoubled = (text) => text.replace(/(.)\1/g, '$1')
  if (us && us.out === word && !us.unsure && undoubled(uk.out) !== undoubled(word)) return word
  return uk.out
}

/**
 * The TSR spelling of a lower-case word, or the word itself when it needs no
 * change or cannot be worked out.
 */
export function essWord(word) {
  if (memo.has(word)) return memo.get(word)
  memo.set(word, word) // guards against loops
  const result = respell(word)
  memo.set(word, result)
  return result
}

function respell(word) {
  if (KEPT.has(word)) return word
  if (GUIDE_WORDS.has(word)) return GUIDE_WORDS.get(word)
  if (word.endsWith('s') && GUIDE_WORDS.has(word.slice(0, -1))) return GUIDE_WORDS.get(word.slice(0, -1)) + 's'
  if (TO_WORDS.has(word)) return 'to' + essWord(word.slice(2))
  // sign words with a plain ending: "yours", "eyes", "fourth"
  const ending = /^(.+?)(s|th|ths)$/.exec(word)
  if (ending && SIGN_WORDS.has(ending[1]) && ending[1].length >= 3) {
    if (ending[2] === 's' || /^(four|seven|eleven|fourteen|seventeen)$/.test(ending[1])) return word
  }
  // compounds of sign words
  let m = SIGN_FIRST.exec(word)
  if (m && (isWord(m[2]) || KEPT.has(m[2])) && (m[2].length >= 3 || SHORT_WORDS.has(m[2])) && m[1] !== 'to') {
    return m[1] + essWord(m[2])
  }
  m = SIGN_LAST.exec(word)
  if (m && (isWord(m[1]) || KEPT.has(m[1])) && (m[1].length >= 3 || SHORT_WORDS.has(m[1]) || KEPT.has(m[1]))) {
    return essWord(m[1]) + m[2]
  }
  const other = american(word)
  if (other) return essWord(other)
  let out = byRules(word)
  if (out === null) return word
  // F: an apostrophe marks a dropped letter where the result is another word
  if (out !== word && out.length < word.length && isWord(out)) {
    let at = 0
    while (at < out.length && out[at] === word[at]) at++
    let i = at
    let j = at
    while (i < word.length && j < out.length) {
      if (word[i] === out[j]) j++
      i++
    }
    // (letters lost from the very end, as in "tho", need no mark)
    // nor does a doubled letter made single
    const doubled = word[at] === word[at - 1] || word[at] === word[at + 1]
    if (j === out.length && at < out.length && !doubled) out = out.slice(0, at) + "'" + out.slice(at)
  }
  return out
}
