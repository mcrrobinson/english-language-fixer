# English Language Fixer

Type ordinary English on the left and read it on the right respelt the way it sounds:

> Should English Spelling be Changed
>
> Shuud Inglish Speling be Chanjed

**Live site: <https://mcrrobinson.github.io/english-language-fixer/>**

Everything runs in the browser. There is no server, and nothing you type leaves the page.

There are two schemes, chosen with the **Simple / ESS switch**. *Simple* (the default) spells every sound one way and gives the example above. *ESS* follows Traditional Spelling Revised, the scheme the English Spelling Society currently supports, which changes far fewer words: see [ESS mode](#ess-mode-traditional-spelling-revised).

Spelling by sound means choosing whose sounds, so there is a **UK / US switch**. UK (the default) follows southern British pronunciation, US follows General American. The respelling rules are the same; only the pronunciation differs: *car* is *kaa* in UK mode and *kar* in US mode.

## Why

English has about 44 sounds and roughly 185 ways of spelling them. The English Spelling Society's article [Irregularities of English spelling](https://www.spellingsociety.org/irregularities-of-english-spelling#/page/1) lists the damage: 80 basic spelling patterns undermined by alternatives, and 69 spellings with more than one pronunciation. This project takes the Society at its word and shows what text looks like once each sound is spelt one way.

## Examples

All of these are real output from the converter in Simple mode.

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

## The Simple scheme

The example sentence is the headline of a news item on the Society's home page, not a worked example of any one scheme. The Spelling Society does not have a single official reformed spelling; it has published and discussed several. None of them produces the example sentence exactly, so the scheme here is a blend, written down in full below and implemented in [`src/lib/scheme.js`](src/lib/scheme.js):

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

## ESS mode: Traditional Spelling Revised

The **Simple / ESS** switch chooses the scheme. *Simple* is the blend described above and is the default. *ESS* respells strictly by **Traditional Spelling Revised** (TSR), and nothing in it is borrowed from the Simple scheme.

### Which scheme is "the Society's"?

The English Spelling Society has no official reformed spelling of its own. What it has is this:

- The Society sponsored the [International English Spelling Congress](https://www.spellingsociety.org/international-english-spelling-congress), whose participants voted in 2021 to choose one of six shortlisted schemes. The choice, announced on 21 April 2021, was TSR, by Stephen Linstead.
- In the words of the TSR guidance (p. 1), the Society "is affording TSR a degree of support and publicity while not closing down the debate on other alternatives", for a review period of five years.

So TSR is the scheme the Society currently supports and publicises, conditionally; it is not a standard the Society has adopted for good. ESS mode implements TSR on that footing.

### What TSR is

TSR keeps traditional spelling (TS) wherever a word can be read correctly by a fixed set of rules, and respells only the words that cannot. Most words therefore stay as they are: of the 49,467 words considered here, 15,537 (31%) change. Compare the two schemes on the same sentences (real output, UK setting):

| Traditional | Simple | ESS |
| --- | --- | --- |
| Should English spelling be changed | Shuud Inglish speling be chanjed | Should English spelling be changed |
| It is not enough to have a good mind; the main thing is to use it well. | It is not enuf to hav a guud mind; the maen thing is to ues it wel. | It is not enuff to have a guud mind; the main thing is to uess it well. |
| A knight and a colonel rowed two women to an island; enough people thought it strange. | A niet and a kurnel roed too wimen to an ieland; enuf peepl thaut it stranj. | A 'night and a kernel roed two women to an iland; enuff peeple thought it strange. |
| It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. | It is a trooth uenivursaly aknolijed, that a singl man in pozeshon of a guud fauchun, must be in wont of a wief. | It is a trooth universaly acknolledged, that a single man in posession of a guud fortune, must be in wont of a wife. |
| My friends believe our neighbours were laughing because the weather was lovely. | My frends beleev our naebas wur laafing bekoz the wetha was luvly. | My frends beleev our neighbors were laffing becoz the wether was luvly. |

The headline sentence does not change at all in ESS mode: *should* is one of TSR's retained common words, *English* is a proper noun, and *spelling*, *be* and *changed* already follow the rules.

### Source documents

- Stephen Linstead, [*Traditional Spelling Revised: Complete Guidance*](https://www.spellingsociety.org/uploaded_iesc/tsrcompleteguidanceoct23-misc.pdf), October 2023 (25 pages). This is the text the implementation follows; section letters below refer to it.
- English Spelling Society, [International English Spelling Congress](https://www.spellingsociety.org/international-english-spelling-congress) and [Congress papers](https://www.spellingsociety.org/iesc-papers), with the TSR [summary](https://www.spellingsociety.org/uploaded_iesc/a009r6wrk-linstead-s11ugry7-traditional-spelling-revised-summary-misc.pdf).
- The Society's transcribed word lists: the [1,000 most common words](https://www.spellingsociety.org/uploaded_iesc/1000-most-common-words-transcribed-into-tsr-misc.pdf) and the [3,000 to 4,000 most common words](https://www.spellingsociety.org/uploaded_iesc/3-4000-common-words-alphabetic-misc.pdf).

The guidance is "© Stephen Linstead 2023. All rights reserved", and the word lists are the Society's. For that reason **the lists are not shipped or used as lookup data**. `public/dict-ess.txt` is worked out by this project from the rules; the word lists were used only to measure how well the rules were followed, and the repository contains only short quoted extracts of the guidance as test fixtures, with attribution ([`test/fixtures/tsr-guidance.js`](test/fixtures/tsr-guidance.js)).

### The rules as implemented

The engine is [`src/lib/tsr.js`](src/lib/tsr.js). It looks at each word's letters lined up against its pronunciation, decides for every letter group whether TSR's reading rules give the right sound, and respells only the groups that fail.

| Guidance | Rule | Examples |
| --- | --- | --- |
| A | Each vowel sound has a set of permitted spellings. A spelling outside the set is replaced by the regular one: `ee` for the vowel of *see*, `ai`, `oa`, `oo`, `uu` for the vowel of *good*, `aa` for the vowel of *father* where no r follows, `air`, `er`, `or`. | believe → beleev, bear → bair, stood → stuud, father → faather, great → grait, earth → erth |
| A, C3 | A final `ow` said as in *low* becomes `o` (`oe` before an ending); `ou` said that way becomes `oa`. | low → lo, flows → floes, slowed → sloed, soul → soal |
| C1 | Magic E: a single vowel letter, a consonant and `e` marks a long vowel. A final `e` that would wrongly signal one is dropped. | give → giv, gives → givs, lived → livd, determine → determin |
| C2 | Doubling: a short stressed vowel before a single consonant and another vowel has the consonant doubled; a doubled consonant after an unstressed vowel is made single. `x` and `j` are never doubled, `ck` doubles `c`/`k`, `dg` doubles soft `g`, and `v` may double. | proper → propper, living → livving, arrest → arest, occupy → ockupy, committee → comittee |
| C2 | A long vowel with nothing in the spelling to mark it takes its digraph. | most → moast, both → boath |
| C3a, b | `c` and `g` are soft before `e`, `i`, `y`. A hard `g` after `ng` is written `ngg`; `gu` becomes `gw` where the u is sounded. | finger → fingger, longer → longger, language → langwage |
| C3c | `y` for the short vowel inside a word becomes `i`; long `i` before another vowel becomes `y`. | myth → mith, mystery → mistery, liar → lyar, science → scyence |
| C3d | `s` between vowels is /z/; /s/ there is `ss`, and /z/ spelt `s` elsewhere becomes `z`. Final `se` after a vowel or consonant sound said /s/ becomes `ss`. | house → houss, sense → senss, use → uess, disease → dizease, miserable → mizzerable |
| C3 | `gh` said /f/ becomes `ff`; silent `gh` goes where the vowel is respelt anyway. `ph`, `ch`, `sh`, `th`, `wh`, `qu`, `x` keep their TS values. | cough → coff, enough → enuff, through → throo |
| C3 | British `-our`, `-re`, `-ise` and doubled `l` before endings follow the American forms. | colour → cullor, centre → center, travelled → travveled |
| D1 | Proper nouns keep their spelling. | English, London |
| D2 | The listed common words ("sign words") keep their spelling, as do their plurals and compounds. | the, of, one, two, was, women, should |
| D3 | Listed endings are kept and read as in TS: `-cean`, `-cial`, `-cian`, `-cient`, `-cience`, `-cion`, `-cious`, `-ssion`, `-tial`, `-tient`, `-tion`, `-sion`, `-sure`, `-sual` and consonant + `-le`. `-tion` after a short stressed vowel becomes `-ssion`. | nation, special, patient; national → nassional, pleasure → plesure |
| D4 | Listed sub-groups are kept: `ald`, `-alk`, `alt`, `ange`, `-aste`, `-ore` and `fore-`, `-ign`, `-ind`, `old`, `-olk`, `-ould`, `-other`, `war-`, `wor-`, with the exceptions the guidance names (*bangger*, *hangger*, *flandge*, *bother*, *worn*). | talk, danger, find, bold, sign, mother, work |
| E | Redundant letters are dropped: silent `b`, `g`, `h`, `k`, `l`, `p`, `s`, `t`, `w`, and silent `c`. | wrong → rong, debt → det, island → iland, answer → anser |
| F | Where dropping letters gives the spelling of another word, an apostrophe marks the gap. The guidance's own homonym respellings are used as given. | know → 'no, write → 'rite, hour → 'our, son → sunn |
| Annex A | Two vowel letters that would be read as one sound, but are two, take a hyphen (the guidance also allows a diaeresis; a hyphen is always used here). | create → cre-ate, lenient → leni-ent |
| Annex B | One spelling for all accents. A word is left alone if either British or American pronunciation reads it by the rules. Only three words have two forms. | tomato / tomaato, vaiss / vaaz, booy / b'oy |

Word lists taken verbatim from the guidance: the D2 sign words, the F homonym pairs, the Annex B accent words, and six entries of the Annex C table of common words that the rules alone get wrong (*bass* → *baiss*, *because* → *becoz*, *blood* → *bluud*, *government* → *guvernment*, *money* → *munny*, *police* unchanged). They are in `GUIDE_WORDS` and `SIGN_WORDS` in `src/lib/tsr.js`.

### The UK / US switch in ESS mode

TSR is written to be one spelling for every accent, so the switch changes only the three Annex B words above. The engine does use both a British and an American pronunciation of each word, but to decide on a single spelling: for instance *bath* and *dance* stay as they are because the American reading is regular.

### Interpretations

Where the guidance is silent or can be read two ways, this is what the implementation does.

1. **Either accent.** "No change if either accent reads the word regularly" is applied to vowels and consonants. A difference of stress alone, which shows only in doubling, follows the British pronunciation.
2. **Stress.** Doubling depends on stress. The main stress and a secondary stress before it count as stressed; a secondary stress after the main one, or directly before it, does not (so *hospital*, not *hospittal*; *irevverent*).
3. **`s` after a consonant letter** inside a word (*absolutely*, *insert*, *university*) is left alone; the strict reading would give *abssolutely*. Prefixes `dis-`, `mis-`, `con-`, `per-` and the halves of compounds (*homesick*) keep single `s`, as the guidance's examples do.
4. **Yod.** The guidance allows an apostrophe to show the y-sound in words like *duty* (*du'ty*), but its own tables leave such words unchanged. No apostrophe is added here.
5. **Hard `g` before `e` or `i`** (*get*, *give*) is left alone except after `ng`.
6. **`-ise` / `-ize`.** Annex B prefers the American form where the two differ, so *realise* becomes *realize*, although the Annex C table prints *re-alise*.
7. **Hyphens.** A hyphen is used for hiatus in `ea ee ei ie oa oe oi oo ou ai au`, but not before `-ing`, and not for `eo` (*theory*), following Annex A rather than the Annex C table's *the-ory*.
8. **Homonym apostrophes** are added only when letters are deleted and the result is an existing word (*'no*, *'rite*). Undoubling and dropping a final letter do not trigger one (*lo*, not *lo'*).
9. **Redundant letters.** A consonant is dropped only if no listed pronunciation sounds it (*often* and *clothes* keep their letters).
10. **Words said two ways.** A word spelt alike but said differently (*live*, *read*, *close*, *record*) gets one spelling, from the American pronunciation closest to the British one.
11. **Names.** A capitalised word inside a sentence is left alone if it is also in use as a name (*Bill*, *Rose*, *Mark*). At the start of a sentence it is respelt. Words not in the dictionary are never changed.
12. **Loan words and anything the rules cannot place** (854 of the 49,467 words) are left unchanged rather than guessed at. The guidance italicises loan words; plain text cannot, so they are simply kept.

### Measured agreement

Measured on the committed dictionary, word by word, against the guidance and the Society's lists.

| Checked against | Words | Agreement |
| --- | --- | --- |
| Annex C sample passages (pp. 18-19): seven song lines and quips, and the Gettysburg Address | 351 | 346, **98.6%** |
| Single-word examples in the rules, sections A to F and Annexes A, B, D | 177 | 172, **97.2%** |
| Annex C table of common words | 215 | 208, **96.7%** (202, 94.0%, without the six listed entries above) |
| The Society's word lists (1,000 and 3,000 to 4,000 most common words), used for measurement only | 3,577 | 3,302, **92.3%** |

The first two are run as tests ([`test/ess.test.js`](test/ess.test.js)). In the passages the five differences are all in the Gettysburg Address: *livs* for *lives* and *livving* for *living* (the guidance prints *lives* and *living* beside its own *liv*), *doo* for *do*, *nevver* for *never*, and *onnored* for *onored*. One word of the 351, *government*, is right because of the listed entry.

Against the word lists, 802 of the 983 words the Society respells come out identically, and 94 of the 2,594 it leaves alone are changed here. The 275 differences fall into these groups:

- **Doubling only** (113): the lists do not double after every short stressed vowel (*camera*, *chemical*, *develop*, *education* stay, where the rule gives *cammera*, *chemmical*, *devellop*, *edducation*), and they sometimes keep `ll` (*actually*, where the rule gives *actualy*).
- **Apostrophe or hyphen only** (22): *constitu'tion*, *muse-um*, *bom'* in the lists; *'our*, *h'art* here.
- **`s`, `ss` or `z` only** (5).
- **Other** (135): words where the lists make a choice the rules do not settle (*again*, *against*, *almost*, *most* and *never* are unchanged in the lists but irregular by the rules), words said differently in the dictionaries used here (*schedule*, *restaurant*), and plain engine errors.

No word was added to the dictionary to raise these figures other than the six Annex C entries named above.

### Rough edges in ESS mode

- Doubling is applied more thoroughly than the author applies it, as the figures above show.
- *do* becomes *doo*, *most* *moast* and *again* *agen*; the lists leave them alone without the guidance listing them as exceptions.
- The British dictionary marks some words with the vowel of *lot* where the rules expect the vowel of *more*, giving *glorry* and *storrage*.
- A word with two pronunciations has one spelling (*live* is always *liv*, *use* always *uess*, *close* always *cloass*).
- Words outside the dictionary, including most names and rare words, are left in traditional spelling even if TSR would change them.

## How it works

1. **Dictionaries.** [`scripts/build-dict.mjs`](scripts/build-dict.mjs) builds one word list per accent, `public/dict-uk.txt` and `public/dict-us.txt`, with one `word<TAB>respelling` per line. For each word it takes a pronunciation, lines the letters up with the sounds ([`scripts/align.mjs`](scripts/align.mjs)) and spells the sounds with the scheme.
   - US pronunciations come from the CMU Pronouncing Dictionary.
   - UK pronunciations come from Britfone where it has the word (15,086 words). For the rest, [`src/lib/british.js`](src/lib/british.js) converts the American pronunciation: r is dropped unless a vowel follows and the vowel before it adjusted (*car*, *north*, *near*, *square*, *letter*); the *bath* words get the vowel of *father*; *lot* and *father* are told apart; *tune*, *duty* and *new* keep their y-sound; *hurry* gets the vowel of *cup*; and *-ile* rhymes with *mile*.
   - Inflections the page can work out from a shorter entry (*walked* from *walk*) are left out of the files.

   | File | Words covered | Entries stored | Size | Gzipped |
   | --- | --- | --- | --- | --- |
   | `dict-uk.txt` | 53,324 | 32,266 | 508 kB | 187 kB |
   | `dict-us.txt` | 52,634 | 31,557 | 491 kB | 180 kB |

   The page fetches only the file it needs; the others are fetched if and when you switch.
   - ESS mode has its own file. [`scripts/build-ess.mjs`](scripts/build-ess.mjs) runs the TSR rules ([`src/lib/tsr.js`](src/lib/tsr.js), [`scripts/ess-words.mjs`](scripts/ess-words.mjs)) over the same words and stores only those that change: `public/dict-ess.txt`, 15,537 entries, 307 kB, 91 kB gzipped. At run time [`src/lib/ess.js`](src/lib/ess.js) looks words up and leaves everything else alone; it does not guess.
2. **Unknown words.** [`src/lib/fallback.js`](src/lib/fallback.js) holds letter-to-sound rules (silent *k* in *kn*, "magic e", *-tion* and so on) that guess a pronunciation for names and invented words. In UK mode the guess goes through the same American-to-British conversion. Before guessing, the converter tries taking an ending (*-s*, *-ed*, *-ing*, *-ly*, *-ness*, *-less*, *-ful*, *-ment*, *-er*, *-est*) off the word to find a known one.
3. **Text.** [`src/lib/convert.js`](src/lib/convert.js) finds the words in the text, respells each one, and restores the capitals (lower case, Title Case, ALL CAPITALS). Punctuation, spacing, line breaks and numbers pass through untouched. Hyphenated words are respelt part by part. Words in capitals that are not in the dictionary (*BBC*, *NASA*), mixed-case names (*McDonald*) and words with accents are left as they are.
4. **Page.** [`src/App.jsx`](src/App.jsx) is a small React app: two panes, the Simple / ESS and UK / US switches (both remembered in the browser's local storage), a copy button and some examples. It loads nothing from other sites.

## Development

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev         # development server on http://localhost:5173/english-language-fixer/
npm test            # unit tests (Vitest)
npm run build       # production build in dist/
npm run preview     # serve the production build locally
npm run build:dict  # regenerate public/dict-uk.txt and public/dict-us.txt
npm run build:ess   # regenerate public/dict-ess.txt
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
