import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import fs from 'node:fs'
import path from 'node:path'
import { SITE, PAGES, type PageLang } from './seo.config'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** One index.html per language: its own <html lang>, title, description, canonical address and links to the others. */
function languagePages(): Plugin {
  return {
    name: 'language-pages',
    apply: 'build',
    closeBundle() {
      const out = path.resolve('dist')
      const base = fs.readFileSync(path.join(out, 'index.html'), 'utf8')
      const langs = Object.keys(PAGES) as PageLang[]
      const alternates = langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}${PAGES[l].path}">`).join('\n')
        + `\n<link rel="alternate" hreflang="x-default" href="${SITE}/">`
      for (const l of langs) {
        const P = PAGES[l]
        let html = base
          .replace(/<html lang="[^"]*">/, `<html lang="${l}">`)
          .replace(/href="\/scan-(dark|light)\.webp"/g, (_m, th) => `href="/scan-${th}${P.path === '/' ? '' : '-' + l}.webp"`)
          .replace(/<title>[^<]*<\/title>/, `<title>${esc(P.title)}</title>`)
          .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(P.desc)}">`)
          .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(P.title)}">`)
          .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(P.og)}">`)
          .replace('</head>', `<link rel="canonical" href="${SITE}${P.path}">\n${alternates}\n<meta property="og:url" content="${SITE}${P.path}">\n<meta property="og:locale" content="${P.locale}">\n<meta property="og:type" content="website">\n</head>`)
        const dir = path.join(out, P.path)
        fs.mkdirSync(dir, { recursive: true })
        fs.writeFileSync(path.join(dir, 'index.html'), html)
      }
      const today = new Date().toISOString().slice(0, 10)
      const urls = langs.map((l) => `  <url>\n    <loc>${SITE}${PAGES[l].path}</loc>\n    <lastmod>${today}</lastmod>\n${langs.map((a) => `    <xhtml:link rel="alternate" hreflang="${a}" href="${SITE}${PAGES[a].path}"/>`).join('\n')}\n  </url>`).join('\n')
      fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`)
      fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
    },
  }
}

// `npm run build` makes the website (/, /hr/, /en/); `npm run build:single` makes one HTML file (for a preview link).
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [languagePages()])],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist', chunkSizeWarningLimit: 1500 },
}))
