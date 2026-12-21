import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: { input: { site: 'index.html', admin: 'admin/index.html' } },
  },
  // Optional: run `php -S localhost:8000 -t public` in a second terminal to use
  // the chat and contact form during `npm run dev`.
  server: { proxy: { '/api': 'http://localhost:8000' } },
});
