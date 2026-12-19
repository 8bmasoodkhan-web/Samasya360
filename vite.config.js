import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// `npm run dev` = live-reload on :5173, forwarding data requests to the server on :3000
export default defineConfig({
  plugins: [react()],
  server: { host: true, proxy: { '/api': 'http://localhost:3000', '/uploads': 'http://localhost:3000' } },
});
