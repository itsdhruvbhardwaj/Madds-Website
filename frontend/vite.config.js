import { defineConfig } from 'vite';
import tailwind from '@tailwindcss/vite';
import { contact } from '../backend/contact.mjs';

export default defineConfig({
  plugins: [
    tailwind(),
    {
      name: 'madds-contact-api',
      configureServer(server) {
        server.middlewares.use((request, response, next) => {
          if (request.url?.split('?')[0] === '/api/contact') return contact(request, response);
          next();
        });
      },
    },
  ],
  esbuild: { jsx: 'automatic' },
  build: { outDir: '../dist', emptyOutDir: true },
});
