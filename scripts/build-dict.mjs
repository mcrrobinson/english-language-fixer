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

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import zlib from 'node:zlib'
import { align } from './align.mjs'
import { KEPT_WORDS, OVERRIDES, hasSilentR, inflect, spell, stemCandidates } from '../src/lib/scheme.js'
import { respellInflected, respellWord } from '../src/lib/convert.js'
import { toBritish } from '../src/lib/british.js'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const cache = path.join(root, 'data', 'cache')
const CMUDICT_COMMIT = '74790861f652b15e4ac49015a90074ad62a27690'
const CMUDICT_URL = `https://raw.githubusercontent.com/cmusphinx/cmudict/${CMUDICT_COMMIT}/cmudict.dict`
const BRITFONE_COMMIT = '1062be14adc96c358f2087ac5449d72130c7a6f4'
const BRITFONE_URL = `https://raw.githubusercontent.com/JoseLlarena/Britfone/${BRITFONE_COMMIT}/britfone.main.3.0.1.csv`
const SCOWL_VERSION = '2020.12.07'
const SCOWL_URL = `https://downloads.sourceforge.net/project/wordlist/SCOWL/${SCOWL_VERSION}/scowl-${SCOWL_VERSION}.tar.gz`
// SCOWL sizes: 10 is the commonest words, 95 the rarest
const WORD_SIZE = 60
const NAME_SIZE = 50

async function download(url, file) {
  if (fs.existsSync(file)) return
  console.log('downloading', url)
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url}: ${res.status}`)
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()))
}

fs.mkdirSync(cache, { recursive: true })
const cmuFile = path.join(cache, 'cmudict.dict')
const scowlTar = path.join(cache, 'scowl.tar.gz')
const scowlDir = path.join(cache, `scowl-${SCOWL_VERSION}`)
const britFile = path.join(cache, 'britfone.csv')
await download(CMUDICT_URL, cmuFile)
await download(BRITFONE_URL, britFile)
await download(SCOWL_URL, scowlTar)
if (!fs.existsSync(scowlDir)) execFileSync('tar', ['xzf', scowlTar, '-C', cache])

// word -> list of pronunciations, each a list of phonemes
const prons = new Map()
for (const line of fs.readFileSync(cmuFile, 'utf8').split('\n')) {
  const [head, ...phones] = line.split(' #')[0].trim().split(/\s+/)
  if (!head || phones.length === 0) continue
  const word = head.replace(/\(\d+\)$/, '')
  if (!/^[a-z]+$/.test(word)) continue
  if (!prons.has(word)) prons.set(word, [])
  prons.get(word).push(phones)
}

// the dictionary lists a reduced "-dee" form first for the days of the week
for (const [word, list] of prons) {
  if (!word.endsWith('day')) continue
  const full = list.findIndex((p) => p.at(-1).startsWith('EY'))
  if (full > 0) list.unshift(...list.splice(full, 1))
}

// Britfone: word -> phonemes, in the same notation as the CMU dictionary
const IPA = {
  ə: 'AH', ɐ: 'AH', ɛ: 'EH', æ: 'AE', ɪ: 'IH', i: 'IY', 'iː': 'IY', ɒ: 'OH', 'ɔː': 'AO',
  'ɑː': 'AA', 'ɜː': 'ER', ʊ: 'UH', 'uː': 'UW', 'eɪ': 'EY', 'aɪ': 'AY', 'ɔɪ': 'OY',
  'əʊ': 'OW', 'aʊ': 'AW', 'ɪə': 'IA', 'ɛə': 'EA', 'ʊə': 'UA',
  ɹ: 'R', ŋ: 'NG', ʃ: 'SH', ʒ: 'ZH', θ: 'TH', ð: 'DH', 'tʃ': 'CH', 'dʒ': 'JH', j: 'Y',
  g: 'G', h: 'HH', b: 'B', d: 'D', f: 'F', k: 'K', l: 'L', m: 'M', n: 'N', p: 'P', s: 'S',
  t: 'T', v: 'V', w: 'W', z: 'Z',
}
function fromIpa(symbols) {
  const phones = []
  for (const symbol of symbols) {
    const mark = symbol[0] === 'ˈ' ? 1 : symbol[0] === 'ˌ' ? 2 : 0
    const ipa = mark ? symbol.slice(1) : symbol
    const p = IPA[ipa]
    if (!p) throw new Error(`unknown Britfone symbol ${symbol}`)
    if (!/^[AEIOU]/.test(p)) phones.push(p)
    // unstressed "near" and "cure" vowels are two short vowels: "serious"
    else if (p === 'IA' && !mark) phones.push('IY0', 'AH0')
    else if (p === 'UA' && !mark) phones.push('UW0', 'AH0')
    else if (ipa === 'ɐ') phones.push('AH' + (mark || 2))
    else if (ipa === 'iː') phones.push('IY' + (mark || 2))
    else phones.push(p + mark)
  }
  return phones
}
const britProns = new Map()
for (const line of fs.readFileSync(britFile, 'utf8').split('\n')) {
  const comma = line.indexOf(',')
  if (comma === -1) continue
  const word = line.slice(0, comma).replace(/\(\d+\)$/, '').toLowerCase()
  if (!/^[a-z]+$/.test(word)) continue
  const symbols = line.slice(comma + 1).trim().split(/\s+/)
  if (!britProns.has(word)) britProns.set(word, [])
  britProns.get(word).push(symbols)
}
const british = new Map()
for (const [word, list] of britProns) {
  // weak forms come first ("for" as "fuh"): take the first stressed reading,
  // and the full "-day" reading for days of the week
  let pick = list.find((p) => p.some((x) => x[0] === 'ˈ')) ?? list[0]
  if (word.endsWith('day')) pick = list.find((p) => p.at(-1).endsWith('eɪ')) ?? pick
  british.set(word, fromIpa(pick))
}

const wanted = new Set()
const finalDir = path.join(scowlDir, 'final')
for (const file of fs.readdirSync(finalDir)) {
  const m = /^(english|british|british_z|american|canadian|australian)-(words|proper-names|upper)\.(\d+)$/.exec(file)
  if (!m) continue
  const size = Number(m[3])
  if (size > (m[2] === 'words' ? WORD_SIZE : NAME_SIZE)) continue
  for (const line of fs.readFileSync(path.join(finalDir, file), 'latin1').split('\n')) {
    const word = line.trim().toLowerCase()
    if (/^[a-z]+$/.test(word) && prons.has(word)) wanted.add(word)
  }
}
// British words the American dictionary lacks: mostly place names
const wantedUk = new Set(wanted)
for (const word of british.keys()) wantedUk.add(word)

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
