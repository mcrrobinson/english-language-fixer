# English Language Fixer

Type ordinary English on the left and read it on the right respelt the way it sounds:

> Should English Spelling be Changed
>
> Shuud Inglish Speling be Chanjed

**Live site: <https://mcrrobinson.github.io/english-language-fixer/>**

Everything runs in the browser. There is no server, and nothing you type leaves the page.

Spelling by sound means choosing whose sounds, so there is a **UK / US switch**. UK (the default) follows southern British pronunciation, US follows General American. The respelling rules are the same; only the pronunciation differs: *car* is *kaa* in UK mode and *kar* in US mode.

## Why

English has about 44 sounds and roughly 185 ways of spelling them. The English Spelling Society's article [Irregularities of English spelling](https://www.spellingsociety.org/irregularities-of-english-spelling#/page/1) lists the damage: 80 basic spelling patterns undermined by alternatives, and 69 spellings with more than one pronunciation. This project takes the Society at its word and shows what text looks like once each sound is spelt one way.

## Examples

All of these are real output from the converter.

| Traditional | UK | US |
| --- | --- | --- |
| Should English Spelling be Changed | Shuud Inglish Speling be Chanjed | Shuud Inglish Speling be Chanjed |
| Though the rough cough and hiccough plough me through, I ought to cross the lough. | Thoe the ruf kof and hikup plow me throo, I aut to kros the low. | Thoe the ruf kof and hikup plow me throo, I aut to kros the low. |
| A knight and a colonel rowed two women to an island; enough people thought it strange. | A niet and a kurnel roed too wimen to an ieland; enuf peepl thaut it stranj. | A niet and a kurnel roed too wimen to an ieland; enuf peepl thaut it stranj. |
| After a hard day's work, my father parked the car and walked to the bath. | Aafta a haad dae's wurk, my faatha paaked the kaa and wauked to the baath. | After a hard dae's wurk, my faather parked the kar and wauked to the bath. |
| It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. | It is a trooth uenivursaly aknolijed, that a singl man in pozeshon of a guud fauchun, must be in wont of a wief. | It is a trooth uenivursaly aknolijed, that a singl man in pozeshon of a guud forchun, must be in wont of a wief. |
| The quick brown fox jumps over the lazy dog. | The kwik broun foks jumps oeva the laezy dog. | The kwik broun foks jumps oever the laezy dog. |
| I don't know why you're laughing, but we can't stay here: it's nearly 10 o'clock! | I doen't noe wie you're laafing, but we kaan't stae heer: it's neerly 10 o'klok! | I doen't noe wie you're lafing, but we kan't stae heer: it's neerly 10 o'klok! |
| Zorbing blorps frindled the snozzcumbers. | Zaubing blaups frindled the snozkumbas. | Zorbing blorps frindled the snozkumbers. |

Single words where the two settings part company:

| Traditional | UK | US |
| --- | --- | --- |
| bath, half, dance | baath, haaf, daans | bath, haf, dans |
| car, start, heart | kaa, staat, haat | kar, start, hart |
| water, letter, doctor | wauta, leta, dokta | wauter, leter, doktor |
| more, north, war | maw, nauth, waw | mor, north, wor |
| new, tune, during | nue, tuen, duering | noo, toon, duuring |
| tomato | tomaatoe | tomaetoe |
| schedule | shejool | skejuul |
| figure | figa | figyer |
| either | ietha | eether |
| laboratory | laboratory | labratory |
| what | wot | wut |
| mobile | moebiel | moebil |

Some words are the same in both: *bird* is *burd*, *near* is *neer*, *care* is *kair* (see the vowel table for why), and *garage* is *garaazh*, because both dictionaries give that pronunciation first and differ only in stress.

## The scheme

The Spelling Society does not have a single official reformed spelling; it has published and discussed several. None of them produces the example sentence exactly, so the scheme here is a blend, written down in full below and implemented in [`src/lib/scheme.js`](src/lib/scheme.js):

- The vowel digraphs `ae ee ie oe ue`, with `aa`, `au`, `oi`, `ou` and `ur`, are those of the Society's own *New Spelling* (Ripman and Archer, sixth edition 1948, [chapter 2](https://www.spellingsociety.org/uploaded_books/nschapter2.pdf)). New Spelling writes `oo` for the short vowel of *good* and `uu` for the long vowel of *moon*; this scheme has them the other way round (*guud*, *moon*), as SoundSpel and Traditional Spelling Revised do, because the example sentence spells *should* as *Shuud*.
- Keeping a short list of very common words unchanged, keeping the inflections `-s`, `-ed` and `-ing`, and keeping the patterns `-ange`, `-ind`, `-ild` and `-old` come from *Traditional Spelling Revised* (Stephen Linstead), the scheme chosen by the International English Spelling Congress in 2021. This is what gives *Chanjed* rather than a strictly phonemic *chaenjd*.
- Doubled consonants and silent letters are dropped (*Speling*, *niet*).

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

Where the two settings spell a word differently it is because the word is pronounced differently, not because the rules change.

| Sound | Spelling | UK | US |
| --- | --- | --- | --- |
| /æ/ cat | `a` | cat → kat | kat; also laugh → laf, bath → bath |
| /e/ bed | `e` | said → sed, friend → frend | same |
| /ɪ/ pit | `i` | women → wimen, busy → bizy | same |
| /ɒ/ pot | `o` | want → wont, cough → kof | same |
| /ʌ/ cup | `u` | one → wun, enough → enuf | same |
| /ʊ/ good | `uu` | should → shuud, woman → wuuman | same |
| /uː/ food | `oo` | through → throo, two → too | same; also new → noo, tune → toon |
| /eɪ/ day | `ae` | day → dae, great → graet | same |
| /iː/ see | `ee` | people → peepl, machine → masheen | same |
| /aɪ/ time | `ie` | knight → niet, why → wie | same |
| /əʊ/ home | `oe` | though → thoe, know → noe | same |
| /juː/ few | `ue` | few → fue, music → muezik, new → nue, tune → tuen | few → fue, music → muezik |
| /aʊ/ now | `ou`, or `ow` at the end of a word or before a vowel | brown → broun, now | same |
| /ɔɪ/ boy | `oi`, or `oy` at the end of a word or before a vowel | coin → koin, boy, royal | same |
| /ɔː/ law | `au`, or `aw` at the end of a word or before a vowel | thought → thaut, law; also more → maw, north → nauth, war → waw | thought → thaut, law |
| /ɑː/ father | `aa` | father → faatha, calm → kaam; also bath → baath, dance → daans, car → kaa, heart → haat | father → faather, calm → kaam |
| /ɑːr/ car | `ar` | (no such sound: see `aa`) | car → kar, heart → hart |
| /ɔːr/ more | `or` | (no such sound: see `au`) | more → mor, north → north, war → wor |
| /ɜː/ her | `ur` | her → hur, word → wurd, bird → burd, colonel → kurnel | same |
| /eə/ air | `air` | there → thair, square → skwair, care → kair | same |
| /ɪə/ here | `eer` | here → heer, year → yeer, near → neer, idea → iedeer | here → heer, year → yeer, near → neer |
| /ʊə/ tour | `uur`, `uer` with a y-sound | tour → tuur, pure → puer, during → duering | tour → tuur, sure → shuur, pure → puer |
| unstressed final /i/ | `y` | happy → hapy, city → sity | same |
| unstressed -er, -or, -ar, -re | UK `a`; US `er`, or `or` / `ar` where the traditional spelling has them | water → wauta, doctor → dokta, sugar → shuuga, centre → senta | water → wauter, doctor → doktor, sugar → shuugar |
| other unstressed vowels | the traditional vowel letter, simplified | about, women → wimen, famous → faemus | same |
| syllabic l, m, n | no vowel letter | people → peepl, little → litl, rhythm → rithm | same |

British speech does not sound an r unless a vowel follows it, so in UK mode there is no r in *kaa*, *nauth* or *wauta*. In `ur`, `air`, `eer` and `uur` the r is part of the vowel sign, not a separate sound, which is why *bird*, *near* and *care* come out the same in both settings. The r comes back when a vowel is added: *water* → *wauta*, but *watering* → *wautering*.

### Things that stay

- **Common words** are left alone: *a, an, the, I, be, he, me, she, we, you, your, to, into, onto, do, of, off, or, for, is, as, has, his, was, are, by, my, no, so, go*.
- **Inflections** keep their traditional letters however they are pronounced: *dogs*, *boxes → bokses*, *changed → chanjed*, *walked → wauked*, *cities → sities*, *changing → chanjing*.
- **Four patterns** keep their short traditional form: /eɪndʒ/ is `anj` (*change → chanj*, *danger → danjer*), /aɪnd/ is `ind` (*find*, *kind*), /aɪld/ is `ild` (*child*, *wild*) and /əʊld/ is `old` (*old*, *cold*).
- **Contractions** keep their apostrophe and ending: *it's*, *they've → thae've*, *doesn't → duzn't*, *don't → doen't*, *can't → kaan't* (US *kan't*).

### Known rough edges

- The British dictionary covers about 15,000 common words. Other words in UK mode are converted from their American pronunciation by rule (see below), which gets the regular differences right but not word-by-word ones: *oral* comes out as *oral* rather than *aural*, and *storage* as *storij* rather than *staurij*.
- UK mode follows modern southern speech as the British dictionary records it, so *sure* and *poor* are *shaw* and *paw*.
- Words spelt alike but said differently (*read*, *lead*, *tear*, *use*) get one fixed respelling, whatever the context.
- Two vowels can meet and look like a digraph: *science* becomes *sieens*. SoundSpel has hyphen rules for this; this scheme does not.
- Words missing from the dictionaries are respelt by rule from their letters, which is a guess.

## How it works

1. **Dictionaries.** [`scripts/build-dict.mjs`](scripts/build-dict.mjs) builds one word list per accent, `public/dict-uk.txt` and `public/dict-us.txt`, with one `word<TAB>respelling` per line. For each word it takes a pronunciation, lines the letters up with the sounds ([`scripts/align.mjs`](scripts/align.mjs)) and spells the sounds with the scheme.
   - US pronunciations come from the CMU Pronouncing Dictionary.
   - UK pronunciations come from Britfone where it has the word (15,086 words). For the rest, [`src/lib/british.js`](src/lib/british.js) converts the American pronunciation: r is dropped unless a vowel follows and the vowel before it adjusted (*car*, *north*, *near*, *square*, *letter*); the *bath* words get the vowel of *father*; *lot* and *father* are told apart; *tune*, *duty* and *new* keep their y-sound; *hurry* gets the vowel of *cup*; and *-ile* rhymes with *mile*.
   - Inflections the page can work out from a shorter entry (*walked* from *walk*) are left out of the files.

   | File | Words covered | Entries stored | Size | Gzipped |
   | --- | --- | --- | --- | --- |
   | `dict-uk.txt` | 53,324 | 32,266 | 508 kB | 187 kB |
   | `dict-us.txt` | 52,634 | 31,557 | 491 kB | 180 kB |

   The page fetches only the file for the selected accent; the other is fetched if and when you switch.
2. **Unknown words.** [`src/lib/fallback.js`](src/lib/fallback.js) holds letter-to-sound rules (silent *k* in *kn*, "magic e", *-tion* and so on) that guess a pronunciation for names and invented words. In UK mode the guess goes through the same American-to-British conversion. Before guessing, the converter tries taking an ending (*-s*, *-ed*, *-ing*, *-ly*, *-ness*, *-less*, *-ful*, *-ment*, *-er*, *-est*) off the word to find a known one.
3. **Text.** [`src/lib/convert.js`](src/lib/convert.js) finds the words in the text, respells each one, and restores the capitals (lower case, Title Case, ALL CAPITALS). Punctuation, spacing, line breaks and numbers pass through untouched. Hyphenated words are respelt part by part. Words in capitals that are not in the dictionary (*BBC*, *NASA*), mixed-case names (*McDonald*) and words with accents are left as they are.
4. **Page.** [`src/App.jsx`](src/App.jsx) is a small React app: two panes, the UK / US switch (remembered in the browser's local storage), a copy button and some examples. It loads nothing from other sites.

## Development

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev         # development server on http://localhost:5173/english-language-fixer/
npm test            # unit tests (Vitest)
npm run build       # production build in dist/
npm run preview     # serve the production build locally
npm run build:dict  # regenerate public/dict-uk.txt and public/dict-us.txt
```

`npm run build:dict` downloads its three sources into `data/cache/` the first time it runs. The generated files are committed, so a normal build needs no downloads.

Pushing to `main` runs the tests, builds the site and deploys it to GitHub Pages ([`.github/workflows/pages.yml`](.github/workflows/pages.yml)).

## Sources

- English Spelling Society, [Irregularities of English spelling](https://www.spellingsociety.org/irregularities-of-english-spelling#/page/1).
- Walter Ripman and William Archer, *New Spelling*, sixth edition, Simplified Spelling Society, 1948: [title pages and foreword](https://www.spellingsociety.org/uploaded_books/ns1948intro.pdf), [chapter 2, the vowel sounds](https://www.spellingsociety.org/uploaded_books/nschapter2.pdf).
- English Spelling Society, [International English Spelling Congress](https://spellingsociety.org/international-english-spelling-congress) and its [papers](https://spellingsociety.org/iesc-papers), including the [Traditional Spelling Revised guidance](https://www.spellingsociety.org/uploaded_iesc/tsrcompleteguidanceoct23-misc.pdf).
- Wikipedia: [Traditional Spelling Revised](https://en.wikipedia.org/wiki/Traditional_Spelling_Revised), [SoundSpel](https://en.wikipedia.org/wiki/SoundSpel), [English Spelling Society](https://en.wikipedia.org/wiki/English_Spelling_Society).

## Data and licences

The dictionary files are derived from the works below. Their full licence texts are in [`public/dict-licences.txt`](public/dict-licences.txt), which is published with the site.

- **[The CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict)** supplies the American pronunciations, and the starting point for British ones that Britfone lacks. Copyright (C) 1993-2015 Carnegie Mellon University. All rights reserved. Distributed under a BSD-style licence.
- **[Britfone](https://github.com/JoseLlarena/Britfone)** (version 3.0.1) supplies the British pronunciations in `dict-uk.txt`. Copyright (c) 2017 Jose Llarena. MIT licence.
- **[SCOWL](http://wordlist.aspell.net/)** (Spell Checker Oriented Word Lists, version 2020.12.07) decides which words are common enough to include. Copyright 2000-2018 by Kevin Atkinson, with the further notices listed in the licence file.

### British sources considered

| Source | Licence | Decision |
| --- | --- | --- |
| [Britfone](https://github.com/JoseLlarena/Britfone) | MIT | Used. Small (about 16,000 entries) but permissive, and it covers the commonest words. |
| Wiktionary pronunciations (for example through [kaikki.org](https://kaikki.org/)) | Wiktionary text is [dual-licensed CC BY-SA 4.0 and GFDL](https://en.wiktionary.org/wiki/Wiktionary:Copyrights) | Not used. A word list generated from it would be a derivative work, so `dict-uk.txt` would itself have to be offered under CC BY-SA with attribution to Wiktionary's contributors. That is workable, but it would put the data file under a different licence from the rest of the project, and it was not needed to get a usable result. |
| [ipa-dict](https://github.com/open-dict-data/ipa-dict) `en_UK` | Repository is MIT, but its README says the UK data is derived from a GPL 3.0 project | Not used, because the origin and licence of the data are unclear. |
| [BEEP](https://openslr.org/14) | "Research and development use only"; must not be used commercially | Not used. |
| [Unisyn](https://www.cstr.ed.ac.uk/projects/unisyn/) | Research purposes only; the [licence](https://www.cstr.ed.ac.uk/projects/unisyn/license.html) forbids distributing it | Not used. |
