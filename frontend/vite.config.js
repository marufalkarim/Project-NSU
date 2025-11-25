import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// NOTE: base must be set to the GitHub repository name for Pages to properly serve assets
export default defineConfig({
  base: '/Project-NSU/',
  plugins: [react()]
})
