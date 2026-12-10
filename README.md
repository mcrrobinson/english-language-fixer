# English Language Fixer

Type ordinary English on the left and read it on the right respelt the way it sounds:

> Should English Spelling be Changed
>
> Shuud Inglish Speling be Chanjed

**Live site: <https://mcrrobinson.github.io/english-language-fixer/>**

Everything runs in the browser. There is no server, and nothing you type leaves the page.

## Why

English has about 44 sounds and roughly 185 ways of spelling them. The English Spelling Society's article [Irregularities of English spelling](https://www.spellingsociety.org/irregularities-of-english-spelling#/page/1) lists the damage: 80 basic spelling patterns undermined by alternatives, and 69 spellings with more than one pronunciation. This project takes the Society at its word and shows what text looks like once each sound is spelt one way.

## Examples

All of these are real output from the converter.

| Traditional | Fixed |
| --- | --- |
| Should English Spelling be Changed | Shuud Inglish Speling be Chanjed |
| Though the rough cough and hiccough plough me through, I ought to cross the lough. | Thoe the ruf kof and hikup plow me throo, I aut to kros the low. |
| A knight and a colonel rowed two women to an island; enough people thought it strange. | A niet and a kurnel roed too wimen to an ieland; enuf peepl thaut it stranj. |
| It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. | It is a trooth uenivursaly aknolijed, that a singl man in pozeshon of a guud forchun, must be in wont of a wief. |
| The quick brown fox jumps over the lazy dog. | The kwik broun foks jumps oever the laezy dog. |
| I don't know why you're laughing, but we can't stay here: it's nearly 10 o'clock! | I doen't noe wie you're lafing, but we kaan't stae heer: it's neerly 10 o'klok! |
| Zorbing blorps frindled the snozzcumbers. | Zorbing blorps frindled the snozkumbers. |

## The scheme

The Spelling Society does not have a single official reformed spelling; it has published and discussed several. None of them produces the example sentence exactly, so the scheme here is a blend, written down in full below and implemented in [`src/lib/scheme.js`](src/lib/scheme.js):

- The vowel digraphs (`ae ee ie oe ue`, `oo` and `uu`) come from the Society's own *New Spelling* (Ripman and Archer, 1948) and its American descendant *SoundSpel*. `uu` for the vowel of *good* is the SoundSpel value, also used by *Traditional Spelling Revised*.
- Keeping a short list of very common words unchanged, keeping the inflections `-s`, `-ed` and `-ing`, and keeping the patterns `-ange`, `-ind`, `-ild` and `-old` come from *Traditional Spelling Revised* (Stephen Linstead), the scheme chosen by the International English Spelling Congress in 2021. This is what gives *Chanjed* rather than a strictly phonemic *chaenjd*.
- Doubled consonants and silent letters are dropped, as in New Spelling and SoundSpel (*Speling*, *niet*).

### Consonants

Each consonant sound has one spelling.

| Sound | Spelling | Examples |
| --- | --- | --- |
| /k/ | `k` | cat → kat, school → skool, quick → kwik, box → boks |
| /s/ | `s` | city → sity, science → sieens |
| /z/ | `z` | easy → eezy, these → theez |
| /dʒ/ | `j` | judge → juj, change → chanj |
| /tʃ/ | `ch` | nature → naecher, question → kweschon |
| /ʃ/ | `sh` | nation → naeshon, sure → shuur |
| /ʒ/ | `zh` | vision → vizhon, measure → mezher |
| /θ/ and /ð/ | `th` | thin, this |
| /ŋ/ | `ng` (`n` before k) | sing, English → Inglish, thank |
| /f/ | `f` | laugh → laf, photograph → foetograf |
| /j/ | `y` | yes |
| b d g h l m n p r t v w | unchanged | knight → niet, write → riet, lamb → lam |

A final /z/ after a consonant is written `s` (*lens*, *wolves → wuulvs*), since it cannot be read any other way.

### Vowels

| Sound | Spelling | Examples |
| --- | --- | --- |
| /æ/ cat | `a` | cat → kat, laugh → laf |
| /e/ bed | `e` | said → sed, friend → frend |
| /ɪ/ pit | `i` | women → wimen, busy → bizy |
| /ɒ/ pot | `o` | want → wont, cough → kof |
| /ʌ/ cup | `u` | one → wun, enough → enuf |
| /ʊ/ good | `uu` | should → shuud, woman → wuuman |
| /uː/ food | `oo` | through → throo, two → too |
| /eɪ/ day | `ae` | day → dae, great → graet |
| /iː/ see | `ee` | people → peepl, machine → masheen |
| /aɪ/ time | `ie` | knight → niet, why → wie |
| /əʊ/ home | `oe` | though → thoe, know → noe |
| /juː/ few | `ue` | few → fue, new → nue, music → muezik |
| /aʊ/ now | `ou`, or `ow` at the end of a word or before a vowel | brown → broun, now, power |
| /ɔɪ/ boy | `oi`, or `oy` at the end of a word or before a vowel | coin → koin, boy, royal |
| /ɔː/ law | `au`, or `aw` at the end of a word or before a vowel | thought → thaut, all → aul, law |
| /ɑː/ father | `aa` | father → faather, calm → kaam |
| /ɑːr/ car | `ar` | car → kar, heart → hart |
| /ɜːr/ her | `ur` | her → hur, word → wurd, colonel → kurnel |
| /eər/ air | `air` | there → thair, square → skwair |
| /ɪər/ here | `eer` | here → heer, year → yeer |
| /ɔːr/ more | `or` | more → mor, war → wor |
| /ʊər/ sure | `uur`, `uer` with a y-sound | sure → shuur, during → duering |
| unstressed final /i/ | `y` | happy → hapy, city → sity |
| other unstressed vowels | the traditional vowel letter, simplified | about, women → wimen, famous → faemus |
| unstressed -er | `er`, or `or` / `ar` where the traditional spelling has them | water → wauter, doctor → doktor, sugar → shuugar |
| syllabic l, m, n | no vowel letter | people → peepl, little → litl, rhythm → rithm |

### Things that stay

- **Common words** are left alone: *a, an, the, I, be, he, me, she, we, you, to, into, onto, do, of, off, is, as, has, his, was, are, by, my, no, so, go*.
- **Inflections** keep their traditional letters however they are pronounced: *dogs*, *boxes → bokses*, *changed → chanjed*, *walked → wauked*, *cities → sities*, *changing → chanjing*.
- **Four patterns** keep their short traditional form: /eɪndʒ/ is `anj` (*change → chanj*, *danger → danjer*), /aɪnd/ is `ind` (*find*, *kind*), /aɪld/ is `ild` (*child*, *wild*) and /əʊld/ is `old` (*old*, *cold*).
- **Contractions** keep their apostrophe and ending: *it's*, *they've → thae've*, *doesn't → duzn't*, *don't → doen't*, *can't → kaan't*.

### Known rough edges

- The pronunciations are American (see below). The converter corrects the differences that show most in spelling: the vowel of *father* against *hot*, the y-sound in *new* and *tune*, and a few individual words. Others remain: *half* comes out as *haf* and *figure* as *figyer*.
- Words spelt alike but said differently (*read*, *lead*, *tear*, *use*) get one fixed respelling, whatever the context.
- Two vowels can meet and look like a digraph: *science* becomes *sieens* and *create* becomes *kreaet*. SoundSpel has hyphen rules for this; this scheme does not.
- Words missing from the dictionary are respelt by rule from their letters, which is a guess.

## How it works

1. **Dictionary.** [`scripts/build-dict.mjs`](scripts/build-dict.mjs) takes the pronunciation of each word from the CMU Pronouncing Dictionary, lines its letters up with its sounds ([`scripts/align.mjs`](scripts/align.mjs)) and spells the sounds with the scheme. The result is `public/dict.txt`, one `word<TAB>respelling` per line. It covers 52,631 words; 20,168 of those are inflections the page can work out from a shorter entry, so 32,463 are stored. The file is 505 kB, or 184 kB gzipped, and is fetched once when the page opens.
2. **Unknown words.** [`src/lib/fallback.js`](src/lib/fallback.js) holds letter-to-sound rules (silent *k* in *kn*, "magic e", *-tion* and so on) that guess a pronunciation for names and invented words. The guess is then spelt with the same scheme. Before guessing, the converter tries taking an ending (*-s*, *-ed*, *-ing*, *-ly*, *-ness*, *-less*, *-ful*, *-ment*, *-er*, *-est*) off the word to find a known one.
3. **Text.** [`src/lib/convert.js`](src/lib/convert.js) finds the words in the text, respells each one, and restores the capitals (lower case, Title Case, ALL CAPITALS). Punctuation, spacing, line breaks and numbers pass through untouched. Hyphenated words are respelt part by part. Words in capitals that are not in the dictionary (*BBC*, *NASA*), mixed-case names (*McDonald*) and words with accents are left as they are.
4. **Page.** [`src/App.jsx`](src/App.jsx) is a small React app: two panes, a copy button and some examples. It loads nothing from other sites.

## Development

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev         # development server on http://localhost:5173/english-language-fixer/
npm test            # unit tests (Vitest)
npm run build       # production build in dist/
npm run preview     # serve the production build locally
npm run build:dict  # regenerate public/dict.txt
```

`npm run build:dict` downloads its two sources into `data/cache/` the first time it runs. The generated `public/dict.txt` is committed, so a normal build needs no downloads.

Pushing to `main` runs the tests, builds the site and deploys it to GitHub Pages ([`.github/workflows/pages.yml`](.github/workflows/pages.yml)).

## Sources

- English Spelling Society, [Irregularities of English spelling](https://www.spellingsociety.org/irregularities-of-english-spelling#/page/1).
- English Spelling Society, [International English Spelling Congress](https://spellingsociety.org/international-english-spelling-congress) and its [papers](https://spellingsociety.org/iesc-papers), including the [Traditional Spelling Revised guidance](https://www.spellingsociety.org/uploaded_iesc/tsrcompleteguidanceoct23-misc.pdf).
- Wikipedia: [Traditional Spelling Revised](https://en.wikipedia.org/wiki/Traditional_Spelling_Revised), [SoundSpel](https://en.wikipedia.org/wiki/SoundSpel), [English Spelling Society](https://en.wikipedia.org/wiki/English_Spelling_Society).

## Data and licences

`public/dict.txt` is derived from two works. Their full licence texts are in [`public/dict-licences.txt`](public/dict-licences.txt), which is published with the site.

- **[The CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict)** supplies the pronunciations. Copyright (C) 1993-2015 Carnegie Mellon University. All rights reserved. Distributed under a BSD-style licence.
- **[SCOWL](http://wordlist.aspell.net/)** (Spell Checker Oriented Word Lists, version 2020.12.07) decides which words are common enough to include. Copyright 2000-2018 by Kevin Atkinson, with the further notices listed in the licence file.
