import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Base is set for GitHub Pages project sites (e.g. user.github.io/safal-portfolio/).
// Override with `VITE_BASE=/` for root deploys or local preview if needed.
export default defineConfig({
  base: process.env.VITE_BASE ?? '/safal-portfolio/',
  plugins: [react()],
})
