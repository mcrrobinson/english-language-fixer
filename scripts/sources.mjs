// Shared by the dictionary builders: downloads the pronunciation and word-list
// sources once into data/cache/ (not committed) and parses them.

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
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
export const prons = new Map()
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
export const british = new Map()
for (const [word, list] of britProns) {
  // weak forms come first ("for" as "fuh"): take the first stressed reading,
  // and the full "-day" reading for days of the week
  let pick = list.find((p) => p.some((x) => x[0] === 'ˈ')) ?? list[0]
  if (word.endsWith('day')) pick = list.find((p) => p.at(-1).endsWith('eɪ')) ?? pick
  british.set(word, fromIpa(pick))
}

export const wanted = new Set()
// ordinary words, names, and words in British spelling (whether or not the
// American dictionary knows them)
export const common = new Set()
export const names = new Set()
export const britishSpelt = new Set()
const finalDir = path.join(scowlDir, 'final')
for (const file of fs.readdirSync(finalDir)) {
  const m = /^(english|british|british_z|american|canadian|australian)-(words|proper-names|upper)\.(\d+)$/.exec(file)
  if (!m) continue
  const size = Number(m[3])
  if (size > (m[2] === 'words' ? WORD_SIZE : NAME_SIZE)) continue
  for (const line of fs.readFileSync(path.join(finalDir, file), 'latin1').split('\n')) {
    const word = line.trim().toLowerCase()
    if (!/^[a-z]+$/.test(word)) continue
    if (m[2] !== 'words') names.add(word)
    else if (line.trim() === word) common.add(word)
    if (m[1].startsWith('british') && m[2] === 'words') britishSpelt.add(word)
    if (prons.has(word)) wanted.add(word)
  }
}
// British words the American dictionary lacks: mostly place names
export const wantedUk = new Set(wanted)
for (const word of british.keys()) wantedUk.add(word)

