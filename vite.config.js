import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: { input: { site: 'index.html', admin: 'admin/index.html' } },
  },
  // During `npm run dev`, run `npm run dev:server` in a second terminal for the API and admin panel.
  server: { proxy: { '/api': 'http://localhost:3000', '/media': 'http://localhost:3000' } },
});
