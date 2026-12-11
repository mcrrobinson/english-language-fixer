// Worked examples quoted from "Traditional Spelling Revised: Complete
// Guidance" (Stephen Linstead, October 2023), published by the English
// Spelling Society at
// https://www.spellingsociety.org/uploaded_iesc/tsrcompleteguidanceoct23-misc.pdf
//
// They are short extracts used to check this project's implementation against
// the author's own transcriptions. The guidance is (c) Stephen Linstead 2023.

// Annex C, "Sample transcriptions": traditional spelling, then TSR as printed.
export const PASSAGES = [
  {
    source: 'Annex C, p. 18 (song lyric, US)',
    ts: 'In a cavern, in a canyon, excavating for a mine, lived a miner, forty-niner, and his daughter Clementine.',
    tsr: 'In a cavvern in a canyon, excavating for a mine, livd a miner, forty-niner and his daughter Clementine.',
  },
  {
    source: 'Annex C, p. 18 (song lyric, UK)',
    ts: 'A North Country maid down to London had strayed, although with her nature it did not agree.',
    tsr: 'A North Cuntry maid down to London had strayed, altho with her nature it did not agree.',
  },
  {
    source: 'Annex C, p. 18 (song lyric, Canada)',
    ts: 'With glowing hearts we see thee rise, the True North strong and free!',
    tsr: 'With gloing h’arts we see thee rise, the Troo North strong and free!',
  },
  {
    source: 'Annex C, p. 18 (song lyric, Australia)',
    ts: 'Once a jolly swagman camped by a billabong under the shade of a coolibah tree.',
    tsr: 'Once a jolly swagman camped by a billabong under the shade of a coolibah tree.',
  },
  {
    source: 'Annex C, p. 18 (song lyric, Ireland)',
    ts: 'There is not in this wide world a valley so sweet, as that vale in whose bosom the bright waters meet.',
    tsr: 'There is not in this wide world a valley so sweet, as that vale in whose buusom the bright wauters meet.',
  },
  {
    source: 'Annex C, p. 18 (quip)',
    ts: 'I refuse to join any club that would have me as a member.',
    tsr: 'I refuse to join any club that would have me as a member.',
  },
  {
    source: 'Annex C, p. 18 (quip)',
    ts: 'No man has a good enough memory to be a successful liar.',
    tsr: 'No man has a guud enuff memmory to be a successful lyar.',
  },
  {
    // the traditional text is the Gettysburg Address as abridged in the guidance
    source: 'Annex C, pp. 18-19 (Gettysburg Address)',
    ts:
      'Fourscore and seven years ago our fathers brought forth, on this continent, a new nation, ' +
      'conceived in liberty and dedicated to the proposition that all men are created equal. Now ' +
      'we are engaged in a great civil war, testing whether that nation, or any nation so conceived, ' +
      'and so dedicated, can long endure. We are met on a great battle-field in that war. We have ' +
      'come to dedicate a portion of that field, as a final resting place for those who here gave their ' +
      'lives, that that nation might live. It is altogether fitting and proper that we should do this, but ' +
      'in a larger sense we cannot dedicate, we cannot consecrate, we cannot hallow this ground. The ' +
      'brave men, living and dead, who struggled here, have consecrated it far above our poor power ' +
      'to add or detract. The world will little note, nor long remember, what we say here, but it can ' +
      'never forget what they did here. It is for us the living, rather, to be dedicated to the great ' +
      'task remaining before us that from these honored dead we take increased devotion to that cause ' +
      'for which they gave the last full measure of devotion - that we here highly resolve that these ' +
      'dead shall not have died in vain, that this nation, under God, shall have a new birth of freedom, ' +
      'and that government of the people, by the people, for the people, shall not perish from the ' +
      'earth.',
    tsr:
      'Fourscore and seven years ago our faathers brought forth, on this continent, a new nation, ' +
      'conceeved in libberty and deddicated to the propposition that all men are creäted equal. Now ' +
      'we are engaged in a grait civil war, testing whether that nation, or any nation so conceeved, ' +
      'and so deddicated, can long endure. We are met on a grait battle-feeld in that war. We have ' +
      'cum to deddicate a portion of that feeld, as a final resting place for those who here gave their ' +
      'lives, that that nation might liv. It is altogether fitting and propper that we should do this, but ' +
      'in a larger senss we cannot deddicate, we cannot consecrate, we cannot hallo this ground. The ' +
      'brave men, living and ded, who struggled here, have consecrated it far abuv our poor power ' +
      'to add or detract. The world will little note, nor long remember, what we say here, but it can ' +
      'never forget what they did here. It is for us the livving, rather, to be deddicated to the grait ' +
      'task remaining before us that from these onored ded we take increassed devotion to that cause ' +
      'for which they gave the last fuul mesure of devotion - that we here highly resolv that these ' +
      'ded shall not have died in vain, that this nation, under God, shall have a new birth of freedom, ' +
      'and that guvernment of the peeple, by the peeple, for the peeple, shall not perrish from the ' +
      'erth.',
  },
]

// Single words given as examples in the rules themselves (sections A to F and
// Annexes A and B), with the section each comes from.
export const RULE_EXAMPLES = [
  // respelt
  ['believe', 'beleev', 'A'], ['low', 'lo', 'A'], ['cough', 'coff', 'A'], ['bear', 'bair', 'A'],
  ['father', 'faather', 'A'], ['stood', 'stuud', 'A'], ['pudding', 'puuding', 'A'],
  ['arrest', 'arest', 'C2'], ['erroneous', 'eroneous', 'C2'], ['irreverent', 'irevverent', 'C2'],
  ['linger', 'lingger', 'C3'], ['longer', 'longger', 'C3'], ['language', 'langwage', 'C3'],
  ['flow', 'flo', 'C3'], ['slow', 'slo', 'C3'], ['flows', 'floes', 'C3'], ['slowed', 'sloed', 'C3'],
  ['soul', 'soal', 'C3'], ['disease', 'dizease', 'C3'], ['miserable', 'mizzerable', 'C3'],
  ['mystery', 'mistery', 'C3'], ['myth', 'mith', 'C3'], ['give', 'giv', 'C3'], ['gives', 'givs', 'C3'],
  ['foreign', 'forren', 'C3'], ['occupy', 'ockupy', 'C3'], ['labour', 'labor', 'C3'],
  ['saviour', 'savior', 'C3'], ['queue', 'kue', 'C3'],
  ['national', 'nassional', 'D3'], ['pleasure', 'plesure', 'D3'],
  ['banger', 'bangger', 'D4'], ['hanger', 'hangger', 'D4'], ['flange', 'flandge', 'D4'],
  ['wrong', 'rong', 'E'], ['gnash', 'nash', 'E'], ['hour', "'our", 'E'], ['write', "'rite", 'E'],
  ['committee', 'comittee', 'E'], ['accommodate', 'acommodate', 'E'],
  ['son', 'sunn', 'F'],
  ['liar', 'lyar', 'Annex A'], ['science', 'scyence', 'Annex A'], ['lion', 'lyon', 'Annex A'],
  ['triumph', 'tryumph', 'Annex A'], ['create', 'cre-ate', 'Annex A'], ['lenient', 'leni-ent', 'Annex A'],
  ['heroin', 'herro-in', 'Annex A'],
  ['parallel', 'parralel', 'Annex B'], ['color', 'cullor', 'Annex B'], ['show', 'sho', 'Annex B'],
  ['love', 'luv', 'Annex D'],
  // left alone
  ['pining', 'pining', 'C2'], ['winning', 'winning', 'C2'], ['limit', 'limit', 'C2'],
  ['serious', 'serious', 'C2'], ['boring', 'boring', 'C2'], ['during', 'during', 'C2'],
  ['unite', 'unite', 'C2'], ['ugly', 'ugly', 'C2'], ['fuel', 'fuel', 'C2'], ['monument', 'monument', 'C2'],
  ['natural', 'natural', 'C2'], ['boxing', 'boxing', 'C2'], ['sexual', 'sexual', 'C2'],
  ['around', 'around', 'C2'], ['arrogant', 'arrogant', 'C2'], ['irritation', 'irritation', 'C2'],
  ['algebra', 'algebra', 'C3'], ['allergy', 'allergy', 'C3'], ['always', 'always', 'C3'],
  ['also', 'also', 'C3'], ['small', 'small', 'C3'], ['called', 'called', 'C3'], ['falling', 'falling', 'C3'],
  ['balance', 'balance', 'C3'], ['guide', 'guide', 'C3'], ['badger', 'badger', 'C3'],
  ['lodger', 'lodger', 'C3'], ['fudge', 'fudge', 'C3'], ['gown', 'gown', 'C3'], ['missing', 'missing', 'C3'],
  ['miser', 'miser', 'C3'], ['consent', 'consent', 'C3'], ['persistent', 'persistent', 'C3'],
  ['homesick', 'homesick', 'C3'], ['ransack', 'ransack', 'C3'], ['bathe', 'bathe', 'C3'],
  ['brother', 'brother', 'C3'], ['bother', 'bother', 'C3'], ['beyond', 'beyond', 'C3'],
  ['lawyer', 'lawyer', 'C3'], ['dying', 'dying', 'C3'], ['fairy', 'fairy', 'C3'], ['fairies', 'fairies', 'C3'],
  ['stuff', 'stuff', 'C3'], ['sifted', 'sifted', 'C3'], ['finishes', 'finishes', 'C3'],
  ['school', 'school', 'C3'], ['about', 'about', 'C3'], ['intelligent', 'intelligent', 'C3'],
  ['common', 'common', 'C3'], ['upon', 'upon', 'C3'], ['accept', 'accept', 'C3'], ['access', 'access', 'C3'],
  ['famous', 'famous', 'C3'],
  ['ocean', 'ocean', 'D3'], ['facial', 'facial', 'D3'], ['special', 'special', 'D3'],
  ['official', 'official', 'D3'], ['musician', 'musician', 'D3'], ['suspicion', 'suspicion', 'D3'],
  ['spacious', 'spacious', 'D3'], ['precious', 'precious', 'D3'], ['passion', 'passion', 'D3'],
  ['mission', 'mission', 'D3'], ['partial', 'partial', 'D3'], ['patient', 'patient', 'D3'],
  ['nation', 'nation', 'D3'], ['ignition', 'ignition', 'D3'], ['lotion', 'lotion', 'D3'],
  ['solution', 'solution', 'D3'], ['invasion', 'invasion', 'D3'], ['explosion', 'explosion', 'D3'],
  ['confusion', 'confusion', 'D3'], ['casual', 'casual', 'D3'], ['apple', 'apple', 'D3'],
  ['table', 'table', 'D3'], ['noble', 'noble', 'D3'], ['nobble', 'nobble', 'D3'],
  ['alderman', 'alderman', 'D4'], ['talk', 'talk', 'D4'], ['walk', 'walk', 'D4'], ['alter', 'alter', 'D4'],
  ['alternative', 'alternative', 'D4'], ['danger', 'danger', 'D4'], ['angel', 'angel', 'D4'],
  ['taste', 'taste', 'D4'], ['waste', 'waste', 'D4'], ['core', 'core', 'D4'], ['before', 'before', 'D4'],
  ['foretell', 'foretell', 'D4'], ['sign', 'sign', 'D4'], ['assign', 'assign', 'D4'], ['find', 'find', 'D4'],
  ['kind', 'kind', 'D4'], ['mind', 'mind', 'D4'], ['bold', 'bold', 'D4'], ['folder', 'folder', 'D4'],
  ['folk', 'folk', 'D4'], ['yolk', 'yolk', 'D4'], ['could', 'could', 'D4'], ['mother', 'mother', 'D4'],
  ['another', 'another', 'D4'], ['smother', 'smother', 'D4'], ['war', 'war', 'D4'], ['warn', 'warn', 'D4'],
  ['warden', 'warden', 'D4'], ['word', 'word', 'D4'], ['work', 'work', 'D4'], ['worship', 'worship', 'D4'],
  ['worn', 'worn', 'D4'],
  ['theory', 'theory', 'Annex A'], ['bastion', 'bastion', 'Annex A'], ['helium', 'helium', 'Annex A'],
  ['join', 'join', 'Annex A'], ['going', 'going', 'Annex A'], ['usual', 'usual', 'Annex A'],
  ['ruin', 'ruin', 'Annex A'],
  ['exit', 'exit', 'Annex B'], ['adult', 'adult', 'Annex B'], ['surplus', 'surplus', 'Annex B'],
  ['clasp', 'clasp', 'Annex B'], ['daft', 'daft', 'Annex B'], ['chance', 'chance', 'Annex B'],
  ['bath', 'bath', 'Annex B'], ['staff', 'staff', 'Annex B'],
]

/** Split a passage into words, dropping the punctuation around them. */
export const wordsOf = (text) =>
  text
    .replaceAll('’', "'")
    .replaceAll('ä', '-a') // the guidance prints "creäted" for "cre-ated"
    .split(/\s+/)
    .map((w) => w.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, ''))
    .filter(Boolean)
