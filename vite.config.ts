import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');

  return {
    // En caso de que uses Vite detrás de proxy / Cloudflare
    server: {
      port: 3000,              // o Number(env.VITE_PORT) si luego quieres parametrizar
      host: '0.0.0.0',
      strictPort: true,
      // Vite bloqueará cualquier host que no esté en esta lista
      allowedHosts: [
        'desarrollo.lafavoritarifas.com',
        'dev.lafavoritarifas.com',
        'lafavoritarifas.com',
        'www.lafavoritarifas.com',
      ],
    },

    plugins: [react()],

    // Expones las claves que ya estás usando en tu código
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },

    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
  };
});
