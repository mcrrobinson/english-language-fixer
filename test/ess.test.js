import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { convertEss, parseEssDictionary } from '../src/lib/ess.js'
import { PASSAGES, RULE_EXAMPLES, wordsOf } from './fixtures/tsr-guidance.js'

const dict = parseEssDictionary(
  fs.readFileSync(new URL('../public/dict-ess.txt', import.meta.url), 'utf8'),
)
const uk = (text) => convertEss(text, dict, 'uk')
const us = (text) => convertEss(text, dict, 'us')
const both = (text, want) => {
  expect(uk(text)).toBe(want)
  expect(us(text)).toBe(want)
}

describe('ESS mode (Traditional Spelling Revised)', () => {
  it('leaves the headline sentence alone: every word already follows the rules', () => {
    both('Should English spelling be changed', 'Should English spelling be changed')
  })

  it('changes only the words that break the rules', () => {
    both(
      'It is not enough to have a good mind; the main thing is to use it well.',
      'It is not enuff to have a guud mind; the main thing is to uess it well.',
    )
    both('My friends believe people give too much.', 'My frends beleev peeple giv too much.')
  })

  it('drops redundant letters and marks the gap where another word is spelt the same', () => {
    both('wrong answer', 'rong anser')
    both('I know the knight will write in an hour.', "I 'no the 'night will 'rite in an 'our.")
  })

  it('doubles a consonant after a short stressed vowel and undoubles after an unstressed one', () => {
    both('very proper memory', 'very propper memmory')
    both('accommodate the committee', 'acommodate the comittee')
  })

  it('keeps the sign words', () => {
    both('one of the women was there', 'one of the women was there')
  })

  it('is the same for both accents except tomato, vase and buoy', () => {
    expect(uk('a tomato in a vase by the buoy')).toBe('a tomaato in a vaaz by the b’oy'.replace('’', "'"))
    expect(us('a tomato in a vase by the buoy')).toBe('a tomato in a vaiss by the booy')
    both('My father parked the car near the bath.', 'My faather parked the car near the bath.')
  })

  it('takes British spellings to the same form as American ones', () => {
    both('colour color centre center', 'cullor cullor center center')
  })
})

describe('ESS mode: text handling', () => {
  it('keeps capitals and punctuation', () => {
    both('Enough! "Friends," she said.', 'Enuff! "Frends," she sed.')
    both('ENOUGH', 'ENUFF')
    both('Hour by hour', "'Our by 'our")
  })

  it('leaves a capitalised name alone inside a sentence, but not at its start', () => {
    const entry = [...dict].find(([, e]) => e.name)
    expect(entry).toBeDefined()
    const [word, { to }] = entry
    const name = word[0].toUpperCase() + word.slice(1)
    const respelt = to.replace(/[a-z]/, (c) => c.toUpperCase())
    expect(uk(`I saw ${name} today.`)).toBe(`I saw ${name} today.`)
    expect(uk(`${name} is here. ${name} again.`)).toBe(`${respelt} is here. ${respelt} agen.`)
  })

  it('leaves unknown words, numbers and odd capitals alone', () => {
    both('Zxqvy 42 A4 iPhone McDonald café', 'Zxqvy 42 A4 iPhone McDonald café')
  })

  it('respells the word before a possessive or contraction ending, and leaves other contractions', () => {
    both("my friend's home, they've said, don't", "my frend's home, they've sed, don't")
    both('my friend’s home', 'my frend’s home')
  })
})

describe('ESS mode against the published guidance', () => {
  // The figures in the README. The thresholds sit just under what is measured,
  // so that a change to the rules that makes agreement worse fails here.
  it('agrees with the sample transcriptions of Annex C', () => {
    let same = 0
    let total = 0
    for (const passage of PASSAGES) {
      const got = wordsOf(uk(passage.ts))
      const want = wordsOf(passage.tsr)
      expect(got.length, passage.source).toBe(want.length)
      want.forEach((word, i) => {
        total++
        if (word === got[i]) same++
      })
    }
    expect(total).toBe(351)
    expect(same / total).toBeGreaterThanOrEqual(0.98)
  })

  it('agrees with the examples given in the rules', () => {
    const wrong = RULE_EXAMPLES.filter(([ts, tsr]) => uk(ts) !== tsr).map(([ts]) => ts)
    expect(wrong.length / RULE_EXAMPLES.length).toBeLessThanOrEqual(0.03)
  })
})
