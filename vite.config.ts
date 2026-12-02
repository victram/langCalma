import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' para que el index.html empaquetado cargue sus recursos con file://
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173, strictPort: true },
  build: { outDir: 'dist', emptyOutDir: true },
});
