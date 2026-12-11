// Builds public/dict-uk.txt and public/dict-us.txt, the word lists the web
// page loads: one for British pronunciation and one for American.
//
//   npm run build:dict
//
// Sources (downloaded once into data/cache/, which is not committed):
//   - CMU Pronouncing Dictionary, for American pronunciations
//   - Britfone, for British pronunciations of the commonest words; other
//     words are converted from the American ones (src/lib/british.js)
//   - SCOWL word lists, to choose which words are common enough to ship
//
// Every chosen word is aligned with its pronunciation and respelt with the
// scheme in src/lib/scheme.js. Words the page could work out for itself from
// a shorter word ("walked" from "walk") are left out to keep the file small.

import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { align } from './align.mjs'
import { british, prons, root, wanted, wantedUk } from './sources.mjs'
import { KEPT_WORDS, OVERRIDES, hasSilentR, inflect, spell, stemCandidates } from '../src/lib/scheme.js'
import { respellInflected, respellWord } from '../src/lib/convert.js'
import { toBritish } from '../src/lib/british.js'

const SUFFIX_PHONES = {
  s: [['Z'], ['S'], ['IH0', 'Z'], ['AH0', 'Z']],
  ed: [['D'], ['T'], ['IH0', 'D'], ['AH0', 'D']],
  ing: [['IH0', 'NG']],
}

const noStress = (x) => x.replace(/\d/g, '')
/**
 * Respell the whole word list for one accent.
 * @param {'uk'|'us'} accent
 * @param {Set<string>} words
 */
function buildFor(accent, words) {
  const memo = new Map()
  const overrides = OVERRIDES[accent]

  /** The pronunciation of a word as aligned units. */
  function unitsOf(word, variant) {
    if (accent === 'uk' && variant === 0 && british.has(word)) {
      return align(word, british.get(word))
    }
    const units = align(word, prons.get(word)[variant])
    return accent === 'uk' ? toBritish(units, word) : units
  }

  /** Respell a dictionary word, using a given pronunciation of it. */
  function respell(word, variant = 0) {
    if (KEPT_WORDS.has(word)) return word
    if (overrides.has(word)) return overrides.get(word)
    const key = word + '/' + variant
    if (memo.has(key)) return memo.get(key)
    memo.set(key, word) // guards against loops
    let result = null
    // An inflection of a word with a matching pronunciation keeps its ending.
    // Inflections are recognised from the American dictionary, which lists
    // them most fully. The stem's main pronunciation is preferred, whichever
    // reading of the inflected word it matches.
    const all = prons.get(word)
    const readings = !all ? [] : variant === 0 ? all : [all[variant]]
    search: for (const { suffix, stem } of stemCandidates(word)) {
      const stemProns = prons.get(stem)
      if (!stemProns) continue
      for (const exact of [true, false]) {
        for (let v = 0; v < stemProns.length; v++) {
          for (const reading of readings) {
            for (const tail of SUFFIX_PHONES[suffix]) {
              if (reading.slice(-tail.length).join(' ') !== tail.join(' ')) continue
              const want = reading.slice(0, reading.length - tail.length).join(' ')
              const have = stemProns[v].join(' ')
              if (exact ? want !== have : noStress(want) !== noStress(have)) continue
              result = KEPT_WORDS.has(stem) ? word : inflect(respell(stem, v), suffix, hasSilentR(stem, accent))
              break search
            }
          }
        }
      }
    }
    result ??= spell(unitsOf(word, variant), accent)
    memo.set(key, result)
    return result
  }

  const full = new Map()
  for (const word of [...words].sort()) {
    if (KEPT_WORDS.has(word) || overrides.has(word)) continue
    full.set(word, respell(word))
  }

  // leave out what the page can derive from a shorter entry
  const dict = new Map(full)
  for (const [word, respelt] of full) {
    dict.delete(word)
    if (respellInflected(word, dict, accent) !== respelt) dict.set(word, respelt)
  }
  // check that the page will reproduce every word, restoring any it would not
  for (let again = true; again; ) {
    again = false
    for (const [word, respelt] of full) {
      if (respellWord(word, dict, accent) !== respelt) {
        dict.set(word, respelt)
        again = true
      }
    }
  }
  return { full, dict }
}

const kb = (n) => (n / 1024).toFixed(0) + ' kB'

for (const [accent, words] of [['uk', wantedUk], ['us', wanted]]) {
  const { full, dict } = buildFor(accent, words)
  const header = [
    `# Respelling dictionary for english-language-fixer (${accent.toUpperCase()} pronunciation).`,
    '# Pronunciations from the CMU Pronouncing Dictionary,',
    '# Copyright (C) 1993-2015 Carnegie Mellon University. All rights reserved.',
    ...(accent === 'uk' ? ['# British pronunciations from Britfone, Copyright (c) 2017 Jose Llarena.'] : []),
    '# Word selection from SCOWL, Copyright 2000-2018 by Kevin Atkinson.',
    '# Licence texts: dict-licences.txt',
  ]
  const lines = [...dict].sort(([a], [b]) => (a < b ? -1 : 1)).map(([w, r]) => (w === r ? w : `${w}\t${r}`))
  const text = header.concat(lines).join('\n') + '\n'
  const out = path.join(root, 'public', `dict-${accent}.txt`)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, text)
  if (process.env.DUMP) {
    fs.writeFileSync(`${process.env.DUMP}-${accent}.tsv`, [...full].map(([w, r]) => `${w}\t${r}`).join('\n'))
  }
  const fromBritfone = accent === 'uk' ? `, ${[...full.keys()].filter((w) => british.has(w)).length} from Britfone` : ''
  console.log(`${accent}: ${full.size} words covered${fromBritfone}, ${dict.size} stored`)
  console.log(`dict-${accent}.txt: ${kb(Buffer.byteLength(text))}, ${kb(zlib.gzipSync(text).length)} gzipped, ${kb(zlib.brotliCompressSync(text).length)} brotli`)
}
