// Builds public/dict-ess.txt, the word list for "ESS" mode: every common word
// whose spelling Traditional Spelling Revised changes.
//
//   npm run build:ess
//
// Uses the same sources as scripts/build-dict.mjs. The rules themselves are in
// src/lib/tsr.js and scripts/ess-words.mjs. Words the rules leave alone are
// not stored: the page keeps any word it does not find.

import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { british, britishSpelt, common, names, prons, root } from './sources.mjs'
import { essWord, stats } from './ess-words.mjs'

const words = [...common].filter((w) => prons.has(w) || british.has(w) || britishSpelt.has(w)).sort()
const lines = []
for (const word of words) {
  const out = essWord(word)
  if (out === word) continue
  // words that are also names ("bill", "mark") are marked: the page leaves
  // them alone when they have a capital inside a sentence
  lines.push(names.has(word) ? `${word}\t${out}\t*` : `${word}\t${out}`)
}

const header = [
  '# Traditional Spelling Revised (TSR) dictionary for english-language-fixer.',
  '# Only the words TSR respells are listed. The spellings are worked out by',
  '# this project from the rules of the published TSR guidance; they are not',
  "# the English Spelling Society's own word lists.",
  '# Pronunciations from the CMU Pronouncing Dictionary,',
  '# Copyright (C) 1993-2015 Carnegie Mellon University. All rights reserved.',
  '# British pronunciations from Britfone, Copyright (c) 2017 Jose Llarena.',
  '# Word selection from SCOWL, Copyright 2000-2018 by Kevin Atkinson.',
  '# Licence texts: dict-licences.txt',
]
const text = header.concat(lines).join('\n') + '\n'
fs.writeFileSync(path.join(root, 'public', 'dict-ess.txt'), text)
if (process.env.DUMP) fs.writeFileSync(`${process.env.DUMP}-ess.tsv`, words.map((w) => `${w}\t${essWord(w)}`).join('\n'))

const kb = (n) => (n / 1024).toFixed(0) + ' kB'
console.log(`ess: ${words.length} words considered, ${lines.length} respelt (${((100 * lines.length) / words.length).toFixed(1)}%)`)
console.log(`     ${stats.bothAccents} with a British pronunciation, ${stats.unhandled} left alone for want of a rule`)
console.log(`dict-ess.txt: ${kb(Buffer.byteLength(text))}, ${kb(zlib.gzipSync(text).length)} gzipped, ${kb(zlib.brotliCompressSync(text).length)} brotli`)
