// The site in three languages, each at its own address, so search engines can find and show the right one:
//   /     Macedonian      /hr/   Croatian      /en/   English
// `npm run build` writes /hr/index.html and /en/index.html with their own title, description and language,
// plus links between the three (hreflang), sitemap.xml and robots.txt.
export const SITE = 'https://rosterforgyms.com'
/** The holidays: the Roster logo wears a Santa hat, on the home page and on every other page. Turned off by hand when David says so. */
export const HOLIDAY_HAT = true

export const PAGES = {
  mk: {
    path: '/', locale: 'mk_MK',
    title: 'Roster: софтвер за теретани со фискална каса',
    desc: 'Roster: софтвер за теретани со фискална каса. Членови, QR влез, ормари, наплата и фискални сметки на едно место. Првиот месец бесплатно.',
    og: 'Членови, QR влез, ормари, наплата и фискални сметки на едно место. Првиот месец бесплатно.',
  },
  hr: {
    path: '/hr/', locale: 'hr_HR',
    title: 'Roster: softver za teretane s fiskalizacijom',
    desc: 'Roster: softver za teretane s fiskalizacijom. Članovi, QR ulaz, ormarići, naplata i fiskalni računi na jednom mjestu, bez fiskalne blagajne. Prvi mjesec besplatno.',
    og: 'Članovi, QR ulaz, ormarići, naplata i fiskalni računi na jednom mjestu. Prvi mjesec besplatno.',
  },
  en: {
    path: '/en/', locale: 'en_US',
    title: 'Roster: gym software with autopay',
    desc: 'Roster: gym management software. Members, QR check-in, lockers, autopay by card and sales tax in one place. The first month is free.',
    og: 'Members, QR check-in, lockers, autopay and sales tax in one place. The first month is free.',
  },
} as const
export type PageLang = keyof typeof PAGES
