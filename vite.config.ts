import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],

  // For GitHub Pages deployment
  // Change to '/repo-name/' if deploying to a project page (username.github.io/repo-name)
  // Keep as '/' if deploying to a user/organization page (username.github.io)
  base: '/rps_tactics/dist/',

  build: {
    // Target modern browsers
    target: 'ES2020',

    // Output directory
    outDir: 'dist',

    // Enable source maps for debugging
    sourcemap: true,

    // Optimize chunks
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
        },
      },
    },
  },
});
