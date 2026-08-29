import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/CrimeVisionAI/',
  plugins: [react()],
  server: {
    port: 5173,
    host: '0.0.0.0',
    proxy: {
      '/api': {
        target: 'https://crimevision-ai-final.onrender.com',
        changeOrigin: true,
        secure: false,
      }
    }
  }
});
