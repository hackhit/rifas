import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');

  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
      strictPort: true,
      allowedHosts: [
        'desarrollo.lafavoritarifas.com',
        'dev.lafavoritarifas.com',
        'lafavoritarifas.com',
        'www.lafavoritarifas.com',
        'la-favorita-fla.qiawcu.easypanel.host',
      ],
    },

    plugins: [react()],

    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },

    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },

    build: {
      chunkSizeWarningLimit: 1024,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('react')) return 'vendor-react';
              if (id.includes('react-dom')) return 'vendor-react-dom';
              if (id.includes('recharts')) return 'vendor-charts';
              if (id.includes('lucide-react')) return 'vendor-icons';
              if (id.includes('lodash')) return 'vendor-lodash';
              return 'vendor';
            }
          },
        },
      },
    },
  };
});
