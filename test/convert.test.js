import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { convert, parseDictionary, respellUnknown } from '../src/lib/convert.js'
import { inflect, spell } from '../src/lib/scheme.js'
import { guessPronunciation } from '../src/lib/fallback.js'

const dict = parseDictionary(
  fs.readFileSync(new URL('../public/dict.txt', import.meta.url), 'utf8'),
)
const fix = (text) => convert(text, dict)

describe('the example sentence', () => {
  it('matches the Spelling Society style heading exactly', () => {
    expect(fix('Should English Spelling be Changed')).toBe('Shuud Inglish Speling be Chanjed')
  })
})

describe('capitals', () => {
  it('keeps lower case', () => {
    expect(fix('should english spelling be changed')).toBe('shuud inglish speling be chanjed')
  })
  it('keeps title case', () => {
    expect(fix('Knight Rider')).toBe('Niet Rieder')
  })
  it('keeps all capitals', () => {
    expect(fix('SHOULD ENGLISH SPELLING BE CHANGED')).toBe('SHUUD INGLISH SPELING BE CHANJED')
  })
  it('keeps sentence case', () => {
    expect(fix('Enough people know. Nobody laughed.')).toBe('Enuf peepl noe. Noebody lafed.')
  })
  it('leaves the pronoun I and single letters alone', () => {
    expect(fix('I think i know plan B')).toBe('I think i noe plan B')
  })
  it('leaves initialisms and mixed-case names alone', () => {
    expect(fix('NASA and the BBC met McDonald about an iPhone')).toBe(
      'NASA and the BBC met McDonald about an iPhone',
    )
  })
})

describe('punctuation, spacing and numbers', () => {
  it('keeps punctuation', () => {
    expect(fix('"Well," she said, "that is enough!"')).toBe('"Wel," she sed, "that is enuf!"')
  })
  it('keeps whitespace and line breaks', () => {
    expect(fix('one\n\n  two\tthree  ')).toBe('wun\n\n  too\tthree  ')
  })
  it('leaves numbers and codes untouched', () => {
    expect(fix('In 1999, 44 sounds had 185 spellings; see page A4 (3rd edition).')).toBe(
      'In 1999, 44 sounds had 185 spelings; see paej A4 (3rd edishon).',
    )
  })
  it('leaves words with accents alone', () => {
    expect(fix('a naïve café')).toBe('a naïve café')
  })
  it('handles the empty string', () => {
    expect(fix('')).toBe('')
  })
})

describe('contractions, possessives and hyphens', () => {
  it('respells the word and keeps the ending', () => {
    expect(fix("It's the knight's sword, isn't it? They've gone; we'll know.")).toBe(
      "It's the niet's sord, isn't it? Thae've gon; we'll noe.",
    )
  })
  it('knows the irregular ones', () => {
    expect(fix("I don't, can't and won't")).toBe("I doen't, kaan't and woen't")
  })
  it('accepts curly apostrophes', () => {
    expect(fix('doesn’t')).toBe('duzn’t')
  })
  it('respells each part of a hyphenated word', () => {
    expect(fix('a well-known mother-in-law')).toBe('a wel-noen muther-in-law')
  })
  it("keeps o'clock in one piece", () => {
    expect(fix("ten o'clock")).toBe("ten o'klok")
  })
})

describe('tricky words', () => {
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
    laugh: 'laf',
    friend: 'frend',
    said: 'sed',
    busy: 'bizy',
    yacht: 'yaat',
    queue: 'kue',
    rhythm: 'rithm',
    psychology: 'siekolojy',
    Wednesday: 'Wenzdae',
    language: 'langwij',
    question: 'kweschon',
    beautiful: 'buetiful',
    school: 'skool',
    could: 'kuud',
    father: 'faather',
    water: 'wauter',
    new: 'nue',
    find: 'find',
    old: 'old',
    strange: 'stranj',
  }
  for (const [word, want] of Object.entries(cases)) {
    it(`${word} -> ${want}`, () => expect(fix(word)).toBe(want))
  }
})

describe('words the scheme keeps', () => {
  it('leaves the short common words as they are', () => {
    const text = 'the a an I be he me she we you to do of is as has his was are by my no so go'
    expect(fix(text)).toBe(text)
  })
})

describe('inflections', () => {
  it('keeps -s, -es, -ed and -ing however they are said', () => {
    expect(fix('dogs cats boxes changes changed changing walked wanted tried cities')).toBe(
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
})

describe('unknown words', () => {
  it('are respelt by rule', () => {
    expect(fix('Zorbing blorps frindled the snozzcumbers')).toBe(
      'Zorbing blorps frindled the snozkumbers',
    )
  })
  it('follow the common patterns', () => {
    expect(respellUnknown('quidditch')).toBe('kwidich')
    expect(respellUnknown('phlange')).toBe('flanj')
    expect(respellUnknown('knightly')).toBe('nietly')
    expect(respellUnknown('crate')).toBe('kraet')
    expect(respellUnknown('vaxxed')).toBe('vaksed')
  })
  it('always produce something for plain letters', () => {
    for (const word of ['x', 'qqq', 'aeiou', 'zzzzzz', 'rhythmz']) {
      expect(typeof respellUnknown(word)).toBe('string')
    }
  })
})

describe('the scheme', () => {
  it('spells each sound one way', () => {
    const units = (list) => list.split(' ').map((p) => ({ p, s: 1, g: '' }))
    expect(spell(units('SH IY P'))).toBe('sheep')
    expect(spell(units('JH AH JH'))).toBe('juj')
    expect(spell(units('TH IH NG K'))).toBe('think')
    expect(spell(units('F UH T'))).toBe('fuut')
    expect(spell(units('F UW D'))).toBe('food')
    expect(spell(units('B OY'))).toBe('boy')
    expect(spell(units('K OY N'))).toBe('koin')
  })
  it('guesses a pronunciation for every letter of a word', () => {
    expect(guessPronunciation('shing').map((u) => u.p)).toEqual(['SH', 'IH', 'NG'])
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
