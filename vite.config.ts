import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Base path for GitHub Pages project site: https://titanl.github.io/MerryChristmas/
  // Change to '/' if you configure a custom domain.
  base: '/MerryChristmas/',
});
