import { useEffect, useMemo, useRef, useState } from 'react'
import { convert, parseDictionary } from './lib/convert.js'
import './App.css'

const EXAMPLES = [
  'Should English Spelling be Changed',
  'Though the rough cough and hiccough plough me through, I ought to cross the lough.',
  'A knight and a colonel rowed two women to an island; enough people thought it strange.',
  'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.',
  'The quick brown fox jumps over the lazy dog.',
]

const SOCIETY = 'https://www.spellingsociety.org/irregularities-of-english-spelling'
const REPO = 'https://github.com/mcrrobinson/english-language-fixer'

const ACCENTS = [
  ['uk', 'UK English'],
  ['us', 'US English'],
]
const ACCENT_KEY = 'english-language-fixer:accent'

function savedAccent() {
  try {
    return localStorage.getItem(ACCENT_KEY) === 'us' ? 'us' : 'uk'
  } catch {
    return 'uk' // storage can be blocked
  }
}

function App() {
  const [input, setInput] = useState(EXAMPLES[0])
  const [accent, setAccent] = useState(savedAccent)
  // the dictionary that is ready to use, with the accent it belongs to
  const [loaded, setLoaded] = useState(null)
  const [failed, setFailed] = useState(false)
  const [copied, setCopied] = useState(false)
  const cache = useRef(new Map())

  // only the chosen accent's dictionary is fetched; the other waits until asked for
  useEffect(() => {
    let cancelled = false
    const ready = cache.current.get(accent)
    if (ready) {
      setLoaded({ accent, dict: ready })
      return undefined
    }
    setFailed(false)
    fetch(`${import.meta.env.BASE_URL}dict-${accent}.txt`)
      .then((res) => {
        if (!res.ok) throw new Error(`dictionary: ${res.status}`)
        return res.text()
      })
      .then((text) => {
        const dict = parseDictionary(text)
        cache.current.set(accent, dict)
        if (!cancelled) setLoaded({ accent, dict })
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [accent])

  const chooseAccent = (value) => {
    setAccent(value)
    try {
      localStorage.setItem(ACCENT_KEY, value)
    } catch {
      // not remembered, but still works
    }
  }

  const dict = loaded && loaded.accent === accent ? loaded.dict : null
  const output = useMemo(() => (dict ? convert(input, dict, accent) : ''), [input, dict, accent])

  useEffect(() => {
    if (!copied) return undefined
    const timer = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output)
    } catch {
      // older browsers, or no clipboard permission
      const box = document.getElementById('output-text')
      box.select()
      document.execCommand('copy')
    }
    setCopied(true)
  }

  let placeholder = 'The respelt text appears here.'
  if (failed) placeholder = 'The word list could not be loaded. Please reload the page.'
  else if (!dict) placeholder = 'Loading the word list…'

  return (
    <div className="app">
      <header>
        <h1>English Language Fixer</h1>
        <p className="tagline">Tiep Inglish. Reed it the wae it sounds.</p>
        <fieldset className="accent">
          <legend>Pronunciation</legend>
          {ACCENTS.map(([value, label]) => (
            <label key={value}>
              <input
                type="radio"
                name="accent"
                value={value}
                checked={accent === value}
                onChange={() => chooseAccent(value)}
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
      </header>

      <main>
        <div className="panes">
          <section className="pane">
            <div className="pane-head">
              <label htmlFor="input-text">Traditional spelling</label>
              <button type="button" onClick={() => setInput('')} disabled={!input}>
                Clear
              </button>
            </div>
            <textarea
              id="input-text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type or paste some English here…"
              spellCheck="true"
              autoFocus
            />
          </section>

          <section className="pane">
            <div className="pane-head">
              <label htmlFor="output-text">Fixed spelling</label>
              <button type="button" onClick={copy} disabled={!output}>
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <textarea
              id="output-text"
              value={output}
              placeholder={placeholder}
              readOnly
              spellCheck="false"
              aria-live="polite"
            />
          </section>
        </div>

        <section className="examples" aria-label="Examples">
          <h2>Try an example</h2>
          <ul>
            {EXAMPLES.map((text) => (
              <li key={text}>
                <button type="button" onClick={() => setInput(text)}>
                  {text}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="about">
          <h2>What is this?</h2>
          <p>
            English has about 44 sounds and some 185 ways of spelling them, which is why{' '}
            <em>though</em>, <em>through</em>, <em>rough</em> and <em>cough</em> do not rhyme. The{' '}
            <a href={SOCIETY}>English Spelling Society</a> has catalogued the irregularities and,
            since 1908, has discussed schemes for removing them.
          </p>
          <p>
            This page respells whatever you type with one such scheme: every sound is written one
            way, silent letters and doubled consonants go, and a handful of very common words (
            <em>the</em>, <em>be</em>, <em>of</em>, <em>to</em>…) stay as they are. Spelling by
            sound means choosing whose sounds: the UK setting follows southern British speech (
            <em>car</em> is <em>kaa</em>, <em>bath</em> is <em>baath</em>), the US setting
            General American (<em>kar</em>, <em>bath</em>). Everything happens in your browser;
            nothing you type is sent anywhere.
          </p>
          <p>
            The rules, the sound table and the sources are in the{' '}
            <a href={`${REPO}#readme`}>README</a>. Pronunciations come from the CMU Pronouncing
            Dictionary and Britfone, and the word selection from SCOWL (
            <a href={`${import.meta.env.BASE_URL}dict-licences.txt`}>licences</a>).
          </p>
        </section>
      </main>
    </div>
  )
}

export default App
