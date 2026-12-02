import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Supports local dev ("/"), custom VITE_BASE_PATH, or GitHub Pages project base paths
const base = process.env.VITE_BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [react()],
});
