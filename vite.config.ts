import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: process.env.VITE_BASE || '/dervis-dikte/',
  server: { port: 5128, strictPort: true },
  preview: { port: 5128 },
  plugins: [react(), tailwindcss()],
});
