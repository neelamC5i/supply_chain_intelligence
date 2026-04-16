import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/risk-scores': 'http://127.0.0.1:8000',
      '/bom': 'http://127.0.0.1:8000',
      '/swarm-events': 'http://127.0.0.1:8000',
      '/deploy-swarm': 'http://127.0.0.1:8000',
      '/forecast': 'http://127.0.0.1:8000',
      '/sourcing': 'http://127.0.0.1:8000',
      '/trigger-shock': 'http://127.0.0.1:8000',
      '/executive-briefing': 'http://127.0.0.1:8000'
    }
  }
});
