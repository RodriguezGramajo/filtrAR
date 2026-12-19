import node from '@astrojs/node'
import { defineConfig } from 'astro/config'

// Astro 7 usa por defecto la compresión estilo JSX, que pega el texto con los enlaces.
export default defineConfig({
  compressHTML: true,
  // Las páginas se arman en cada pedido con las fichas de FICHAS_DIR.
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  // Todo dentro de dist/: el servidor no necesita node_modules.
  vite: { ssr: { noExternal: process.argv.includes('build') ? true : undefined } },
})
