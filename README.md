# English Language Fixer

A React-based web application for converting and fixing English language text in real-time.

## Features

- **Two-Box Interface**: Input text on the left, see converted output on the right
- **Real-Time Conversion**: Text is converted instantly as you type using React state management
- **Responsive Design**: Works on both desktop and mobile devices
- **Clean UI**: Modern, user-friendly interface with smooth animations

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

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

- **React** - UI library for building the interface
- **Vite** - Fast build tool and development server
- **CSS3** - Styling with modern features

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

## Future Enhancements

The current implementation uses a simple uppercase conversion as a placeholder. Future versions will include:
- Actual language fixing algorithms
- Grammar correction
- Spell checking
- Multiple language support
- API integration for advanced language processing

## Based on 
This article https://www.spellingsociety.org/irregularities-of-english-spelling#/page/1
