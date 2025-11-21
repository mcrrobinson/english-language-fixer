import { useState } from 'react'
import './App.css'

function App() {
  const [inputText, setInputText] = useState('')
  const [outputText, setOutputText] = useState('')

  // Simple conversion function - for now just converts to uppercase as placeholder
  // This will be replaced with actual language fixing logic later
  const handleInputChange = (e) => {
    const text = e.target.value
    setInputText(text)
    // Real-time conversion - for now just uppercase as placeholder
    setOutputText(text.toUpperCase())
  }

  return (
    <div className="app">
      <h1>English Language Fixer</h1>
      <div className="converter-container">
        <div className="text-box-container">
          <label htmlFor="input-text">Input Text</label>
          <textarea
            id="input-text"
            className="text-box"
            placeholder="Enter text here..."
            value={inputText}
            onChange={handleInputChange}
          />
        </div>
        <div className="arrow">→</div>
        <div className="text-box-container">
          <label htmlFor="output-text">Converted Text</label>
          <textarea
            id="output-text"
            className="text-box"
            placeholder="Converted text will appear here..."
            value={outputText}
            readOnly
          />
        </div>
      </div>
    </div>
  )
}

export default App
