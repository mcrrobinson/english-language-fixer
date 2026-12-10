# English Language Fixer

A React-based web application for converting and fixing English language text in real-time.

It was started in late 2025 with the aim of fixing irregular English spellings, based on the article linked below. Only the interface was built: the output box currently shows the input converted to upper case as a placeholder, and no spelling or grammar logic exists yet.

## Features

- **Two-Box Interface**: Input text on the left, see converted output on the right
- **Real-Time Conversion**: The output updates as you type, using React state (placeholder upper-case conversion only)
- **Responsive layout**: The two boxes stack on narrow screens

## How it works

All of the logic is in `src/App.jsx`. The input box's change handler stores the text and sets the output:

```jsx
const handleInputChange = (e) => {
  const text = e.target.value
  setInputText(text)
  // Real-time conversion - for now just uppercase as placeholder
  setOutputText(text.toUpperCase())
}
```

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+ (required by Vite 7)
- npm

### Installation

1. Clone the repository:
```bash
git clone https://github.com/mcrrobinson/english-language-fixer.git
cd english-language-fixer
```

2. Install dependencies:
```bash
npm install
```

### Running the Application

#### Development Mode
```bash
npm run dev
```
Then open your browser to `http://localhost:5173`

#### Build for Production
```bash
npm run build
```

#### Preview Production Build
```bash
npm run preview
```

## Technology Stack

- **React 19** - UI library for building the interface
- **Vite 7** - Build tool and development server
- **CSS** - Styling

## Project Structure

```
english-language-fixer/
├── src/
│   ├── App.jsx          # Main application component
│   ├── App.css          # Application styles
│   ├── main.jsx         # React entry point
│   └── index.css        # Global styles
├── index.html           # HTML entry point
├── vite.config.js       # Vite configuration
└── package.json         # Project dependencies
```

## Based on
This article https://www.spellingsociety.org/irregularities-of-english-spelling#/page/1

## Status

Archived in 2026. Only the placeholder interface was built; the planned language fixing (spelling and grammar correction) was never implemented.
