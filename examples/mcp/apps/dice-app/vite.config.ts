import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Hosts render the View from one HTML string, so scripts and styles are inlined into dist/mcp-app.html.
export default defineConfig({
  plugins: [viteSingleFile()],
  build: { rollupOptions: { input: 'mcp-app.html' }, outDir: 'dist', emptyOutDir: true },
});
