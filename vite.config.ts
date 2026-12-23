import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' — относительные пути, чтобы сборка работала на GitHub Pages
// под любым именем репозитория (https://<user>.github.io/<repo>/).
export default defineConfig({
  base: './',
  plugins: [react()],
  css: {
    modules: { localsConvention: 'camelCaseOnly' },
  },
});
