import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const BENIGN_WS_ERRORS = new Set(['ECONNABORTED', 'ECONNRESET', 'EPIPE']);

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:5000',
        ws: true,
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('proxyReqWs', (_proxyReq, _req, socket) => {
            socket.on('error', (err) => {
              if (!BENIGN_WS_ERRORS.has(err?.code)) {
                console.error('[vite ws proxy]', err.message);
              }
            });
          });
          proxy.on('error', (err) => {
            if (!BENIGN_WS_ERRORS.has(err?.code)) {
              console.error('[vite proxy]', err.message);
            }
          });
        },
      },
    },
  },
});
