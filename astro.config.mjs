import { defineConfig } from 'astro/config';

// Change `site` to your real domain; it is used for share-preview links.
export default defineConfig({
  site: 'https://favouruko.netlify.app',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory', assets: 'assets' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
