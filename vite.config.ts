import { createServer, defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import fs from 'node:fs'
import path from 'node:path'
import { SITE, PAGES, HOLIDAY_HAT, type PageLang } from './seo.config'
import { SEO_PAGES, type SeoPage, type Block } from './seo-pages'
import { LEGAL } from './legal'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const ld = (o: object) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`
const ORG = { '@type': 'Organization', name: 'iomys', url: SITE, email: 'iomysagency@gmail.com', sameAs: ['https://www.instagram.com/rostergyms/'], address: { '@type': 'PostalAddress', addressLocality: 'Скопје', addressCountry: 'MK' } }
const FONTS = 'https://fonts.googleapis.com/css2?family=Manrope:wght@500..800&family=Inter:wght@400;500;600&display=swap'

/** What the home page is, for search engines: the software, its price in North Macedonia and who runs it. */
function homeData(l: PageLang): string {
  const P = PAGES[l]
  const app: Record<string, unknown> = { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Roster', url: SITE + P.path, description: P.desc,
    applicationCategory: 'BusinessApplication', applicationSubCategory: l === 'en' ? 'Gym management software' : l === 'hr' ? 'Softver za teretane' : 'Софтвер за теретани',
    operatingSystem: 'Web, Windows, macOS, Android, iOS', inLanguage: l, publisher: ORG }
  if (l === 'mk') app.offers = { '@type': 'AggregateOffer', priceCurrency: 'MKD', lowPrice: 1190, highPrice: 1990, offerCount: 2, description: 'Првиот месец бесплатно' }
  return ld(app)
}

/** One page of its own, as plain HTML: header, text, the offer, links to the others. */
function seoPage(pg: SeoPage): string {
  const url = SITE + pg.path
  const block = (b: Block): string => {
    if ('faq' in b) return `<section class="faq">${b.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`
    if ('tiers' in b) return `<section><span class="free">Првиот месец бесплатно</span><div class="tiers">${b.tiers.map(([n, w, p, was], i) => `<div class="tier${i === 1 ? ' hot' : ''}">${i === 1 || was ? `<div class="tags">${i === 1 ? '<span class="tag hot">★ Популарно</span>' : ''}${was ? '<span class="tag xmas">Божиќна цена до 6 јануари</span>' : ''}</div>` : ''}<h3>${esc(n)}</h3><div class="who">${esc(w)}</div><div class="price">${esc(p)}${/ден/.test(p) ? ' <small>месечно</small>' : ''}</div>${was ? `<div class="was"><s><span class="sr">Претходна цена: </span>${esc(was)}</s><span class="off">−20%</span></div>` : ''}</div>`).join('')}</div><p>${esc(b.note)}</p><h2>Во секој пакет</h2><ul class="ticks">${b.incl.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`
    return `<section><h2>${esc(b.h2)}</h2>${(b.p ?? []).map((x) => `<p>${esc(x)}</p>`).join('')}${b.ticks ? `<ul class="ticks">${b.ticks.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${b.img ? `<figure${b.img.phone ? ' class="phone"' : ''}><img src="${b.img.src}" alt="${esc(b.img.alt)}" loading="lazy" decoding="async"><figcaption>${esc(b.img.alt)}. Вистински екран од демо-теретана со измислени членови.</figcaption></figure>` : ''}</section>`
  }
  const faq = pg.blocks.flatMap((b) => ('faq' in b ? b.faq : []))
  const data = [
    ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Roster', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: pg.h1, item: url }] }),
    faq.length ? ld({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) : '',
    pg.path === '/ceni/' ? ld({ '@context': 'https://schema.org', '@type': 'Product', name: 'Roster', description: pg.desc, brand: { '@type': 'Brand', name: 'Roster' },
      offers: [['Старт', 1190], ['Стандард', 1990]].map(([n, p]) => ({ '@type': 'Offer', name: n, price: p, priceCurrency: 'MKD', url, availability: 'https://schema.org/InStock' })) }) : '',
  ].join('\n')
  const others = SEO_PAGES.filter((x) => x.path !== pg.path)
  return `<!doctype html>
<html lang="mk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pg.title)}</title>
<meta name="description" content="${esc(pg.desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(pg.title)}">
<meta property="og:description" content="${esc(pg.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="mk_MK">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Roster">
<meta name="theme-color" content="#111315">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script>try{document.documentElement.dataset.theme=localStorage.getItem("roster.site.theme")||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark")}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}" media="print" onload="this.media='all'">
<link rel="stylesheet" href="/strani.css">
${data}
</head>
<body>
<header class="top"><a class="brand" href="/"><span class="brand-ic"><img src="/favicon.svg" alt="" width="32" height="32">${HOLIDAY_HAT ? '<img class="hat" src="/santa-hat.svg" alt="" width="29" height="26">' : ''}</span>Roster</a>
<nav aria-label="Страници">${SEO_PAGES.map((x) => `<a href="${x.path}"${x.path === pg.path ? ' aria-current="page"' : ''}>${esc(x.nav)}</a>`).join('')}</nav>
<a class="btn sm" href="/#kontakt">Закажи средба</a></header>
<main>
<p class="crumbs"><a href="/">Roster</a> › ${esc(pg.h1)}</p>
<h1>${esc(pg.h1)}</h1>
<p class="lead">${esc(pg.lead)}</p>
${pg.blocks.map(block).join('\n')}
<aside class="cta"><h2>Пробајте го Roster бесплатно</h2><p>Првиот месец е бесплатен, без картичка и без обврска. Закажете средба од 15 минути во вашата теретана, или пишете ни на <a class="mail" href="mailto:iomysagency@gmail.com">iomysagency@gmail.com</a>.</p><a class="btn" href="/#kontakt">Закажи бесплатна средба</a></aside>
<nav class="more" aria-label="Повеќе за Roster"><a href="/">Roster<span>Софтвер за теретани со фискална каса</span></a>${others.map((x) => `<a href="${x.path}">${esc(x.h1)}<span>${esc(x.desc.split(':')[0])}</span></a>`).join('')}</nav>
</main>
<footer class="foot"><span>© 2026 iomys · Направено во Македонија</span><span><a href="mailto:iomysagency@gmail.com">iomysagency@gmail.com</a> · <a href="https://www.instagram.com/rostergyms/" rel="noopener">Instagram @rostergyms</a></span></footer>
</body>
</html>
`
}

/** Privacy policy or terms of use as a page of its own, in one language. */
function legalPage(l: 'mk' | 'en' | 'hr', kind: 'privacy' | 'terms'): string {
  const L = LEGAL[l], u = L.ui, url = SITE + L.paths[kind]
  const sec = (h: string, ps: string[], tag = 'h2') => `<section><${tag}>${esc(h)}</${tag}>${ps.map((x) => `<p>${esc(x)}</p>`).join('')}</section>`
  const doc = kind === 'privacy' ? L.privacy : L.terms
  const body = kind === 'privacy'
    ? sec(L.site[0], L.site[1]) + `<h2 class="legal-part">${esc(u.appH)}</h2>` + doc.secs.map(([h, ps]) => sec(h, ps, 'h3')).join('')
    : doc.secs.map(([h, ps]) => sec(h, ps)).join('') + `<h2 class="legal-part">${esc(L.dpa.title)}</h2>` + L.dpa.secs.map(([h, ps]) => sec(h, ps, 'h3')).join('')
  const alt = (['mk', 'en', 'hr'] as const).map((x) => `<link rel="alternate" hreflang="${x}" href="${SITE}${LEGAL[x].paths[kind]}">`).join('\n')
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)} · Roster</title>
<meta name="description" content="${esc(kind === 'privacy' ? u.privIntro : u.termsIntro)}">
<link rel="canonical" href="${url}">
${alt}
<meta name="theme-color" content="#111315">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script>try{document.documentElement.dataset.theme=localStorage.getItem("roster.site.theme")||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark")}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}" media="print" onload="this.media='all'">
<link rel="stylesheet" href="/strani.css">
</head>
<body class="legal">
<header class="top"><a class="brand" href="${L.paths.home}"><span class="brand-ic"><img src="/favicon.svg" alt="" width="32" height="32">${HOLIDAY_HAT ? '<img class="hat" src="/santa-hat.svg" alt="" width="29" height="26">' : ''}</span>Roster</a>
<nav aria-label="${esc(u.privacy)} · ${esc(u.terms)}"><a href="${L.paths.privacy}"${kind === 'privacy' ? ' aria-current="page"' : ''}>${esc(u.privacy)}</a><a href="${L.paths.terms}"${kind === 'terms' ? ' aria-current="page"' : ''}>${esc(u.terms)}</a></nav>
<a class="btn sm" href="${L.paths.home}">${esc(u.home)}</a></header>
<main>
<p class="crumbs"><a href="${L.paths.home}">Roster</a> › ${esc(doc.title)}</p>
<h1>${esc(doc.title)}</h1>
<p class="updated">${esc(u.updated)}</p>
<p class="lead">${esc(kind === 'privacy' ? u.privIntro : u.termsIntro)}</p>
${body}
<p class="updated">${esc(u.contact)}</p>
</main>
<footer class="foot"><span>© 2026 iomys</span><span><a href="${L.paths.privacy}">${esc(u.privacy)}</a> · <a href="${L.paths.terms}">${esc(u.terms)}</a> · <a href="mailto:iomysagency@gmail.com">iomysagency@gmail.com</a> · <a href="https://www.instagram.com/rostergyms/" rel="noopener">Instagram @rostergyms</a></span></footer>
</body>
</html>
`
}

/** One index.html per language: its own <html lang>, title, description, canonical address and links to the others. */
function languagePages(): Plugin {
  return {
    name: 'language-pages',
    apply: 'build',
    async closeBundle() {
      const out = path.resolve('dist')
      const base = fs.readFileSync(path.join(out, 'index.html'), 'utf8')
      // the home page as HTML: search engines read the headings and text without running JavaScript
      const vs = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', configFile: false, plugins: [react()] })
      const { renderToString } = await import('react-dom/server')
      const { createElement } = await import('react')
      const App = (await vs.ssrLoadModule('/src/App.tsx')).default
      const ssr = (l: PageLang) => renderToString(createElement(App, { ssrLang: l }))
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
          .replace('<div id="root"></div>', `<div id="root">${ssr(l)}</div>`)
          .replace('</head>', `${homeData(l)}\n<link rel="canonical" href="${SITE}${P.path}">\n${alternates}\n<meta property="og:url" content="${SITE}${P.path}">\n<meta property="og:locale" content="${P.locale}">\n<meta property="og:type" content="website">\n</head>`)
        const dir = path.join(out, P.path)
        fs.mkdirSync(dir, { recursive: true })
        fs.writeFileSync(path.join(dir, 'index.html'), html)
      }
      for (const pg of SEO_PAGES) {
        const dir = path.join(out, pg.path)
        fs.mkdirSync(dir, { recursive: true })
        fs.writeFileSync(path.join(dir, 'index.html'), seoPage(pg))
      }
      for (const l of ['mk', 'en', 'hr'] as const) for (const k of ['privacy', 'terms'] as const) {
        const dir = path.join(out, LEGAL[l].paths[k])
        fs.mkdirSync(dir, { recursive: true })
        fs.writeFileSync(path.join(dir, 'index.html'), legalPage(l, k))
      }
      const today = new Date().toISOString().slice(0, 10)
      const urls = langs.map((l) => `  <url>\n    <loc>${SITE}${PAGES[l].path}</loc>\n    <lastmod>${today}</lastmod>\n${langs.map((a) => `    <xhtml:link rel="alternate" hreflang="${a}" href="${SITE}${PAGES[a].path}"/>`).join('\n')}\n  </url>`).join('\n')
      const own = [...SEO_PAGES.map((pg) => pg.path), ...(['mk', 'en', 'hr'] as const).flatMap((l) => [LEGAL[l].paths.privacy, LEGAL[l].paths.terms])].map((pth) => `  <url>\n    <loc>${SITE}${pth}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n')
      fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n${own}\n</urlset>\n`)
      await vs.close()
      fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
    },
  }
}

// `npm run build` makes the website (/, /hr/, /en/); `npm run build:single` makes one HTML file (for a preview link).
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [languagePages()])],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist', chunkSizeWarningLimit: 1500 },
}))
