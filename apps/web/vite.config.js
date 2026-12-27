import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { serviceWorker } from './pwa/plugin.js';

export default defineConfig({
  plugins: [react(), tailwindcss(), serviceWorker()],
});
