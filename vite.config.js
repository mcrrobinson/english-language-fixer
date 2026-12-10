import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // served from https://mcrrobinson.github.io/english-language-fixer/
  base: '/english-language-fixer/',
  plugins: [react()],
  test: {
    include: ['test/**/*.test.js'],
  },
})
