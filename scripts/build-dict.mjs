// Builds public/dict.txt, the word list the web page loads.
//
//   npm run build:dict
//
// Sources (downloaded once into data/cache/, which is not committed):
//   - CMU Pronouncing Dictionary, for pronunciations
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
import { KEPT_WORDS, OVERRIDES, inflect, spell, stemCandidates } from '../src/lib/scheme.js'
import { respellInflected, respellWord } from '../src/lib/convert.js'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const cache = path.join(root, 'data', 'cache')
const CMUDICT_COMMIT = '74790861f652b15e4ac49015a90074ad62a27690'
const CMUDICT_URL = `https://raw.githubusercontent.com/cmusphinx/cmudict/${CMUDICT_COMMIT}/cmudict.dict`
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
await download(CMUDICT_URL, cmuFile)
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

const SUFFIX_PHONES = {
  s: [['Z'], ['S'], ['IH0', 'Z'], ['AH0', 'Z']],
  ed: [['D'], ['T'], ['IH0', 'D'], ['AH0', 'D']],
  ing: [['IH0', 'NG']],
}

const noStress = (x) => x.replace(/\d/g, '')
const memo = new Map()

/** Respell a dictionary word, using a given pronunciation of it. */
function respell(word, variant = 0) {
  if (KEPT_WORDS.has(word)) return word
  if (OVERRIDES.has(word)) return OVERRIDES.get(word)
  const key = word + '/' + variant
  if (memo.has(key)) return memo.get(key)
  memo.set(key, word) // guards against loops
  const phones = prons.get(word)[variant]
  let result = null
  // An inflection of a word with a matching pronunciation keeps its ending.
  // The stem's main pronunciation is preferred, whichever reading of the
  // inflected word it matches.
  const readings = variant === 0 ? prons.get(word) : [phones]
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
            result = KEPT_WORDS.has(stem) ? word : inflect(respell(stem, v), suffix)
            break search
          }
        }
      }
    }
  }
  result ??= spell(align(word, phones))
  memo.set(key, result)
  return result
}

const full = new Map()
for (const word of [...wanted].sort()) {
  if (KEPT_WORDS.has(word) || OVERRIDES.has(word)) continue
  full.set(word, respell(word))
}

// leave out what the page can derive from a shorter entry
const dict = new Map(full)
let derived = 0
for (const [word, respelt] of full) {
  dict.delete(word)
  if (respellInflected(word, dict) === respelt) derived++
  else dict.set(word, respelt)
}

// check that the page will reproduce every word, restoring any it would not
for (let again = true; again; ) {
  again = false
  for (const [word, respelt] of full) {
    if (respellWord(word, dict) !== respelt) {
      dict.set(word, respelt)
      derived--
      again = true
    }
  }
}

const header = [
  '# Respelling dictionary for english-language-fixer.',
  '# Pronunciations from the CMU Pronouncing Dictionary,',
  '# Copyright (C) 1993-2015 Carnegie Mellon University. All rights reserved.',
  '# Word selection from SCOWL, Copyright 2000-2018 by Kevin Atkinson.',
  '# Licence texts: dict-licences.txt',
]
const lines = [...dict].sort(([a], [b]) => (a < b ? -1 : 1)).map(([w, r]) => (w === r ? w : `${w}\t${r}`))
const text = header.concat(lines).join('\n') + '\n'
const out = path.join(root, 'public', 'dict.txt')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, text)

if (process.env.DUMP) {
  fs.writeFileSync(process.env.DUMP, [...full].map(([w, r]) => `${w}\t${r}`).join('\n'))
}
const kb = (n) => (n / 1024).toFixed(0) + ' kB'
console.log(`${full.size} words covered, ${dict.size} stored, ${derived} derived on the page`)
console.log(`dict.txt: ${kb(text.length)}, ${kb(zlib.gzipSync(text).length)} gzipped, ${kb(zlib.brotliCompressSync(text).length)} brotli`)
