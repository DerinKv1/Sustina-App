import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig, loadEnv} from 'vite';
import { companySuggestions } from './server/companySuggestions.ts';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'GEMINI_');
  return {
    plugins: [
      react(),
      tailwindcss(),
      companySuggestions(
        process.env.GEMINI_API_KEY ?? env.GEMINI_API_KEY,
        process.env.GEMINI_MODEL ?? env.GEMINI_MODEL ?? 'gemini-flash-latest',
      ),
    ],
    resolve: {
      alias: {
        '@': import.meta.dirname + '/src',
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
