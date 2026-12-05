import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base './' + HashRouter: сайт работает из любой папки GitHub Pages (username.github.io/<repo>/)
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  optimizeDeps: { exclude: ['@electric-sql/pglite', 'pyodide'] },
  build: { chunkSizeWarningLimit: 2000, target: ['es2022', 'chrome100', 'safari15', 'firefox100'] },
});
