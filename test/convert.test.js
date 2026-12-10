import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { convert, parseDictionary, respellUnknown } from '../src/lib/convert.js'
import { inflect, restoreR, spell } from '../src/lib/scheme.js'
import { guessPronunciation } from '../src/lib/fallback.js'
import { toBritish } from '../src/lib/british.js'

const load = (accent) =>
  parseDictionary(
    fs.readFileSync(new URL(`../public/dict-${accent}.txt`, import.meta.url), 'utf8'),
  )
const dicts = { uk: load('uk'), us: load('us') }
const uk = (text) => convert(text, dicts.uk, 'uk')
const us = (text) => convert(text, dicts.us, 'us')
const both = (text, want) => {
  expect(uk(text)).toBe(want)
  expect(us(text)).toBe(want)
}

describe('the example sentence', () => {
  it('matches the Spelling Society style heading exactly, in both accents', () => {
    both('Should English Spelling be Changed', 'Shuud Inglish Speling be Chanjed')
  })
  it('uses British pronunciation by default', () => {
    expect(convert('a fast car', dicts.uk)).toBe('a faast kaa')
  })
})

describe('capitals', () => {
  it('keeps lower case', () => {
    both('should english spelling be changed', 'shuud inglish speling be chanjed')
  })
  it('keeps title case', () => {
    expect(uk('Knight Rider')).toBe('Niet Rieda')
    expect(us('Knight Rider')).toBe('Niet Rieder')
  })
  it('keeps all capitals', () => {
    both('SHOULD ENGLISH SPELLING BE CHANGED', 'SHUUD INGLISH SPELING BE CHANJED')
  })
  it('keeps sentence case', () => {
    expect(uk('Enough people know. Nobody laughed.')).toBe('Enuf peepl noe. Noebody laafed.')
    expect(us('Enough people know. Nobody laughed.')).toBe('Enuf peepl noe. Noebody lafed.')
  })
  it('leaves the pronoun I and single letters alone', () => {
    both('I think i know plan B', 'I think i noe plan B')
  })
  it('leaves initialisms and mixed-case names alone', () => {
    const text = 'NASA and the BBC met McDonald about an iPhone'
    both(text, text)
  })
})

describe('punctuation, spacing and numbers', () => {
  it('keeps punctuation', () => {
    both('"Well," she said, "that is enough!"', '"Wel," she sed, "that is enuf!"')
  })
  it('keeps whitespace and line breaks', () => {
    both('one\n\n  two\tthree  ', 'wun\n\n  too\tthree  ')
  })
  it('leaves numbers and codes untouched', () => {
    both(
      'In 1999, 44 sounds had 185 spellings; see page A4 (3rd edition).',
      'In 1999, 44 sounds had 185 spelings; see paej A4 (3rd edishon).',
    )
  })
  it('leaves words with accents alone', () => {
    both('a naïve café', 'a naïve café')
  })
  it('handles the empty string', () => {
    both('', '')
  })
})

describe('contractions, possessives and hyphens', () => {
  it('respells the word and keeps the ending', () => {
    const text = "It's the knight's sword, isn't it? They've gone; we'll know."
    expect(uk(text)).toBe("It's the niet's saud, isn't it? Thae've gon; we'll noe.")
    expect(us(text)).toBe("It's the niet's sord, isn't it? Thae've gon; we'll noe.")
  })
  it('knows the irregular ones', () => {
    expect(uk("I don't, can't and won't")).toBe("I doen't, kaan't and woen't")
    expect(us("I don't, can't and won't")).toBe("I doen't, kan't and woen't")
  })
  it('accepts curly apostrophes', () => {
    both('doesn’t', 'duzn’t')
  })
  it('respells each part of a hyphenated word', () => {
    expect(uk('a well-known mother-in-law')).toBe('a wel-noen mutha-in-law')
    expect(us('a well-known mother-in-law')).toBe('a wel-noen muther-in-law')
  })
  it("keeps o'clock in one piece", () => {
    both("ten o'clock", "ten o'klok")
  })
})

describe('tricky words', () => {
  // [UK, US]; a single string means both accents agree
  const cases = {
    though: 'thoe',
    through: 'throo',
    enough: 'enuf',
    knight: 'niet',
    colonel: 'kurnel',
    women: 'wimen',
    island: 'ieland',
    people: 'peepl',
    one: 'wun',
    two: 'too',
    thought: 'thaut',
    laugh: ['laaf', 'laf'],
    friend: 'frend',
    said: 'sed',
    busy: 'bizy',
    yacht: ['yot', 'yaat'],
    queue: 'kue',
    rhythm: 'rithm',
    psychology: 'siekolojy',
    Wednesday: 'Wenzdae',
    language: 'langwij',
    question: 'kweschon',
    beautiful: 'buetiful',
    school: 'skool',
    could: 'kuud',
    father: ['faatha', 'faather'],
    find: 'find',
    old: 'old',
    strange: 'stranj',
  }
  for (const [word, want] of Object.entries(cases)) {
    const [wantUk, wantUs] = Array.isArray(want) ? want : [want, want]
    it(`${word} -> ${wantUk} (UK), ${wantUs} (US)`, () => {
      expect(uk(word)).toBe(wantUk)
      expect(us(word)).toBe(wantUs)
    })
  }
})

describe('words that differ between the accents', () => {
  const cases = {
    bath: ['baath', 'bath'],
    half: ['haaf', 'haf'],
    car: ['kaa', 'kar'],
    water: ['wauta', 'wauter'],
    tomato: ['tomaatoe', 'tomaetoe'],
    schedule: ['shejool', 'skejuul'],
    figure: ['figa', 'figyer'],
    new: ['nue', 'noo'],
    either: ['ietha', 'eether'],
    laboratory: ['laboratory', 'labratory'],
    bird: ['burd', 'burd'],
    near: ['neer', 'neer'],
    care: ['kair', 'kair'],
    north: ['nauth', 'north'],
    start: ['staat', 'start'],
    more: ['maw', 'mor'],
    dance: ['daans', 'dans'],
    tune: ['tuen', 'toon'],
    mobile: ['moebiel', 'moebil'],
    what: ['wot', 'wut'],
    // both dictionaries give "GARR-ahzh" first; only the stress differs
    garage: ['garaazh', 'garaazh'],
  }
  for (const [word, [wantUk, wantUs]] of Object.entries(cases)) {
    it(`${word} -> ${wantUk} (UK), ${wantUs} (US)`, () => {
      expect(uk(word)).toBe(wantUk)
      expect(us(word)).toBe(wantUs)
    })
  }
})

describe('words the scheme keeps', () => {
  it('leaves the short common words as they are', () => {
    const text =
      'the a an I be he me she we you your to do of or for is as has his was are by my no so go'
    both(text, text)
  })
})

describe('inflections', () => {
  it('keeps -s, -es, -ed and -ing however they are said', () => {
    both(
      'dogs cats boxes changes changed changing walked wanted tried cities',
      'dogs kats bokses chanjes chanjed chanjing wauked wonted tried sities',
    )
  })
  it('joins endings to a respelt stem', () => {
    expect(inflect('chanj', 'ed')).toBe('chanjed')
    expect(inflect('chanj', 's')).toBe('chanjes')
    expect(inflect('trie', 'ed')).toBe('tried')
    expect(inflect('sity', 's')).toBe('sities')
    expect(inflect('boy', 's')).toBe('boys')
  })
  it('brings a British r back before -ing', () => {
    expect(uk('water waters watered watering')).toBe('wauta wautas wautad wautering')
    expect(us('water waters watered watering')).toBe('wauter wauters wautered wautering')
    expect(uk('starring caring storing')).toBe('staaring kairing stauring')
    expect(restoreR('wauta')).toBe('wauter')
    expect(restoreR('staa')).toBe('staar')
    expect(restoreR('staw')).toBe('staur')
    expect(restoreR('kair')).toBe('kair')
  })
  it('derives forms missing from the dictionary', () => {
    expect(uk('mattering')).toBe('matering')
    expect(us('mattering')).toBe('matering')
  })
})

describe('unknown words', () => {
  it('are respelt by rule', () => {
    const text = 'Zorbing blorps frindled the snozzcumbers'
    expect(uk(text)).toBe('Zaubing blaups frindled the snozkumbas')
    expect(us(text)).toBe('Zorbing blorps frindled the snozkumbers')
  })
  it('follow the common patterns', () => {
    for (const accent of ['uk', 'us']) {
      expect(respellUnknown('quidditch', accent)).toBe('kwidich')
      expect(respellUnknown('phlange', accent)).toBe('flanj')
      expect(respellUnknown('knightly', accent)).toBe('nietly')
      expect(respellUnknown('crate', accent)).toBe('kraet')
      expect(respellUnknown('vaxxed', accent)).toBe('vaksed')
    }
    expect(respellUnknown('starker', 'uk')).toBe('staaka')
    expect(respellUnknown('starker', 'us')).toBe('starker')
  })
  it('always produce something for plain letters', () => {
    for (const word of ['x', 'qqq', 'aeiou', 'zzzzzz', 'rhythmz']) {
      expect(typeof respellUnknown(word, 'uk')).toBe('string')
      expect(typeof respellUnknown(word, 'us')).toBe('string')
    }
  })
})

describe('the scheme', () => {
  const units = (list) => list.split(' ').map((p) => ({ p, s: 1, g: '' }))
  it('spells each sound one way', () => {
    expect(spell(units('SH IY P'))).toBe('sheep')
    expect(spell(units('JH AH JH'))).toBe('juj')
    expect(spell(units('TH IH NG K'))).toBe('think')
    expect(spell(units('F UH T'))).toBe('fuut')
    expect(spell(units('F UW D'))).toBe('food')
    expect(spell(units('B OY'))).toBe('boy')
    expect(spell(units('K OY N'))).toBe('koin')
  })
  it('spells the British vowels', () => {
    expect(spell(units('K AA'), 'uk')).toBe('kaa')
    expect(spell(units('L OH T'), 'uk')).toBe('lot')
    expect(spell(units('N IA'), 'uk')).toBe('neer')
    expect(spell(units('S K W EA'), 'uk')).toBe('skwair')
    expect(spell(units('T UA'), 'uk')).toBe('tuur')
    expect(spell(units('N AO TH'), 'uk')).toBe('nauth')
  })
  it('guesses a pronunciation for every letter of a word', () => {
    expect(guessPronunciation('shing').map((u) => u.p)).toEqual(['SH', 'IH', 'NG'])
  })
})

describe('American to British conversion', () => {
  const phones = (list, word) => {
    const units = list.split(' ').map((x) => {
      const [p, g = ''] = x.split(':')
      return { p: p.replace(/\d/, ''), s: /\d/.test(p) ? Number(p.at(-1)) : 0, g }
    })
    return toBritish(units, word).map((u) => u.p).join(' ')
  }
  it('drops r unless a vowel follows', () => {
    expect(phones('K:c AA1:a R:r', 'car')).toBe('K AA')
    expect(phones('N:n AO1:o R:r TH:th', 'north')).toBe('N AO TH')
    expect(phones('N:n IH1:ea R:r', 'near')).toBe('N IA')
    expect(phones('K:c EH1:a R:r', 'care')).toBe('K EA')
    expect(phones('L:l EH1:e T:tt ER0:er', 'letter')).toBe('L EH T AH')
    expect(phones('V:v EH1:e R:r IY0:y', 'very')).toBe('V EH R IY')
  })
  it('gives the bath words a long vowel', () => {
    expect(phones('B:b AE1:a TH:th', 'bath')).toBe('B AA TH')
    expect(phones('D:d AE1:a N:n S:ce', 'dance')).toBe('D AA N S')
    expect(phones('K:c AE1:a T:t', 'cat')).toBe('K AE T')
    expect(phones('P:p AE1:a S:ss IH0:a JH:ge', 'passage')).toBe('P AE S IH JH')
  })
  it('separates lot from father, and keeps the y-sound in tune', () => {
    expect(phones('L:l AA1:o T:t', 'lot')).toBe('L OH T')
    expect(phones('F:f AA1:a DH:th ER0:er', 'father')).toBe('F AA DH AH')
    expect(phones('T:t UW1:u N:n', 'tune')).toBe('T Y UW N')
    expect(phones('HH:h ER1:urr IY0:y', 'hurry')).toBe('HH AH R IY')
  })
})

describe('the dictionary file', () => {
  it('parses plain and respelt lines and skips comments', () => {
    const d = parseDictionary('# note\nbest\nknight\tniet\n')
    expect(d.get('best')).toBe('best')
    expect(d.get('knight')).toBe('niet')
    expect(d.size).toBe(2)
  })
})
