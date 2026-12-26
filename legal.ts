// Privacy policy and terms of use for the website, in three languages. The app texts come from the app
// (src/components/Legal.tsx in the app repo); "site" covers this website (contact form, fonts, hosting).
// `npm run build` writes each as a page of its own: /privatnost/ /uslovi/, /en/privacy/ /en/terms/, /hr/privatnost/ /hr/uvjeti/.
type Sec = [string, string[]]
interface Doc { title: string; secs: Sec[] }
export interface LegalLang {
  ui: { appH: string; privIntro: string; termsIntro: string; updated: string; home: string; privacy: string; terms: string; contact: string }
  paths: { privacy: string; terms: string; home: string }
  site: Sec
  terms: Doc
  privacy: Doc
  dpa: Doc
}
export const LEGAL: Record<'mk' | 'en' | 'hr', LegalLang> = {
 "mk": {
  "ui": {
   "appH": "Апликацијата Roster",
   "privIntro": "Оваа политика објаснува кои лични податоци ги собира овој сајт и апликацијата Roster, зошто и колку долго. Истиот текст за апликацијата го гледаат и теретаните и членовите во самата апликација.",
   "termsIntro": "Овие услови важат за секоја теретана што користи Roster. Ги прифаќа сопственикот на теретаната при отворање сметка, а нивен дел е и Договорот за обработка на лични податоци подолу.",
   "updated": "Последна измена: 26 декември 2026",
   "home": "Назад кон Roster",
   "privacy": "Приватност",
   "terms": "Услови за користење",
   "contact": "Прашања: iomysagency@gmail.com"
  },
  "paths": {
   "privacy": "/privatnost/",
   "terms": "/uslovi/",
   "home": "/"
  },
  "site": [
   "Овој сајт",
   [
    "Кога ни пишувате преку формуларот „Бесплатна средба“, ги добиваме името, теретаната и градот, мејлот или телефонот и пораката што ќе ја напишете. Формуларот ги праќа преку услугата FormSubmit до нашиот мејл. Ги користиме само за да ви одговориме и да договориме средба, и не ги додаваме на листи за реклами. Ги чуваме додека разговараме за соработка, а ако не почнеме да соработуваме, најдолго 12 месеци.",
    "Сајтот нема колачиња, аналитика ни рекламни следачи. Во прелистувачот го памети само јазикот и темата што сте ги избрале.",
    "Фонтовите на сајтот се вчитуваат од Google Fonts, па Google ја гледа IP-адресата на вашиот уред. Сајтот е поставен на Render, кој како секој сервер води технички записи за пристап.",
    "За да побарате увид или бришење на она што ни сте го пратиле, пишете ни на iomysagency@gmail.com."
   ]
  ],
  "terms": {
   "title": "Услови за користење",
   "secs": [
    [
     "1. Кои сме",
     [
      "Roster е софтвер за водење теретани што го нуди iomys, Скопје („iomys“, „ние“). Контакт: iomysagency@gmail.com. Овие услови важат за секоја теретана што користи Roster („теретана“, „вие“) и за нејзините вработени."
     ]
    ],
    [
     "2. Што нуди Roster",
     [
      "Евиденција на членови, членарини и плаќања, влез и излез со QR-код, ормарчиња, затворање смена, фактури до фирми, форум, дигитален тренер, известувања и апликација за членовите. Функциите може да се менуваат и надградуваат."
     ]
    ],
    [
     "3. Сметки и шифри",
     [
      "Сопственикот на теретаната отвора сметка и ги додава вработените. Секој вработен има своја шифра и ја чува тајна. Сопственикот е одговорен за тоа кој има пристап и за дејствата направени со сметките на неговата теретана."
     ]
    ],
    [
     "4. Пробен период и претплата",
     [
      "Првите 30 дена се бесплатни. После тоа, Roster се користи со месечна или годишна претплата по цена договорена со iomys. Плаќањето е на жиро-сметка по фактура, во рокот наведен на фактурата.",
      "Ако претплатата не е платена, Roster преминува во режим „само за гледање“: податоците остануваат зачувани и видливи, но не може да се внесуваат нови. Со плаќањето, сè веднаш продолжува да работи."
     ]
    ],
    [
     "5. Вашите податоци",
     [
      "Податоците што ги внесувате (членови, плаќања, влезови и сл.) се ваши. Ние ги обработуваме само за да ви ја овозможиме услугата, според Договорот за обработка на лични податоци, кој е дел од овие услови.",
      "Сопственикот во секое време, без да нè прашува, може сам да ги симне сите податоци на теретаната во Excel-фајл (Поставки → „Извези ги сите податоци“). На барање ние ќе ви ги испратиме и ние. По прекин на соработката ги чуваме 90 дена за да можете да ги симнете или побарате, а потоа трајно ги бришеме."
     ]
    ],
    [
     "6. Дозволена употреба",
     [
      "Roster го користите само за водење на вашата теретана и во согласност со законите. Не е дозволено пробивање на заштитата, пристап до туѓи податоци, преплавување со барања, ниту препродавање на пристапот без договор со iomys."
     ]
    ],
    [
     "7. Што не е Roster",
     [
      "Roster не е фискален уред и не издава фискални сметки. Фискализацијата, даночните и сметководствените обврски на теретаната се одговорност на теретаната. Фактурите што ги прави Roster се помош: проверете ги со вашиот сметководител.",
      "Дигиталниот тренер дава општи совети за вежбање и исхрана. Тоа не е медицински совет и не заменува лекар, физиотерапевт или тренер во живо."
     ]
    ],
    [
     "8. Достапност",
     [
      "Се трудиме Roster да работи постојано и податоците редовно да се чуваат, но не можеме да гарантираме работа без никаков прекин (на пр. при одржување или прекин кај давателите на интернет-инфраструктура). За планирани прекини ќе ве известиме однапред кога е можно."
     ]
    ],
    [
     "9. Одговорност",
     [
      "Колку што дозволува законот, одговорноста на iomys за штета поврзана со Roster е ограничена на износот што теретаната го платила за Roster во последните 12 месеци. Не одговараме за изгубена добивка или индиректна штета, ниту за штета од погрешно внесени податоци или од злоупотреба на шифри на теретаната."
     ]
    ],
    [
     "10. Промени и прекин",
     [
      "Условите може да ги промениме. За поголеми промени ќе ве известиме во апликацијата најмалку 30 дена однапред; сопственикот ги прифаќа новите услови при следната најава.",
      "Можете да престанете да го користите Roster во секое време. Платената претплата важи до крајот на платениот период и не се враќа. Можеме да ја прекинеме услугата при сериозно кршење на овие услови.",
      "Ако iomys престане да го нуди Roster, ќе ве известиме писмено најмалку 3 месеци однапред. Во тој период Roster продолжува да работи нормално, можете да ги симнете сите податоци, а за платен период по датумот на престанок ви ги враќаме парите."
     ]
    ],
    [
     "11. Право и спорови",
     [
      "За овие услови важи правото на Република Северна Македонија. Споровите ги решаваме прво спогодбено, а ако не успее, надлежен е судот во Скопје."
     ]
    ]
   ]
  },
  "privacy": {
   "title": "Политика за приватност",
   "secs": [
    [
     "Кој е одговорен",
     [
      "За податоците на членовите и вработените одговорна е теретаната (контролор). iomys, Скопје ги обработува во нејзино име, како обработувач, за да работи Roster. Контакт за приватност: iomysagency@gmail.com."
     ]
    ],
    [
     "Кои податоци",
     [
      "Членови: име, презиме, телефон, членарина, плаќања, влезови и излези, ормарче, фотографија (само ако ја додадете сами), ознака на телефонот на кој е активирана апликацијата, оддалеченоста на телефонот од теретаната кога се отвора QR кодот (само ако теретаната го вклучила тоа; самата локација не се чува), објави и коментари во форумот, прашања до дигиталниот тренер и, ако ги вклучите, известувања.",
      "Вработени: име, корисничко име, шифра (чувана само како неповратен хеш), дејства во системот (кој што внел и кога), затворени смени."
     ]
    ],
    [
     "Зошто",
     [
      "За водење членарини и плаќања, влез во теретаната, спречување злоупотреба (на пр. ист код на два телефона), комуникација во теретаната и потсетници. Не продаваме податоци и не користиме рекламни следачи."
     ]
    ],
    [
     "Каде се чуваат",
     [
      "Кај давателите на инфраструктура што ги користи Roster: Cloudflare (апликација, слики, дигитален тренер) и Neon (база на податоци). Известувањата до телефонот поминуваат преку системите на Apple или Google. Пренесувањето е шифрирано (HTTPS). Онлајн плаќањата со картичка, таму каде што теретаната ги користи, ги обработува Stripe; бројот на картичката не го гледаме и не го чуваме."
     ]
    ],
    [
     "Колку долго",
     [
      "Додека сте член, односно додека теретаната го користи Roster. Член што не бил активен 12 месеци (членарината му истекла пред повеќе од 12 месеци и оттогаш не дошол), автоматски се брише од Roster и од базата на податоци, заедно со најавата, телефонот, фотографијата и историјата на доаѓања. Не се брише ако има неплатен долг или неплатена фактура. Плаќањата и фактурите остануваат без врска со членот, бидејќи законот бара тие да се чуваат. Теретаната може да избрише поранешен член и порано, во секое време.",
      "Дневникот на дејства се чува 90 дена, фотографиите во форумот 30 дена, а сликите на Ѕидот на денот еден ден. По прекин на соработката со теретаната, податоците се бришат по 90 дена."
     ]
    ],
    [
     "Вашите права",
     [
      "Имате право на пристап, исправка, бришење и приговор. Обратете се до вашата теретана (на рецепција) или до нас преку контактот погоре. Можете да се скриете од месечната листа на најредовни и да ги исклучите известувањата во секое време. Имате право на приговор до Агенцијата за заштита на личните податоци."
     ]
    ],
    [
     "Локално складирање",
     [
      "Апликацијата чува на вашиот уред само она што ѝ треба за да работи: најава, јазик, тема и ознака на уредот. Нема колачиња за рекламирање или следење."
     ]
    ]
   ]
  },
  "dpa": {
   "title": "Договор за обработка на лични податоци",
   "secs": [
    [
     "Страни и предмет",
     [
      "Теретаната (контролор) и iomys, Скопје (обработувач). iomys ги обработува личните податоци на членовите и вработените на теретаната само за да ја обезбеди услугата Roster, во времетраење на претплатата."
     ]
    ],
    [
     "Упатства и доверливост",
     [
      "iomys ги обработува податоците само според упатствата на теретаната, дадени преку Roster или писмено, и само за таа цел. Лицата кај iomys што имаат пристап се обврзани на доверливост."
     ]
    ],
    [
     "Безбедност",
     [
      "Шифрирање при пренос, шифри чувани само како хеш, одвоени податоци по теретана, пристап според улога (сопственик, менаџер, рецепција), ограничување на обиди за најава, дневник на дејства, редовни безбедносни проверки."
     ]
    ],
    [
     "Под-обработувачи",
     [
      "Cloudflare Inc. (хостинг, слики, дигитален тренер), Neon Inc. (база на податоци) и, само за теретаните што користат онлајн плаќање со картичка, Stripe Inc. За нов под-обработувач ќе ве известиме однапред и имате право на приговор."
     ]
    ],
    [
     "Повреда на безбедноста",
     [
      "За повреда на безбедноста на личните податоци iomys ја известува теретаната без одлагање, а најдоцна во рок од 72 часа откако ќе дознае, со сите познати информации."
     ]
    ],
    [
     "Помош и проверка",
     [
      "iomys ѝ помага на теретаната при барања од членовите (пристап, бришење и сл.) и при проценки, и на барање ги дава информациите потребни за проверка на усогласеноста со овој договор."
     ]
    ],
    [
     "По завршување",
     [
      "По прекин на соработката, iomys ги враќа податоците на барање и ги брише по 90 дена, освен ако законот бара подолго чување."
     ]
    ]
   ]
  }
 },
 "en": {
  "ui": {
   "appH": "The Roster app",
   "privIntro": "This policy explains what personal data this website and the Roster app collect, why and for how long. Gyms and members see the same text about the app inside the app.",
   "termsIntro": "These terms apply to every gym that uses Roster. The gym owner accepts them when opening the account, and the Data processing agreement below is part of them.",
   "updated": "Last updated: December 26, 2026",
   "home": "Back to Roster",
   "privacy": "Privacy",
   "terms": "Terms of use",
   "contact": "Questions: iomysagency@gmail.com"
  },
  "paths": {
   "privacy": "/en/privacy/",
   "terms": "/en/terms/",
   "home": "/en/"
  },
  "site": [
   "This website",
   [
    "When you write to us through the “Free meeting” form, we receive your name, gym and city, email or phone and your message. The form sends them through the FormSubmit service to our email. We use them only to reply and arrange a meeting, and never add them to marketing lists. We keep them while we talk about working together and, if we do not start working together, for at most 12 months.",
    "The website uses no cookies, analytics or advertising trackers. Your browser remembers only the language and theme you chose.",
    "Fonts are loaded from Google Fonts, so Google sees your device’s IP address. The website is hosted on Render, which, like any server, keeps technical access logs.",
    "To see or delete what you sent us, write to iomysagency@gmail.com."
   ]
  ],
  "terms": {
   "title": "Terms of use",
   "secs": [
    [
     "1. Who we are",
     [
      "Roster is gym management software offered by iomys, Skopje (\"iomys\", \"we\"). Contact: iomysagency@gmail.com. These terms apply to every gym using Roster (\"the gym\", \"you\") and its staff."
     ]
    ],
    [
     "2. What Roster offers",
     [
      "Members, memberships and payments, QR entry and exit, lockers, shift close, invoices to companies, forum, digital trainer, notifications and the member app. Features may change and improve."
     ]
    ],
    [
     "3. Accounts and passwords",
     [
      "The gym owner opens the account and adds staff. Each staff member has their own password and keeps it secret. The owner is responsible for who has access and for actions taken with the gym's accounts."
     ]
    ],
    [
     "4. Trial and subscription",
     [
      "The first 30 days are free. After that Roster is used on a monthly or yearly subscription at the price agreed with iomys, paid by bank transfer against an invoice by its due date.",
      "If the subscription is not paid, Roster becomes view-only: data stays stored and visible, but nothing new can be entered. Once paid, everything works again immediately."
     ]
    ],
    [
     "5. Your data",
     [
      "The data you enter is yours. We process it only to provide the service, under the Data Processing Agreement, which is part of these terms.",
      "The owner can download all of the gym’s data as an Excel file at any time, without asking us (Settings → “Export all data”); on request we also send it. After the end of the service we keep it for 90 days so you can download or ask for it, then delete it permanently."
     ]
    ],
    [
     "6. Acceptable use",
     [
      "Use Roster only to run your gym and within the law. No breaking security, accessing others’ data, flooding with requests, or reselling access without an agreement with iomys."
     ]
    ],
    [
     "7. What Roster is not",
     [
      "Roster is not a fiscal device and does not issue fiscal receipts. Fiscal, tax and accounting obligations are the gym's. Invoices made in Roster are a help: check them with your accountant.",
      "The digital trainer gives general training and nutrition tips. It is not medical advice and does not replace a doctor, physiotherapist or an in-person trainer."
     ]
    ],
    [
     "8. Availability",
     [
      "We aim to keep Roster running and data backed up, but cannot guarantee service without any interruption (e.g. maintenance or outages at infrastructure providers). We announce planned downtime in advance when possible."
     ]
    ],
    [
     "9. Liability",
     [
      "As far as the law allows, iomys’ liability for damage related to Roster is limited to what the gym paid for Roster in the last 12 months. We are not liable for lost profit, indirect damage, wrongly entered data or misuse of the gym’s passwords."
     ]
    ],
    [
     "10. Changes and ending",
     [
      "We may change these terms; for major changes we notify you in the app at least 30 days ahead, and the owner accepts the new terms at the next sign-in.",
      "You can stop using Roster at any time; a paid period runs to its end and is not refunded. We may end the service for serious breach of these terms.",
      "If iomys stops offering Roster, we notify you in writing at least 3 months ahead. During that time Roster keeps working normally and you can download all your data; any period paid beyond the end date is refunded."
     ]
    ],
    [
     "11. Law and disputes",
     [
      "The law of the Republic of North Macedonia applies. We first try to settle disputes amicably; otherwise the court in Skopje has jurisdiction."
     ]
    ]
   ]
  },
  "privacy": {
   "title": "Privacy policy",
   "secs": [
    [
     "Who is responsible",
     [
      "The gym is responsible for the data of its members and staff (controller). iomys, Skopje processes it on the gym’s behalf (processor) to run Roster. Privacy contact: iomysagency@gmail.com."
     ]
    ],
    [
     "What data",
     [
      "Members: name, phone, membership, payments, entries and exits, locker, photo (only if you add one), the id of the phone the app is activated on, how far the phone was from the gym when the QR code was opened (only if the gym turned this on; the location itself is not stored), forum posts, questions to the digital trainer and, if turned on, notifications.",
      "Staff: name, username, password (stored only as a one-way hash), actions in the system, closed shifts."
     ]
    ],
    [
     "Why",
     [
      "To run memberships and payments, entry, misuse prevention, communication within the gym and reminders. We do not sell data and use no advertising trackers."
     ]
    ],
    [
     "Where it is kept",
     [
      "With Roster’s infrastructure providers: Cloudflare (app, images, digital trainer) and Neon (database). Notifications go through Apple or Google push services. Transfers are encrypted (HTTPS). Online card payments, where the gym uses them, are processed by Stripe; we never see or store card numbers."
     ]
    ],
    [
     "How long",
     [
      "While you are a member or the gym uses Roster. A member who has not been active for 12 months (the membership ended more than 12 months ago and they have not come since) is deleted automatically from Roster and its database, with their sign-in, phone, photo and visit history. This does not happen while they owe money or have an unpaid invoice. Payments and invoices stay, without the link to the member, because the law requires them to be kept. The gym can delete a former member sooner, at any time.",
      "The activity log is kept for 90 days, forum photos for 30 days and Wall of the day photos for one day. After the gym leaves Roster, data is deleted after 90 days."
     ]
    ],
    [
     "Your rights",
     [
      "Access, correction, deletion and objection: ask your gym’s front desk or contact us. You can hide yourself from the monthly list and turn notifications off at any time. You may complain to the Personal Data Protection Agency."
     ]
    ],
    [
     "On your device",
     [
      "The app keeps only what it needs on your device: sign-in, language, theme and the device id. No advertising or tracking cookies."
     ]
    ]
   ]
  },
  "dpa": {
   "title": "Data processing agreement",
   "secs": [
    [
     "Parties and subject",
     [
      "The gym (controller) and iomys, Skopje (processor). iomys processes the personal data of the gym’s members and staff only to provide Roster, for the duration of the subscription."
     ]
    ],
    [
     "Instructions and confidentiality",
     [
      "iomys processes data only on the gym’s instructions, given through Roster or in writing, and only for that purpose. People at iomys with access are bound to confidentiality."
     ]
    ],
    [
     "Security",
     [
      "Encryption in transit, passwords stored only as hashes, data separated per gym, role-based access, sign-in attempt limits, activity log, regular security checks."
     ]
    ],
    [
     "Sub-processors",
     [
      "Cloudflare Inc. (hosting, images, digital trainer), Neon Inc. (database) and, only for gyms that use online card payments, Stripe Inc. We notify you in advance of a new sub-processor and you may object."
     ]
    ],
    [
     "Breaches",
     [
      "iomys notifies the gym of a personal data breach without undue delay and at the latest within 72 hours of becoming aware of it, with all known details."
     ]
    ],
    [
     "Assistance and audits",
     [
      "iomys helps the gym answer members’ requests and with assessments, and on request provides the information needed to check compliance with this agreement."
     ]
    ],
    [
     "When it ends",
     [
      "After the end of the service iomys returns the data on request and deletes it after 90 days, unless the law requires longer retention."
     ]
    ]
   ]
  }
 },
 "hr": {
  "ui": {
   "appH": "Aplikacija Roster",
   "privIntro": "Ova politika objašnjava koje osobne podatke prikuplja ova stranica i aplikacija Roster, zašto i koliko dugo. Isti tekst o aplikaciji teretane i članovi vide i u samoj aplikaciji.",
   "termsIntro": "Ovi uvjeti vrijede za svaku teretanu koja koristi Roster. Vlasnik teretane prihvaća ih pri otvaranju računa, a njihov je dio i Ugovor o obradi osobnih podataka u nastavku.",
   "updated": "Zadnja izmjena: 26. prosinca 2026.",
   "home": "Natrag na Roster",
   "privacy": "Privatnost",
   "terms": "Uvjeti korištenja",
   "contact": "Pitanja: iomysagency@gmail.com"
  },
  "paths": {
   "privacy": "/hr/privatnost/",
   "terms": "/hr/uvjeti/",
   "home": "/hr/"
  },
  "site": [
   "Ova web stranica",
   [
    "Kad nam pišete putem obrasca „Besplatan sastanak”, primamo vaše ime, teretanu i grad, e-mail ili telefon i poruku koju napišete. Obrazac ih šalje putem usluge FormSubmit na naš e-mail. Koristimo ih samo da vam odgovorimo i dogovorimo sastanak, i ne dodajemo ih na popise za oglašavanje. Čuvamo ih dok razgovaramo o suradnji, a ako ne počnemo surađivati, najdulje 12 mjeseci.",
    "Stranica nema kolačića, analitike ni oglašivačkih alata za praćenje. Preglednik pamti samo jezik i temu koje ste odabrali.",
    "Fontovi se učitavaju s Google Fonts, pa Google vidi IP adresu vašeg uređaja. Stranica je smještena na Renderu, koji kao i svaki poslužitelj vodi tehničke zapise o pristupu.",
    "Za uvid ili brisanje onoga što ste nam poslali pišite nam na iomysagency@gmail.com."
   ]
  ],
  "terms": {
   "title": "Uvjeti korištenja",
   "secs": [
    [
     "1. Tko smo",
     [
      "Roster je softver za vođenje teretana koji nudi iomys, Skopje („iomys”, „mi”). Kontakt: iomysagency@gmail.com. Ovi uvjeti vrijede za svaku teretanu koja koristi Roster („teretana”, „vi”) i za njezine zaposlenike."
     ]
    ],
    [
     "2. Što Roster nudi",
     [
      "Evidencija članova, članarina i plaćanja, ulaz i izlaz QR kodom, ormarići, zatvaranje smjene, računi tvrtkama, forum, digitalni trener, obavijesti i aplikacija za članove. Funkcije se mogu mijenjati i nadograđivati."
     ]
    ],
    [
     "3. Računi i lozinke",
     [
      "Vlasnik teretane otvara račun i dodaje zaposlenike. Svaki zaposlenik ima svoju lozinku i čuva je u tajnosti. Vlasnik je odgovoran za to tko ima pristup i za radnje učinjene računima njegove teretane."
     ]
    ],
    [
     "4. Probno razdoblje i pretplata",
     [
      "Prvih 30 dana je besplatno. Nakon toga Roster se koristi uz mjesečnu ili godišnju pretplatu po cijeni dogovorenoj s iomysom, koja se plaća na žiro račun prema računu, u roku navedenom na računu.",
      "Ako pretplata nije plaćena, Roster prelazi u način „samo za pregled”: podaci ostaju spremljeni i vidljivi, ali se ne mogu unositi novi. Plaćanjem sve odmah nastavlja raditi."
     ]
    ],
    [
     "5. Vaši podaci",
     [
      "Podaci koje unosite (članovi, plaćanja, ulasci i sl.) su vaši. Obrađujemo ih samo da bismo vam pružili uslugu, prema Ugovoru o obradi osobnih podataka, koji je dio ovih uvjeta.",
      "Vlasnik u svakom trenutku, bez da nas pita, može sam preuzeti sve podatke teretane u Excel datoteci (Postavke → „Izvezi sve podatke”). Na zahtjev ćemo vam ih poslati i mi. Nakon prestanka suradnje čuvamo ih 90 dana kako biste ih mogli preuzeti ili zatražiti, a zatim ih trajno brišemo."
     ]
    ],
    [
     "6. Dopuštena upotreba",
     [
      "Roster koristite samo za vođenje svoje teretane i u skladu sa zakonom. Nije dopušteno probijanje zaštite, pristup tuđim podacima, preopterećivanje zahtjevima ni preprodaja pristupa bez ugovora s iomysom."
     ]
    ],
    [
     "7. Fiskalizacija i savjeti",
     [
      "Roster šalje račune teretane na fiskalizaciju Poreznoj upravi u ime teretane. Teretana je odgovorna za ispravnost podataka na računima te za svoje porezne i računovodstvene obveze. Računi tvrtkama koje Roster izrađuje su pomoć: provjerite ih sa svojim računovođom.",
      "Digitalni trener daje opće savjete o vježbanju i prehrani. To nije liječnički savjet i ne zamjenjuje liječnika, fizioterapeuta ni trenera uživo."
     ]
    ],
    [
     "8. Dostupnost",
     [
      "Trudimo se da Roster radi bez prekida i da se podaci redovito spremaju, ali ne možemo jamčiti rad bez ikakvog prekida (npr. pri održavanju ili zbog prekida kod pružatelja internetske infrastrukture). O planiranim prekidima obavijestit ćemo vas unaprijed kad je moguće."
     ]
    ],
    [
     "9. Odgovornost",
     [
      "U mjeri u kojoj zakon dopušta, odgovornost iomysa za štetu povezanu s Rosterom ograničena je na iznos koji je teretana platila za Roster u posljednjih 12 mjeseci. Ne odgovaramo za izgubljenu dobit ni neizravnu štetu, kao ni za štetu zbog pogrešno unesenih podataka ili zlouporabe lozinki teretane."
     ]
    ],
    [
     "10. Izmjene i prestanak",
     [
      "Uvjete možemo mijenjati. O većim izmjenama obavijestit ćemo vas u aplikaciji najmanje 30 dana unaprijed; vlasnik prihvaća nove uvjete pri sljedećoj prijavi.",
      "Roster možete prestati koristiti u bilo kojem trenutku. Plaćena pretplata vrijedi do kraja plaćenog razdoblja i ne vraća se. Uslugu možemo prekinuti zbog ozbiljnog kršenja ovih uvjeta.",
      "Ako iomys prestane nuditi Roster, obavijestit ćemo vas pisanim putem najmanje 3 mjeseca unaprijed. U tom razdoblju Roster nastavlja normalno raditi, možete preuzeti sve podatke, a za plaćeno razdoblje nakon datuma prestanka vraćamo vam novac."
     ]
    ],
    [
     "11. Mjerodavno pravo i sporovi",
     [
      "Na ove uvjete primjenjuje se pravo Republike Sjeverne Makedonije. Sporove najprije rješavamo sporazumno, a ako to ne uspije, nadležan je sud u Skopju. To ne ograničava prava koja vam pripadaju prema obveznim propisima Europske unije."
     ]
    ]
   ]
  },
  "privacy": {
   "title": "Politika privatnosti",
   "secs": [
    [
     "Tko je odgovoran",
     [
      "Za podatke članova i zaposlenika odgovorna je teretana (voditelj obrade). iomys, Skopje obrađuje ih u njezino ime, kao izvršitelj obrade, kako bi Roster radio. Kontakt za privatnost: iomysagency@gmail.com."
     ]
    ],
    [
     "Koji podaci",
     [
      "Članovi: ime, prezime, telefon, članarina, plaćanja, ulasci i izlasci, ormarić, fotografija (samo ako je sami dodate), oznaka mobitela na kojem je aplikacija aktivirana, udaljenost mobitela od teretane kad se otvori QR kod (samo ako je teretana to uključila; sama lokacija se ne sprema), objave i komentari na forumu, pitanja digitalnom treneru i, ako ih uključite, obavijesti.",
      "Zaposlenici: ime, korisničko ime, lozinka (sprema se samo kao nepovratni hash), radnje u sustavu (tko je što unio i kada), zatvorene smjene."
     ]
    ],
    [
     "Zašto",
     [
      "Za vođenje članarina i plaćanja, ulaz u teretanu, sprječavanje zlouporabe (npr. isti kod na dva mobitela), komunikaciju unutar teretane i podsjetnike. Ne prodajemo podatke i ne koristimo oglašivačke alate za praćenje."
     ]
    ],
    [
     "Gdje se čuvaju",
     [
      "Kod pružatelja infrastrukture koje Roster koristi: Cloudflare (aplikacija, slike, digitalni trener) i Neon (baza podataka). Obavijesti na mobitel idu preko sustava Applea ili Googlea. Fiskalni računi šalju se Poreznoj upravi, kako zakon nalaže. Prijenos je šifriran (HTTPS). Online plaćanja karticom, gdje ih teretana koristi, obrađuje Stripe; broj kartice ne vidimo i ne spremamo."
     ]
    ],
    [
     "Koliko dugo",
     [
      "Dok ste član, odnosno dok teretana koristi Roster. Član koji nije bio aktivan 12 mjeseci (članarina mu je istekla prije više od 12 mjeseci i od tada nije dolazio) automatski se briše iz Rostera i iz baze podataka, zajedno s prijavom, mobitelom, fotografijom i poviješću dolazaka. Ne briše se ako ima neplaćeni dug ili neplaćeni račun. Plaćanja i računi ostaju bez veze s članom, jer zakon traži da se čuvaju. Teretana može izbrisati bivšeg člana i ranije, u bilo kojem trenutku.",
      "Dnevnik radnji čuva se 90 dana, fotografije na forumu 30 dana, a slike na Zidu dana jedan dan. Nakon prestanka suradnje s teretanom podaci se brišu nakon 90 dana."
     ]
    ],
    [
     "Vaša prava",
     [
      "Imate pravo na pristup, ispravak, brisanje i prigovor. Obratite se svojoj teretani (na recepciji) ili nama preko gore navedenog kontakta. Možete se sakriti s mjesečne liste najredovitijih i isključiti obavijesti u bilo kojem trenutku. Imate pravo podnijeti pritužbu Agenciji za zaštitu osobnih podataka (AZOP)."
     ]
    ],
    [
     "Na vašem uređaju",
     [
      "Aplikacija na vašem uređaju čuva samo ono što joj treba za rad: prijavu, jezik, temu i oznaku uređaja. Nema kolačića za oglašavanje ni praćenje."
     ]
    ]
   ]
  },
  "dpa": {
   "title": "Ugovor o obradi osobnih podataka",
   "secs": [
    [
     "Strane i predmet",
     [
      "Teretana (voditelj obrade) i iomys, Skopje (izvršitelj obrade). iomys obrađuje osobne podatke članova i zaposlenika teretane samo kako bi pružao uslugu Roster, za vrijeme trajanja pretplate."
     ]
    ],
    [
     "Upute i povjerljivost",
     [
      "iomys obrađuje podatke samo prema uputama teretane, danima kroz Roster ili pisanim putem, i samo u tu svrhu. Osobe u iomysu koje imaju pristup obvezane su na povjerljivost."
     ]
    ],
    [
     "Sigurnost",
     [
      "Šifriranje pri prijenosu, lozinke spremljene samo kao hash, odvojeni podaci po teretani, pristup prema ulozi (vlasnik, menadžer, recepcija), ograničenje pokušaja prijave, dnevnik radnji, redovite sigurnosne provjere."
     ]
    ],
    [
     "Podizvršitelji",
     [
      "Cloudflare Inc. (hosting, slike, digitalni trener), Neon Inc. (baza podataka) i, samo za teretane koje koriste online plaćanje karticom, Stripe Inc. O novom podizvršitelju obavijestit ćemo vas unaprijed i imate pravo na prigovor."
     ]
    ],
    [
     "Povreda sigurnosti",
     [
      "O povredi sigurnosti osobnih podataka iomys obavještava teretanu bez odgode, a najkasnije u roku od 72 sata od saznanja, sa svim poznatim informacijama."
     ]
    ],
    [
     "Pomoć i provjere",
     [
      "iomys pomaže teretani kod zahtjeva članova (pristup, brisanje i sl.) i kod procjena, a na zahtjev daje informacije potrebne za provjeru poštivanja ovog ugovora."
     ]
    ],
    [
     "Nakon završetka",
     [
      "Nakon prestanka suradnje iomys na zahtjev vraća podatke i briše ih nakon 90 dana, osim ako zakon ne zahtijeva dulje čuvanje."
     ]
    ]
   ]
  }
 }
}
