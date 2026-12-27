import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function htmlMetadataPlugin(): Plugin {
  const siteTitle = process.env.VITE_HOSTING_MODE === 'legacy' && process.env.VITE_SITE_TITLE?.trim();
  const siteDescription = process.env.VITE_SITE_DESCRIPTION?.trim();

  return {
    name: 'deskoms-html-metadata',
    transformIndexHtml(html) {
      if (!siteTitle) return html;
      let next = html.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(siteTitle)}</title>`);
      if (siteDescription) {
        next = next.replace(
          '</head>',
          `  <meta name="description" content="${escapeHtml(siteDescription)}" />\n  </head>`,
        );
      }
      return next;
    },
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default defineConfig({
  define: process.env.VITE_HOSTING_MODE === 'legacy' ? {} : {
    'import.meta.env.VITE_HOSTING_MODE': JSON.stringify('shared'),
    'import.meta.env.VITE_DEPLOYMENT_ID': 'undefined',
    'import.meta.env.VITE_API_URL': 'undefined',
  },
  plugins: [react(), tailwindcss(), htmlMetadataPlugin()],
  build: {
    outDir: process.env.VITE_OUT_DIR || 'dist',
    emptyOutDir: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
  },
});
