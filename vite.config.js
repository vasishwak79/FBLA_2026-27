import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { assistantApiPlugin } from './server/assistantApi.js';

export default defineConfig(({ mode }) => {
  // The '' prefix loads every variable in .env files, including GEMINI_API_KEY.
  // Only this server-side config sees it; the browser bundle only ever gets
  // variables that start with VITE_.
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), assistantApiPlugin(env)],
    server: {
      port: 5173,
    },
  };
});
