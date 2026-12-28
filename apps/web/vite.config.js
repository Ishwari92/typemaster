import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  envDir: '../..', // .env lives in the project root
  plugins: [react(), tailwindcss()],
});
