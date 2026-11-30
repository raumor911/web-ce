import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from "vite-tsconfig-paths";

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  server: {
    proxy: {
      '/blog-admin': {
        target: 'https://creativosespacios.mx',
        changeOrigin: true,
      },
    },
  },
  build: {
    target: 'es2015',
    sourcemap: 'hidden',
  },
  plugins: [
    react({
      babel: {
        // react-dev-locator solo sirve al inspector del IDE en desarrollo. En build
        // inyectaba atributos trae-inspector-* (con la ruta local del equipo) en el
        // HTML prerenderizado que leen buscadores y agentes de IA.
        plugins: command === 'serve' ? ['react-dev-locator'] : [],
      },
    }),
    tsconfigPaths(),
  ],
}))
