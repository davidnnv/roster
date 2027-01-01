// roster.mk: the site a gym owner opens after the meeting. Everything here is true today; no made-up clients or numbers.
import { SEO_PAGES } from '../seo-pages'
import { LEGAL } from '../legal'
import { HOLIDAY_HAT, PAGES } from '../seo.config'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { haptic, project, reducedMotion, rubberband, Spring, Tracker } from './spring'


const EMAIL = 'iomysagency@gmail.com'
const INSTAGRAM = 'https://www.instagram.com/rostergyms/'
const FORM_URL = 'https://formsubmit.co/ajax/' + EMAIL

export type Lang = 'mk' | 'en' | 'hr'
const LANGS: [Lang, string, string][] = [['mk', 'MK', 'Македонски'], ['en', 'EN', 'English'], ['hr', 'HR', 'Hrvatski']]
type Theme = 'dark' | 'light'
const store = { get: (k: string) => { try { return localStorage.getItem(k) } catch { return null } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } } }

type AppCard = { h: string; p: string; img: string; alt: string; ticks: string[] }
type Fis = { k: string; alt: string; alt2: string; t: string; p: string; flow: string[][]; ticks: string[]; note?: string }
/** The receipt drawn next to the phone in the payments section, in each market's own form. */
type Rc = { img: string; name: string; city: string; head: string; rows: [string, string][]; total: string; totalN: string; pay: string; payN: string; foot: string; foot2: string }

const T = {
  mk: {
    sx: '', perMo: 'месечно', billYear: 'Годишно', billFree: '2 месеци бесплатно', billMonth: 'Месечно', yearLine: 'Плаќате 10 од 12 месеци: {total} годишно',
    ctry: { k: 'Каде работи Roster', t: 'Една апликација, прилагодена за секоја земја', p: 'Јазикот, валутата и сметките се по правилата на земјата каде е вашата теретана.',
      list: [
        { id: 'mk', name: 'Македонија', st: 'Активни корисници', p: 'На македонски, во денари. Фискалната сметка се печати на печатачот Synergy на рецепција, и кога наплаќате од телефон.', alt: 'Roster маичка, Македонија' },
        { id: 'hr', name: 'Хрватска', st: 'Активни корисници', p: 'На хрватски, во евра. Секоја сметка оди до Даночната управа и добива ЈИР, без фискална каса.', alt: 'Девојка со микрофон објаснува во теретана, Хрватска' },
        { id: 'us', name: 'САД', st: 'Активни корисници', p: 'На англиски, во долари. Автоматско плаќање на членарината со картичка преку Stripe и данок на промет што го поставувате вие.', alt: 'Девојка со таблет во теретана, САД' },
      ] },
    nav: [["Апликации", "aplikacii"], ["Фискална каса", "fiskalna"], ["Почеток", "pocetok"], ["Понуда", "ponuda"], ["Прашања", "prasanja"]] as [string, string][], contact: 'Контакт', home: 'Roster, почеток',
    kicker: "iomys", h1a: "Софтвер за теретани со фискална каса.", h1b: "Апликација за членовите со вашето име и лого.",
    heroTicks: ["Ормари и клучеви, групни тренинзи со распоред и резервации во апликацијата", "Влез со QR-код на вратата и потсетник пред да истече членарината", "Наплата од телефон или компјутер, а фискалната сметка се печати на рецепција", "Преглед за вас: кој влегол, кој платил и колку е полна теретаната, и кога не сте таму"],
    lead: "Членови, QR влез, ормари, наплата и фискални сметки на едно место. Апликацијата за членовите е со името и логото на вашата теретана. Работи на компјутерите и телефоните што веќе ги имате.",
    cta: 'Закажи бесплатна средба', copied: 'Копирано',
    sheet: { t: 'Бесплатна средба', p: 'Првиот месец е гратис. Повлечи нагоре.', pDown: 'Повлечи надолу за да затвориш.', open: 'Отвори контакт', close: 'Затвори контакт' },
    form: { name: 'Име и презиме', gym: 'Теретана и град', reply: 'Email или телефон за одговор', msg: 'Порака', msgPh: 'Пр. имаме околу 200 членови, сакаме да видиме како работи QR влезот.', send: 'Испрати', sending: 'Се праќа…', ok: 'Ви благодариме! Пораката стигна, ќе ви одговориме во рок од еден работен ден.', err: 'Пораката не се испрати. Пишете ни директно на', or: 'или пишете ни на', subject: 'Roster: нова порака од сајтот' },
    facts: [["3 земји", "активни корисници"], ["1 месец", "бесплатно"], ["1 ден", "до старт"]],
    midT: "Сакате да го видите во вашата теретана?",
    brandNote: "Екраните се во темна верзија, со брендирањето на American Iron Gym. Теретаната се согласи да ја покажеме како пример за брендирање. Имињата на членовите се измислени.", appsK: "Две апликации", appsT: "Една за членовите, една за вашиот тим",
    apps: [{"h": "За членовите", "p": "Се отвара од QR-кодот на постерот, без продавница за апликации.", "img": "p-member", "alt": "Roster апликација за членови", "ticks": ["Влез со QR-код што се менува и важи за едно скенирање", "Членарина, ормар, посети и колку е полна теретаната", "Потсетник пред да истече членарината"]}, {"h": "За вработените и менаџментот", "p": "На компјутерот на рецепција, а по желба и на телефон, како апликација.", "img": "app-staff", "alt": "Roster за рецепција", "ticks": ["Секој со своја шифра и свои дозволи: сопственик, менаџер, рецепција", "Скенирање, членарини, ормари, продажба и смени", "Сопственикот гледа сè од својот телефон, од каде било"]}] as AppCard[],
    fis: {"k": "Фискална каса", "online": {"h": "Онлајн плаќање на членарина, по желба", "p": "Веќе работи кај нашите клиенти во САД. За Македонија го поврзуваме преку вашата банка.", "go": "Пријавете интерес"}, "alt": "Плаќање на рецепција", "alt2": "Roster на рецепција", "t": "Наплаќате од телефон, сметката се печати на рецепција", "p": "Roster работи со фискалните печатачи Synergy PF500, PF550 и PF700. Печатачот се поврзува преку USB со еден компјутер на рецепција. Кога ќе наплатите членарина или производ од кој било телефон или компјутер, фискалната сметка сама се печати таму, без двојно внесување на касата.", "flow": [["Телефон или компјутер", "Наплата на членарина или производ"], ["Roster", "Сметката чека на ред"], ["Рецепција", "Печатачот ја печати"]], "ticks": ["Ако компјутерот е исклучен, сметките чекаат и се печатат штом ќе се отвори Roster", "Работи во Chrome или Edge на компјутерот на рецепција", "Секоја вечер дневниот извештај го споредува Z-извештајот со наплатата", "Имате друг печатач? Кажете ни кој е, па ќе провериме"]} as Fis | null,
    rc: { img: 'p-shop', name: 'PULSE FITNESS', city: 'Zagreb', head: 'ФИСКАЛНА СМЕТКА', rows: [['Вода 0,5 л  2 × 40', '80,00'], ['Протеинско чоколатце', '120,00'], ['Pre-workout 300 г', '1.690,00']], total: 'ВКУПНО', totalN: '1.890,00', pay: 'Готовина', payN: '1.890,00', foot: 'ДДВ вклучен', foot2: 'ФИСКАЛНА СМЕТКА' } as Rc,
    ownerK: 'За сопственикот', ownerAlt: 'Roster влезови на рецепција', ownerT: 'Знаете што се случува, и кога не сте таму',
    ownerP: 'Од дома, од одмор, од телефон: кој е внатре, колку е наплатено, која смена има разлика и кому му истекува членарината. Секоја вечер дневен извештај за цела рецепција, спореден со Z-извештајот од фискалната каса.',
    ticks: ['Смените се бројат слепо, секоја посебно', 'Чесниот рецепционер има доказ дека е чесен', 'Известување за секое сторно и разлика'],
    scr: { inside: 'Во теретана сега', paid: 'Наплатено денес', diff: 'Смена со разлика', paidN: '18.400', diffN: '−200', cur: 'ден.', locker: 'Ормар', manual: 'рачно', note: 'Примерен приказ со измислени имиња.', aria: 'Roster: екран за сопственикот',
      rows: [['Ана Петровска', 'QR', '07:12', '14'], ['Марко Илиевски', 'QR', '07:18', '3'], ['Елена Стојанова', 'FitKit', '07:25', '22'], ['Игор Трајков', 'm', '07:31', '']] },
    featT: 'Сè што рецепцијата прави секој ден', featMore: 'Види повеќе', featLess: 'Види помалку',
    features: [
      ["Работи и без интернет", "Влезовите и наплатите се чуваат на уредот и се испраќаат сами кога ќе се врати интернетот, со точното време."],
      ["Никој не влегува бесплатно", "QR-кодот важи за едно скенирање, а слика од екранот не работи. Секој рачен влез е запишан со име и време."],
      ["Касата се совпаѓа", "Секоја смена се брои посебно, без рецепционерот да знае колку треба да има. Грешка се поправа со сторно, никогаш со бришење."],
      ["Ормари и клучеви", "Ормарот се доделува при влез, во машката или женската гардероба. Се гледа кој клуч не е вратен."],
      ["Продажба и залиха", "Вода, суплементи, опрема: сметката, фискалната сметка и залихата, одеднаш. Предупредување кога нешто е при крај."],
      ["Групни тренинзи", "Распоред и резервација во апликацијата за членовите. Без доплата: кажете ни и ги вклучуваме кога ќе ви требаат."],
      ["Вашето лого", "Името и логото на вашата теретана на секој екран, кај членовите и на рецепција."],
      ['FitKit и партнери', 'Гостите од FitKit се внесуваат со еден клик. Месечен извештај по датум и име, за споредба со нивната пресметка.'],
      ['Фактури на фирми', 'Членарина што ја плаќа фирмата, со фактура, рок и потсетник за неплатените.'],
      ['Замрзнување', 'Членарината се замрзнува кога членот е болен или патува, и платените денови не се губат.'],
      ['Сите податоци во Excel', 'Со едно копче, кога сакате: членови, плаќања, посети, смени. Податоците се ваши.'],
      ['Македонски и англиски', 'За рецепцијата и за членовите, со светла и темна тема, на компјутер, таблет и телефон.'],
    ],
    awardK: 'За членовите', awardT: 'Member of the Quarter добива маица, на подарок',
    awardP: ['Годината ја делиме на 4 поглавја. На крајот на секое, Roster сам го наоѓа најредовниот член. Вие го прогласувате и ни го кажувате неговото Instagram име и бројот на маицата. Ние ја изработуваме, со логото на вашата теретана и „powered by Roster“, ', 'бесплатно', ', како подарок и благодарност од тимот на Roster за секој член што е дел од приказната на теретаната.'],
    awardM: 'Членот и теретаната го споделуваат на Instagram. Мотивација за членовите, бесплатна реклама за вас.',
    photosK: 'Во теретаната', photosT: 'Ти тренирај. Roster ја води теретаната.', photosP: 'Пријава со QR, членарини, ормари и Ѕидот на денот работат сами, па на рецепцијата ѝ останува време за луѓето.', photosAlt: ['Roster маичка 1', 'Roster маичка 2', 'Roster маичка 3'],
    wallK: 'Ново за членовите', wallT: 'Ѕидот на денот: слики само од теретаната',
    wallP: 'Членовите објавуваат слика само додека се внатре во вашата теретана. На секоја слика Roster сам става печат што не може да се смени: време на влез, посети овој месец и недели по ред. Не е обично story, туку доказ дека бил на тренинг.',
    wallM: 'Ѕидот почнува празен секој ден. Другите членови даваат 💪, а рецепцијата со еден клик ја гледа секоја слика и ја крие ако не е во ред.',
    shotsK: 'Пример за брендирање', shotsT: 'Погледнете ја апликацијата',
    shotsP: 'Вистински екрани од Roster, со брендирањето на American Iron Gym.',
    shots: [
      ['d-dashboard', 'Преглед', 'Сè на еден поглед: кој е внатре, приходот овој месец, најпрометните часови и предупредувања.'],
      ['d-checkin', 'Влезови', 'QR-кодот на членот се скенира со камерата на лаптоп или телефон. Рачен влез секогаш се запишува со име.'],
      ['d-lockers', 'Ормари', 'Машки ормари во сино, женски во розово. Системот сам дава слободен ормар и памти кој не го вратил клучот.'],
      ['d-member', 'Членови', 'Картичка на член: посети, плаќања, замрзнување и продолжување со еден клик.'],
      ['d-audit', 'Надзор', 'Каса по вработен, отворени смени и секој настан со име и време.'],
      ['d-revenue', 'Приходи', 'Приход овој и минатиот месец, по кеш, картичка и фактура, со партнерските посети одделно.'],
    ] as [string, string, string][],
    phonesT: 'Апликацијата за членови',
    phones: [
      ['p-member', 'Мој QR', 'Кодот се менува и важи за едно скенирање.'],
      ['p-trainer', 'Дигитален тренер', 'Одговара за справи, програма и исхрана.'],
      ['p-progress', 'Напредок', 'Тренинзи, недели по ред и значки.'],
      ['p-wall', 'Ѕидот на денот', 'Слики само од внатре, со печат.'],
      ['p-forum', 'Форум', 'Прашања, новости и пријави за расипани справи.'],
    ] as [string, string, string][],
    wallMock4: {"who": "Martin Z.", "av": "MZ", "ago": "пред 35 мин", "inT": "Влез 20:10", "month": "6. посета овој месец", "weeks": "🔥 2 недели по ред", "cap": "", "aria": "Ѕид на денот, слика 1"},
    wallMock5: {"who": "Alex J.", "av": "AJ", "ago": "пред 2 часа", "inT": "Влез 17:30", "month": "12. посета овој месец", "weeks": "🔥 4 недели по ред", "cap": "KONECNO", "aria": "Ѕид на денот, слика 2"},
    wallMock3: { who: 'Mila K.', av: 'MK', ago: 'пред 20 мин', inT: 'Влез 19:05', month: '9. посета овој месец', weeks: '🔥 3 недели по ред', cap: 'Back day', aria: 'Ѕид на денот, слика 3' },
    wallMock6: { who: 'Sara M.', av: 'SM', ago: 'пред 15 мин', inT: 'Влез 07:15', month: '11. посета овој месец', weeks: '🔥 5 недели по ред', cap: 'Leg day ✔', aria: 'Ѕид на денот, слика 5' },
    wallMock2: { who: 'Reception', av: 'R', ago: 'пред 1 час', inT: 'Влез 06:25', month: '21. посета овој месец', weeks: '🔥 9 недели по ред', cap: 'Тренинг пред смена', aria: 'Ѕид на денот, слика 4' },
    wallMock: { who: 'Тимот на noLMTS', av: 'NL', ago: 'пред 5 мин', inT: 'Влез 18:40', month: '14. посета овој месец', weeks: '🔥 6 недели по ред', cap: 'Тројцата пред тренинг', aria: 'Ѕид на денот, слика 5' },
    tee: { title: 'Member of the Quarter', month: 'Winner of Q4 2026', name: '@ime.na.clenot', logo1: 'Логото на', logo2: 'теретаната', aria: 'Member of the Quarter маичка' },
    stepsT: 'Од тетратка до Roster за еден ден',
    steps: [
      ['Средба', '15 минути во вашата теретана. Ви покажуваме на вашиот таблет, без обврска.'],
      ['Поставување', 'Еден час заедно: цени, вработени, ормари. Членовите ги префрламе од Excel одеднаш.'],
      ['Обука', '15 минути со рецепционерите. Сè е на македонски, со големи копчиња.'],
      ['Првите денови', 'Ние сме на рецепција во најголемата гужва, рамо до рамо со вашиот тим.'],
    ],
    trustT: 'Вашите податоци се ваши', trustPhoto: 'Некои теретани ни веруваат уште од денот на отворањето.', trustPhotoAlt: 'Ракување во теретана',
    trust: [['Извоз во секое време', 'Сите податоци во еден Excel-фајл, со едно копче, без да прашувате никого.'], ['Писмена гаранција', 'Ако Roster некогаш престане: известување најмалку 3 месеци однапред, а платеното се враќа.'], ['Одвоено и заштитено', 'Секоја теретана ги гледа само своите податоци. Шифрите се чуваат шифрирани.']],
    clientsK: 'Нашите клиенти', clientsT: 'Некои од нашите клиенти', clientsGo: 'Погледнете го сајтот',
    clientsP: 'Сајт за вашата теретана е вклучен во секој пакет на Roster. Кликнете и видете.',
    clients: [['Pulse Fitness', '', 'https://pulse-fitness-zg.onrender.com', ''], ['noLMTS', '', 'https://nolmts-zg.onrender.com', '']] as [string, string, string, string][],
    priceN: '1', offerK: 'Бесплатен пробен период', offerT: 'Еден месец бесплатно, без обврска', per: 'месец бесплатно',
    offerP: 'Цел месец го користите Roster во вашата теретана, со вистински членови. Не ви треба картичка и немате обврска: ако не ви одговара, едноставно не продолжувате. Ако продолжите, плаќате според бројот на членови, од 1.190 ден. месечно по божиќна цена. Ако почнете до 6 јануари, божиќната цена ви останува цела година.',
    offerPAfter: 'Цел месец го користите Roster во вашата теретана, со вистински членови. Не ви треба картичка и немате обврска: ако не ви одговара, едноставно не продолжувате. Ако продолжите, плаќате според бројот на членови, од 1.490 ден. месечно.',
    tiers: [['Старт', 'до 150 членови', '1.190 ден.', '1.490 ден.'], ['Стандард', 'до 500 членови', '1.990 ден.', '2.490 ден.'], ['Ланец', 'сите подружници, неограничено членови', 'по договор']],
    tierHot: '★ Популарно', tierXmas: 'Божиќна цена до 6 јануари', tierWas: 'Претходна цена:',
    lk: {"k": "Ормари и клучеви", "t": "Клучот на рецепција или на ормарот: вие избирате", "p": "Roster сам доделува слободен ормар при влез, во машката или женската гардероба, и памети кој член кога кој ормар го имал. Како ќе одат клучевите, избирате во поставки.", "ticks": ["На рецепција: рецепцијата го дава и прима клучот, а Roster покажува кој клуч не е вратен", "На ормарите: клучот стои на ормарот, членот го зема и го остава таму кога заминува", "Се менува во поставки, кога ќе посакате"], "alt": "Ормари со клучеви", "note": "Roster ги води ормарите што веќе ги имате. Ние не изработуваме и не продаваме ормари."},
    kio: {"k": "Режим киоск", "t": "Членовите сами се пријавуваат", "p": "Ставете таблет на влезот, а членот го скенира QR-кодот од телефонот. Roster проверува дали членарината важи, го запишува влезот и му дава ормар. Рецепцијата е слободна за друго.", "ticks": ["Работи на секој таблет или телефон со камера", "Јасна порака: добредојде, истечена или замрзната членарина", "Излез од киоскот само со шифра"], "alt": "Roster киоск"},
    cls: {"k": "Групни тренинзи", "t": "Распоред и резервации во апликацијата", "p": "Членовите го гледаат распоредот, резервираат место и откажуваат од телефон. Вие гледате кој доаѓа и колку места останале. Без доплата: кажете ни и ги вклучуваме кога ќе ви требаат.", "ticks": ["Ограничен број места по термин", "Откажување до одредено време пред тренингот", "Рецепцијата го гледа списокот на пријавени"], "alt": ["Групен тренинг 1", "Групен тренинг 2"]},
    addon: 'Групните тренинзи со резервации се вклучени во цената. Кажете ни и ги вклучуваме кога ќе ви требаат.',
    offerS: 'Цени месечно. Без долг договор: прекинувате кога сакате. Годишно плаќате 10 месеци, добивате 12.',
    inclK: 'Во секој пакет:', incl: [['Маица за Member of the Quarter', ''], ['Плаќање членарина во апликацијата', 'наскоро']],
    faqT: 'Прашања што ги поставуваат сопствениците',
    faq: [
      ['Дали треба да купам скенер или посебна опрема?', 'Не. Roster работи на телефоните и компјутерите што веќе ги имате: рецепцијата го скенира QR-кодот со камерата на телефонот или лаптопот. Ако подоцна сакате побрзо, USB-читач чини околу 4.500 ден., а екран за членовите на влезот е обичен таблет. Тоа е ваш избор, не услов.'],
      ['Што е бизнис-сајтот што го добивам?', 'Модерен сајт за вашата теретана: цени, работно време, локација и контакт, на македонски и англиски, прилагоден за телефон. Го изработуваме ние и е вклучен во месечната цена, без доплата.'],
      ['Можат ли членовите да ја платат членарината во апликацијата?', 'Наскоро. Ако сакате, членот ќе може да ја продолжи членарината со картичка директно во апликацијата, а уплатата веднаш ќе се гледа кај вас. Тоа е опција по ваша желба: кој сака, продолжува да плаќа на рецепција.'],
      ['Што ако падне интернетот?', 'Рецепцијата работи и понатаму. Сè што ќе се направи се чува во таблетот и се испраќа само кога интернетот ќе се врати.'],
      ['Што со членовите без паметен телефон?', 'Рецепцијата ги пушта по име, за пет секунди. Секој рачен влез е запишан, кој го внел и во колку часот.'],
      ['Дали Roster издава фискални сметки?', 'Да. Го поврзувате фискалниот печатач и сметката се печати директно од Roster, од компјутер или од телефон. Дневниот извештај потоа го споредува Z-извештајот со наплатата.'],
      ['Работи ли со FitKit?', 'Да. Посетата се потврдува во апликацијата на FitKit како и досега, а во Roster се запишува со еден клик и влегува во месечниот извештај.'],
      ['Колку се безбедни податоците и апликацијата?', 'Безбедноста ја градиме од првиот ден, не ја додаваме подоцна. Сè оди преку шифрирана врска (HTTPS), а базата е кај професионален провајдер и е шифрирана. Секоја теретана ги гледа само своите членови: серверот тоа го проверува при секое барање, не апликацијата на телефонот. Рецепцијата гледа само она што ѝ треба за работа, а приходите и поставките ги гледа само сопственикот, односно менаџерот. Шифрите се чуваат шифрирани, па никој не може да ги прочита, ни ние. QR-кодот на членот се менува на секои 30 секунди и важи за едно скенирање, а најава од нов телефон рецепцијата мора да ја одобри. Секое сторно, рачен влез и отпишан долг се запишува со име и време. Пред секоја нова верзија пуштаме над 400 автоматски безбедносни проверки.'],
      ['Што ако Roster престане да работи?', 'Податоците ги симнувате во Excel кога сакате. Во условите пишува: најмалку 3 месеци писмено известување однапред, а платеното се враќа.'],
      ['Колку трае да почнеме?', 'Еден ден. Вечерта поставуваме и ги внесуваме членовите, утрото обука, и теретаната работи со Roster.'],
    ],
    endT: 'Да почнеме?', endP: 'Еден час заедно и вашата теретана е во Roster. Првиот месец не плаќате ништо.', city: 'iomys',
    foot: '© 2026 iomys · Направено во Македонија', theme: ['Светла тема', 'Темна тема'], lang: 'English',
    phone: { hello: 'Pulse Fitness', member: 'Ана Петровска', once: 'Важи за едно скенирање', active: 'Членарина активна', until: 'до 31.12 · серија 12 недели' },
    canvas: 'Телефонот на членот се прислонува на читачот, QR-кодот се чита и влезот е одобрен',
  },
  en: {
    sx: '-en', perMo: '/ month', billYear: 'Yearly', billFree: '2 months free', billMonth: 'Monthly', yearLine: 'Pay 10 of 12 months: {total} a year',
    ctry: { k: 'Where Roster works', t: 'One app, made for each country', p: 'Language, currency and receipts follow the rules of the country your gym is in.',
      list: [
        { id: 'mk', name: 'North Macedonia', st: 'Active users', p: 'In Macedonian, in denars. The fiscal receipt prints on the Synergy printer at the front desk, also when you charge from a phone.', alt: 'Roster T-shirt, North Macedonia' },
        { id: 'hr', name: 'Croatia', st: 'Active users', p: 'In Croatian, in euros. Every receipt goes to the Tax Administration and gets a JIR, with no fiscal register.', alt: 'A woman with a microphone explaining in a gym, Croatia' },
        { id: 'us', name: 'United States', st: 'Active users', p: 'In English, in dollars. Members pay automatically by card through Stripe, and Roster adds the sales tax you set.', alt: 'A woman with a tablet in a gym, USA' },
      ] },
    nav: [["Apps", "aplikacii"], ["Payments", "fiskalna"], ["Getting started", "pocetok"], ["Offer", "ponuda"], ["FAQ", "prasanja"]] as [string, string][], contact: 'Contact', home: 'Roster, home',
    kicker: "iomys", h1a: "Gym software with autopay built in.", h1b: "A member app with your name and logo.",
    heroTicks: ["Lockers and keys, plus group classes with a schedule and bookings in the app", "QR check-in at the door and a reminder before a membership runs out", "Memberships charge themselves by card through Stripe, with your sales tax", "An overview for you: who came in, who paid and how full the gym is, even when you're not there"],
    lead: "Members, QR check-ins, lockers, autopay and sales tax in one place. The member app carries your gym's name and logo. It runs on the computers and phones you already have.",
    cta: 'Book a free meeting', copied: 'Copied',
    sheet: { t: 'Free meeting', p: 'The first month is free. Swipe up.', pDown: 'Swipe down to close.', open: 'Open contact', close: 'Close contact' },
    form: { name: 'Full name', gym: 'Gym and city', reply: 'Email or phone for our reply', msg: 'Message', msgPh: 'E.g. we have about 200 members and want to see how QR check-in works.', send: 'Send', sending: 'Sending…', ok: 'Thank you! Your message arrived, we will reply within one working day.', err: 'The message was not sent. Write to us directly at', or: 'or write to us at', subject: 'Roster: new message from the website' },
    facts: [["3 countries", "active users"], ["1 month", "free"], ["1 day", "to go live"]],
    midT: "Want to see it in your gym?",
    brandNote: "The screens show the dark version with American Iron Gym branding. The gym agreed to be shown as a branding example. Member names are made up.", appsK: "Two apps", appsT: "One for your members, one for your team",
    apps: [{"h": "For members", "p": "Opened from the QR code on the poster, no app store needed.", "img": "p-member", "alt": "Roster member app", "ticks": ["Check-in with a QR code that changes and works for one scan", "Membership, locker, visits and how busy the gym is", "A reminder before the membership runs out"]}, {"h": "For staff and management", "p": "On the front-desk computer and, if you like, on a phone as an app.", "img": "app-staff", "alt": "Roster for the front desk", "ticks": ["Everyone signs in with their own password and permissions: owner, manager, front desk", "Scanning, memberships, lockers, sales and shifts", "The owner sees everything from their phone, from anywhere"]}] as AppCard[],
    fis: {"k": "Payments", "alt": "Payment at the front desk", "alt2": "Roster at the front desk", "t": "Autopay, sales tax and receipts", "p": "Members can pay their membership automatically by card, through your own Stripe account: the money goes straight to you and Roster takes no fee. At the front desk Roster adds the sales tax you set, separately for goods and memberships, and prints a clear receipt. A sales tax report shows what to file.", "flow": [["Member app", "Starts autopay with a card on Stripe’s page"], ["Stripe", "Charges the card on schedule"], ["Roster", "Extends the membership and records the payment"]], "ticks": ["Members update their card or cancel autopay in one tap", "A declined card shows up at the front desk when the member checks in", "Sales tax set separately for goods and for memberships", "Refunds instead of storno, each one logged with a name and time"], "note": "No fiscal printer in the US: receipts print on any ordinary receipt printer."} as Fis | null,
    rc: { img: 'p-shop-en', name: 'PULSE FITNESS', city: 'Zagreb', head: 'RECEIPT', rows: [['Water 16.9 oz  2 × 1.50', '3.00'], ['Protein bar', '2.50'], ['Pre-workout 10.6 oz', '29.90'], ['Sales tax 8.25%', '2.92']], total: 'TOTAL', totalN: '$38.32', pay: 'Card', payN: '38.32', foot: 'Thank you!', foot2: 'RECEIPT' } as Rc,
    ownerK: 'For the owner', ownerAlt: 'Roster check-ins at the front desk', ownerT: 'Know what happens, even when you’re not there',
    ownerP: 'From home, on holiday, on your phone: who is inside, what was taken, which shift is short and whose membership is ending. Every evening a daily report for the whole front desk.',
    ticks: ['Shifts are counted blind, each on its own', 'An honest receptionist has proof of it', 'An alert for every storno and difference'],
    scr: { inside: 'In the gym now', paid: 'Taken today', diff: 'Shift difference', paidN: '1,840', diffN: '−20', cur: 'USD', locker: 'Locker', manual: 'manual', note: 'Sample view with made-up names.', aria: 'Roster: owner’s screen',
      rows: [['Ana Petrovska', 'QR', '07:12', '14'], ['Marko Ilievski', 'QR', '07:18', '3'], ['Elena Stojanova', 'FitKit', '07:25', '22'], ['Igor Trajkov', 'm', '07:31', '']] },
    featT: 'Everything the front desk does every day', featMore: 'See more', featLess: 'See less',
    features: [
      ["Works offline", "Check-ins and payments are kept on the device and sent on their own when the internet returns, with the exact time."],
      ["Nobody trains for free", "The QR code works for one scan, and a screenshot doesn’t work. Every manual check-in is logged with name and time."],
      ["The till adds up", "Each shift is counted on its own, without the receptionist knowing what should be there. Mistakes are fixed with a storno, never deleted."],
      ["Lockers and keys", "A locker is assigned at check-in, in the men’s or women’s changing room. You see which key wasn’t returned."],
      ["Sales and stock", "Water, supplements, gear: the bill, the sales tax, the receipt and the stock in one go, with a warning when something runs low."],
      ["Group classes", "Timetable and booking in the member app. At no extra cost: tell us and we switch them on when you need them."],
      ["Your logo", "Your gym’s name and logo on every screen, for members and at the front desk."],
      ['Partner platforms', 'Guests from pass platforms are checked in with one click. A monthly report by date and name, to check against their statement.'],
      ['Autopay', 'Memberships renew by card on their own, through your Stripe account. Declined cards show up at the front desk.'],
      ['Freezing', 'A membership can be frozen when a member is ill or travelling, and the paid days are not lost.'],
      ['All your data in Excel', 'One click, whenever you like: members, payments, visits, shifts. The data is yours.'],
      ['Macedonian and English', 'For the front desk and for members, light and dark, on computer, tablet and phone.'],
    ],
    awardK: 'For members', awardT: 'Member of the Quarter gets a T-shirt, as a gift',
    awardP: ['We split the year into 4 chapters. At the end of each, Roster finds the most regular member on its own. You announce them and tell us their Instagram name and T-shirt size. We make it, with your gym’s logo and “powered by Roster”, ', 'free', ', as a gift and a thank-you from the Roster team to every member who is part of the gym’s story.'],
    awardM: 'The member and the gym share it on Instagram. Motivation for members, free advertising for you.',
    photosK: 'In the gym', photosT: 'You train. Roster runs the gym.', photosP: 'QR check-in, memberships, lockers and the wall of the day run on their own, so the front desk has time for people.', photosAlt: ['Roster T-shirt 1', 'Roster T-shirt 2', 'Roster T-shirt 3'],
    wallK: 'New for members', wallT: 'The wall of the day: photos from the gym only',
    wallP: 'Members post a photo only while they are inside your gym. Roster puts a stamp on every photo that cannot be changed: check-in time, visits this month and weeks in a row. Not just another story, but proof they trained.',
    wallM: 'The wall starts empty every day. Other members give a 💪, and the front desk sees every photo with one click and hides it if it is not right.',
    shotsK: 'Branding example', shotsT: 'See the app',
    shotsP: 'Real Roster screens, branded for American Iron Gym.',
    shots: [
      ['d-dashboard', 'Overview', 'Everything at a glance: who is inside, revenue this month, the busiest hours and warnings.'],
      ['d-checkin', 'Check-in', 'The member’s QR code is scanned with a laptop or phone camera. A manual entry is always logged with a name.'],
      ['d-lockers', 'Lockers', 'Men’s lockers in blue, women’s in pink. Roster hands out a free locker and remembers who kept the key.'],
      ['d-member', 'Members', 'A member card: visits, payments, freezing and renewing in one click.'],
      ['d-audit', 'Oversight', 'Cash per staff member, open shifts and every event with a name and time.'],
      ['d-revenue', 'Revenue', 'Revenue this month and last, and the sales tax report by month or quarter, ready for filing.'],
    ] as [string, string, string][],
    phonesT: 'The member app',
    phones: [
      ['p-member', 'My QR', 'The code changes and works for one scan.'],
      ['p-trainer', 'Digital trainer', 'Answers about machines, programs and food.'],
      ['p-progress', 'Progress', 'Workouts, weeks in a row and badges.'],
      ['p-wall', 'Wall of the day', 'Photos from inside only, with a stamp.'],
      ['p-forum', 'Community', 'Questions, news and broken equipment reports.'],
    ] as [string, string, string][],
    wallMock4: {"who": "Martin Z.", "av": "MZ", "ago": "35 min ago", "inT": "In 20:10", "month": "visit 6 this month", "weeks": "🔥 2 weeks in a row", "cap": "", "aria": "Wall of the day, photo 1"},
    wallMock5: {"who": "Alex J.", "av": "AJ", "ago": "2 h ago", "inT": "In 17:30", "month": "visit 12 this month", "weeks": "🔥 4 weeks in a row", "cap": "KONECNO", "aria": "Wall of the day, photo 2"},
    wallMock3: { who: 'Mila K.', av: 'MK', ago: '20 min ago', inT: 'In 19:05', month: 'visit 9 this month', weeks: '🔥 3 weeks in a row', cap: 'Back day', aria: 'Wall of the day, photo 3' },
    wallMock2: { who: 'Reception', av: 'R', ago: '1 h ago', inT: 'In 06:25', month: 'visit 21 this month', weeks: '🔥 9 weeks in a row', cap: 'A workout before my shift', aria: 'Wall of the day, photo 4' },
    wallMock6: { who: 'Sara M.', av: 'SM', ago: '15 min ago', inT: 'In 07:15', month: 'visit 11 this month', weeks: '🔥 5 weeks in a row', cap: 'Leg day ✔', aria: 'Wall of the day, photo 5' },
    wallMock: { who: 'The noLMTS team', av: 'NL', ago: '5 min ago', inT: 'In 18:40', month: 'visit 14 this month', weeks: '🔥 6 weeks in a row', cap: 'The three of us before training', aria: 'Wall of the day, photo 5' },
    tee: { title: 'Member of the Quarter', month: 'Winner of Q4 2026', name: '@member.name', logo1: 'Your gym’s', logo2: 'logo', aria: 'Member of the Quarter T-shirt' },
    stepsT: 'From notebook to Roster in one day',
    steps: [
      ['Meeting', '15 minutes at your gym. We show you on your own tablet, no obligation.'],
      ['Setup', 'One hour together: prices, staff, lockers. Members come over from Excel all at once.'],
      ['Training', '15 minutes with your receptionists. All in Macedonian, with big buttons.'],
      ['The first days', 'We’re at the front desk at the busiest hours, side by side with your team.'],
    ],
    trustT: 'Your data is yours', trustPhoto: 'Some gyms have trusted us since the day they opened.', trustPhotoAlt: 'A handshake in a gym',
    trust: [['Export any time', 'All your data in one Excel file, one click, without asking anyone.'], ['A written guarantee', 'If Roster ever stops: at least 3 months’ notice, and paid time is refunded.'], ['Separate and protected', 'Each gym sees only its own data. Passwords are stored encrypted.']],
    clientsK: 'Our clients', clientsT: 'Some of our clients', clientsGo: 'View the website',
    clientsP: 'A website for your gym comes with every Roster package. Click and have a look.',
    clients: [['Pulse Fitness', '', 'https://pulse-fitness-zg.onrender.com', ''], ['noLMTS', '', 'https://nolmts-zg.onrender.com', '']] as [string, string, string, string][],
    priceN: '1', offerK: 'Free trial', offerT: 'One month free, no commitment', per: 'month free',
    offerP: 'Use Roster in your gym for a whole month, with real members. No card needed and no commitment: if it is not for you, you simply don’t continue. If you stay, you pay by the size of your gym, from $39 a month at the Christmas price. Start by January 6 and you keep the Christmas price for a whole year.',
    offerPAfter: 'Use Roster in your gym for a whole month, with real members. No card needed and no commitment: if it is not for you, you simply don’t continue. If you stay, you pay by the size of your gym, from $49 a month.',
    tiers: [['Start', 'up to 150 members', '$39', '$49'], ['Standard', 'up to 500 members', '$71', '$89'], ['Chain', 'all branches, unlimited members', 'by agreement']],
    tierHot: '★ Popular', tierXmas: 'Christmas price until Jan 6', tierWas: 'Previous price:',
    lk: {"k": "Lockers and keys", "t": "Keys at the front desk or on the lockers: your choice", "p": "Roster assigns a free locker on entry, in the men’s or women’s changing room, and remembers which member had which locker when. You choose in Settings how keys work.", "ticks": ["At the front desk: staff hand out the key and take it back, and Roster shows which keys were not returned", "On the lockers: the key stays on the locker, the member takes it and leaves it there when going", "Change it in Settings whenever you like"], "alt": "Lockers with keys", "note": "Roster manages the lockers you already have. We don’t make or sell lockers."},
    kio: {"k": "Kiosk mode", "t": "Members check themselves in", "p": "Put a tablet at the entrance and members scan the QR code from their phone. Roster checks the membership, records the visit and gives a locker. The front desk is free for other things.", "ticks": ["Works on any tablet or phone with a camera", "A clear message: welcome, expired or frozen membership", "Leaving kiosk mode needs a password"], "alt": "Roster kiosk"},
    cls: {"k": "Group classes", "t": "Timetable and booking in the app", "p": "Members see the timetable, book a place and cancel from their phone. You see who is coming and how many places are left. At no extra cost: tell us and we switch them on when you need them.", "ticks": ["A set number of places per session", "Cancel up to a set time before the class", "The front desk sees who has booked"], "alt": ["Group class 1", "Group class 2"]},
    addon: 'Group classes with booking are included in the price. Tell us and we switch them on when you need them.',
    offerS: 'Monthly prices. No long contract: stop whenever you like. Pay yearly: 10 months for 12.',
    inclK: 'In every plan:', incl: [['Member of the Quarter T-shirts', ''], ['Autopay by card in the app, through your Stripe', '']],
    faqT: 'Questions owners ask',
    faq: [
      ['Do I need to buy a scanner or special hardware?', 'No. Roster runs on the phones and computers you already have: the front desk scans the QR code with the phone or laptop camera. If you want it faster later, a USB reader costs about $70, and a screen for members at the entrance is an ordinary tablet. Your choice, not a requirement.'],
      ['What is the business website I get?', 'A modern website for your gym: prices, opening hours, location and contact, in Macedonian and English, made for phones. We build it, and it is included in the monthly price at no extra cost.'],
      ['Can members pay their membership in the app?', 'Yes. With your own Stripe account connected, a member starts autopay by card in the app and the membership renews on its own. The money goes straight to your Stripe account; Roster takes no fee. Anyone who prefers can keep paying at the front desk.'],
      ['What if the internet goes down?', 'The front desk keeps working. Everything is kept on the tablet and sent on its own when the internet is back.'],
      ['What about members without a smartphone?', 'The front desk checks them in by name in five seconds. Every manual check-in is logged: who did it and when.'],
      ['Do I need a fiscal printer or a POS system?', 'No. The US has no fiscal receipts: Roster adds the sales tax you set and prints an ordinary receipt on any receipt printer, from a computer or a phone. A sales tax report by period shows what to file. Your accountant confirms the rates.'],
      ['Does it work with pass platforms?', 'Yes. A guest from a pass platform is confirmed in their app as before, recorded in Roster with one click, and counted in the monthly report.'],
      ['How safe are the data and the app?', 'We build security in from day one, not as an afterthought. Everything travels over an encrypted connection (HTTPS), and the database runs at a professional provider, encrypted. Each gym sees only its own members: the server checks this on every request, not the app on the phone. The front desk sees only what it needs for the job; revenue and settings are for the owner and manager. Passwords are stored encrypted, so nobody can read them, not even us. A member’s QR code changes every 30 seconds and works for one scan, and signing in from a new phone has to be approved by the front desk. Every storno, manual check-in and written-off debt is logged with a name and time. Before every new version we run more than 400 automated security checks.'],
      ['What if Roster stops working?', 'You can download your data to Excel at any time. The terms promise at least 3 months’ written notice, and paid time is refunded.'],
      ['How long does it take to start?', 'One day. Setup and members in the evening, training in the morning, and the gym runs on Roster.'],
    ],
    endT: 'Shall we start?', endP: 'One hour together and your gym is on Roster. You pay nothing for the first month.', city: 'iomys, Skopje',
    foot: '© 2026 iomys · Skopje · Made in North Macedonia', theme: ['Light theme', 'Dark theme'], lang: 'Македонски',
    phone: { hello: 'Pulse Fitness', member: 'Ana Petrovska', once: 'Valid for one scan', active: 'Membership active', until: 'until 31.12 · 12-week streak' },
    canvas: 'A member’s phone rests on the reader, the QR code is read and the entry is approved',
  },
  hr: {
    sx: '-hr', perMo: 'mjesečno', billYear: 'Godišnje', billFree: '2 mjeseca gratis', billMonth: 'Mjesečno', yearLine: 'Plaćate 10 od 12 mjeseci: {total} godišnje',
    ctry: { k: 'Gdje radi Roster', t: 'Jedna aplikacija, prilagođena svakoj zemlji', p: 'Jezik, valuta i računi prate pravila zemlje u kojoj je vaša teretana.',
      list: [
        { id: 'mk', name: 'Sjeverna Makedonija', st: 'Aktivni korisnici', p: 'Na makedonskom, u denarima. Fiskalni račun ispisuje se na Synergy pisaču na recepciji, i kad naplaćujete s mobitela.', alt: 'Roster majica, Sjeverna Makedonija' },
        { id: 'hr', name: 'Hrvatska', st: 'Aktivni korisnici', p: 'Na hrvatskom, u eurima. Svaki račun ide Poreznoj upravi i dobiva JIR, bez fiskalne blagajne. OIB zaposlenika unosi se u aplikaciju.', alt: 'Djevojka s mikrofonom objašnjava u teretani, Hrvatska' },
        { id: 'us', name: 'SAD', st: 'Aktivni korisnici', p: 'Na engleskom, u dolarima. Članovi plaćaju automatski karticom preko Stripea, a Roster dodaje porez na promet koji postavite.', alt: 'Djevojka s tabletom u teretani, SAD' },
      ] },
    nav: [["Aplikacije", "aplikacii"], ["Fiskalizacija", "fiskalna"], ["Početak", "pocetok"], ["Ponuda", "ponuda"], ["Pitanja", "prasanja"]] as [string, string][], contact: 'Kontakt', home: 'Roster, početna',
    kicker: "iomys", h1a: "Softver za teretane s fiskalizacijom.", h1b: "Aplikacija za članove s vašim imenom i logom.",
    heroTicks: ["Ormarići i ključevi, grupni treninzi s rasporedom i rezervacijama u aplikaciji", "Ulaz QR kodom na vratima i podsjetnik prije isteka članarine", "Naplata s mobitela ili računala, a svaki račun ide Poreznoj upravi i dobiva JIR", "Pregled za vas: tko je ušao, tko je platio i koliko je teretana puna, i kad niste tamo"],
    lead: "Članovi, QR ulazi, ormarići, uplate, smjene i fiskalni računi na jednom mjestu. Aplikacija za članove nosi ime i logo vaše teretane. Radi na računalima i mobitelima koje već imate.",
    cta: 'Dogovorite besplatni sastanak', copied: 'Kopirano',
    sheet: { t: 'Besplatni sastanak', p: 'Prvi mjesec je besplatan. Povucite gore.', pDown: 'Povucite dolje za zatvaranje.', open: 'Otvori kontakt', close: 'Zatvori kontakt' },
    form: { name: 'Ime i prezime', gym: 'Teretana i grad', reply: 'Email ili telefon za odgovor', msg: 'Poruka', msgPh: 'Npr. imamo oko 200 članova i želimo vidjeti kako radi QR ulaz.', send: 'Pošalji', sending: 'Šaljem…', ok: 'Hvala! Poruka je stigla, javit ćemo vam se u roku od jednog radnog dana.', err: 'Poruka nije poslana. Pišite nam izravno na', or: 'ili nam pišite na', subject: 'Roster: nova poruka s web stranice' },
    facts: [["3 zemlje", "aktivni korisnici"], ["1 mjesec", "besplatno"], ["1 dan", "do početka rada"]],
    midT: "Želite li ga vidjeti u svojoj teretani?",
    brandNote: "Zasloni su u tamnoj verziji, s brendiranjem American Iron Gyma. Teretana je pristala da je prikažemo kao primjer brendiranja. Imena članova su izmišljena.", appsK: "Dvije aplikacije", appsT: "Jedna za članove, jedna za vaš tim",
    apps: [{"h": "Za članove", "p": "Otvara se preko QR koda s plakata, bez trgovine aplikacija.", "img": "p-member", "alt": "Roster aplikacija za članove", "ticks": ["Ulaz QR kodom koji se mijenja i vrijedi za jedno skeniranje", "Članarina, ormarić, dolasci i koliko je teretana puna", "Podsjetnik prije isteka članarine"]}, {"h": "Za zaposlenike i upravu", "p": "Na računalu na recepciji, a po želji i na mobitelu, kao aplikacija.", "img": "app-staff", "alt": "Roster za recepciju", "ticks": ["Svatko se prijavljuje svojom lozinkom i ovlastima: vlasnik, menadžer, recepcija", "Skeniranje, članarine, ormarići, prodaja i smjene", "Vlasnik vidi sve sa svog mobitela, s bilo kojeg mjesta"]}] as AppCard[],
    fis: {"k": "Fiskalizacija", "online": {"h": "Online plaćanje članarine, po želji", "p": "Već radi kod naših klijenata u SAD-u. Za Hrvatsku pripremamo povezivanje.", "go": "Javite nam se"}, "alt": "Plaćanje na recepciji", "alt2": "Roster na recepciji", "t": "Fiskalni račun bez fiskalne blagajne", "p": "Roster fiskalizira svaki račun u gotovini ili karticom izravno kod Porezne uprave i dobiva JIR. Naplatite članarinu ili proizvod s bilo kojeg mobitela ili računala, a račun se sam ispiše na običnom termalnom pisaču na recepciji, sa ZKI, JIR i QR kodom.", "flow": [["Mobitel ili računalo", "Naplata članarine ili proizvoda"], ["Porezna uprava", "Roster šalje račun i dobiva JIR"], ["Recepcija", "Pisač ispisuje račun s QR kodom"]], "ticks": ["Bez interneta račun dobiva ZKI odmah, a Roster ga sam pošalje kasnije", "Storno i promjena gotovina ↔ kartica jednim klikom", "Član vidi svoje račune s QR kodom u aplikaciji", "Vaš postojeći FINA certifikat, a svaki zaposlenik sa svojim OIB-om"], "note": "Novo: fiskalizacija kreće s prvim teretanama u probnoj fazi."} as Fis | null,
    rc: { img: 'p-shop-hr', name: 'PULSE FITNESS', city: 'Zagreb', head: 'RAČUN 128/TER1/1', rows: [['Voda 0,5 l  2 × 1,50', '3,00'], ['Proteinska pločica', '2,50'], ['Pre-workout 300 g', '29,90']], total: 'UKUPNO', totalN: '35,40 EUR', pay: 'Kartica (K)', payN: '35,40', foot: 'PDV 25%: 7,08 · ZKI · JIR', foot2: 'FISKALIZIRANO' } as Rc,
    ownerK: 'Za vlasnika', ownerAlt: 'Roster ulazi na recepciji', ownerT: 'Znajte što se događa, i kad niste tamo',
    ownerP: 'Od kuće, s godišnjeg, s mobitela: tko je unutra, koliko je naplaćeno, kojoj smjeni fali i kome ističe članarina. Svaku večer dnevni izvještaj za cijelu recepciju.',
    ticks: ['Smjene se broje naslijepo, svaka zasebno', 'Pošten recepcionar ima dokaz za to', 'Upozorenje za svaki storno i razliku'],
    scr: { inside: 'Sada u teretani', paid: 'Naplaćeno danas', diff: 'Razlika u smjeni', paidN: '300', diffN: '−3', cur: '€', locker: 'Ormarić', manual: 'ručno', note: 'Primjer prikaza s izmišljenim imenima.', aria: 'Roster: zaslon vlasnika',
      rows: [['Ana Petrovska', 'QR', '07:12', '14'], ['Marko Ilievski', 'QR', '07:18', '3'], ['Elena Stojanova', 'FitKit', '07:25', '22'], ['Igor Trajkov', 'r', '07:31', '']] },
    featT: 'Sve što recepcija radi svaki dan', featMore: 'Prikaži više', featLess: 'Prikaži manje',
    features: [
      ["Radi i bez interneta", "Ulazi i uplate čuvaju se na uređaju i šalju se sami kad se internet vrati, s točnim vremenom."],
      ["Nitko ne trenira besplatno", "QR kod vrijedi za jedno skeniranje, a snimka zaslona ne radi. Svaki ručni ulaz bilježi se s imenom i vremenom."],
      ["Blagajna se slaže", "Svaka smjena broji se zasebno, a da recepcionar ne zna koliko bi trebalo biti. Greške se ispravljaju stornom, nikad brisanjem."],
      ["Ormarići i ključevi", "Ormarić se dodjeljuje pri ulazu, u muškoj ili ženskoj svlačionici. Vidite koji ključ nije vraćen."],
      ["Prodaja i zaliha", "Voda, suplementi, oprema: fiskalni račun i zaliha odjednom, s upozorenjem kad nešto ponestaje."],
      ["Grupni treninzi", "Raspored i rezervacija u aplikaciji za članove. Bez doplate: javite nam i uključujemo ih kad vam zatrebaju."],
      ["Vaš logo", "Ime i logo vaše teretane na svakom zaslonu, kod članova i na recepciji."],
      ['FitKit i partneri', 'FitKit gosti ulaze jednim klikom. Mjesečni izvještaj po datumu i imenu, za usporedbu s njihovim obračunom.'],
      ['Fiskalizacija', 'Svaki račun dobiva JIR od Porezne uprave, a ispisuje se na običnom pisaču na recepciji, i s mobitela.'],
      ['Zamrzavanje', 'Članarina se može zamrznuti kad je član bolestan ili na putu, a plaćeni dani se ne gube.'],
      ['Svi podaci u Excelu', 'Jednim klikom, kad god želite: članovi, uplate, dolasci, smjene. Podaci su vaši.'],
      ['Makedonski i engleski', 'Za recepciju i za članove, svijetla i tamna tema, na računalu, tabletu i mobitelu.'],
    ],
    awardK: 'Za članove', awardT: 'Član tromjesečja dobiva majicu, na dar',
    awardP: ['Godinu dijelimo na 4 poglavlja. Na kraju svakog Roster sam pronalazi najredovitijeg člana. Vi ga objavite i javite nam njegovo Instagram ime i veličinu majice. Mi je izrađujemo, s logom vaše teretane i „powered by Roster”, ', 'besplatno', ', kao dar i zahvalu Roster tima svakom članu koji je dio priče teretane.'],
    awardM: 'Član i teretana dijele je na Instagramu. Motivacija za članove, besplatna reklama za vas.',
    photosK: 'U teretani', photosT: 'Ti treniraj. Roster vodi teretanu.', photosP: 'Prijava QR kodom, članarine, ormarići i Zid dana rade sami, pa recepciji ostaje vremena za ljude.', photosAlt: ['Roster majica 1', 'Roster majica 2', 'Roster majica 3'],
    wallK: 'Novo za članove', wallT: 'Zid dana: samo fotografije iz teretane',
    wallP: 'Članovi objavljuju fotografiju samo dok su u vašoj teretani. Roster na svaku fotografiju stavlja pečat koji se ne može promijeniti: vrijeme ulaska, dolasci ovaj mjesec i tjedni zaredom. Ne još jedan story, nego dokaz da su trenirali.',
    wallM: 'Zid svaki dan počinje prazan. Drugi članovi daju 💪, a recepcija jednim klikom vidi svaku fotografiju i sakrije je ako nije u redu.',
    shotsK: 'Primjer brendiranja', shotsT: 'Pogledajte aplikaciju',
    shotsP: 'Pravi zasloni Rostera, s brendiranjem American Iron Gyma.',
    shots: [
      ['d-dashboard', 'Pregled', 'Sve na prvi pogled: tko je unutra, prihod ovaj mjesec, najprometniji sati i upozorenja.'],
      ['d-checkin', 'Ulazi', 'QR kod člana skenira se kamerom laptopa ili mobitela. Ručni ulaz uvijek se bilježi s imenom.'],
      ['d-lockers', 'Ormarići', 'Muški ormarići plavi, ženski rozi. Roster dodjeljuje slobodan ormarić i pamti tko je zadržao ključ.'],
      ['d-member', 'Članovi', 'Kartica člana: dolasci, uplate, zamrzavanje i produženje jednim klikom.'],
      ['d-audit', 'Nadzor', 'Gotovina po zaposleniku, otvorene smjene i svaki događaj s imenom i vremenom.'],
      ['d-revenue', 'Prihodi', 'Prihod ovaj i prošli mjesec, po gotovini i kartici, s partnerskim dolascima zasebno.'],
    ] as [string, string, string][],
    phonesT: 'Aplikacija za članove',
    phones: [
      ['p-member', 'Moj QR', 'Kod se mijenja i vrijedi za jedno skeniranje.'],
      ['p-trainer', 'Digitalni trener', 'Odgovara o spravama, programima i prehrani.'],
      ['p-progress', 'Napredak', 'Treninzi, tjedni zaredom i značke.'],
      ['p-wall', 'Zid dana', 'Fotografije samo iznutra, s pečatom.'],
      ['p-forum', 'Zajednica', 'Pitanja, novosti i prijave neispravne opreme.'],
    ] as [string, string, string][],
    wallMock4: {"who": "Martin Z.", "av": "MZ", "ago": "prije 35 min", "inT": "Ulaz 20:10", "month": "6. dolazak ovaj mjesec", "weeks": "🔥 2 tjedna zaredom", "cap": "", "aria": "Zid dana, fotografija 1"},
    wallMock5: {"who": "Alex J.", "av": "AJ", "ago": "prije 2 sata", "inT": "Ulaz 17:30", "month": "12. dolazak ovaj mjesec", "weeks": "🔥 4 tjedna zaredom", "cap": "KONECNO", "aria": "Zid dana, fotografija 2"},
    wallMock3: { who: 'Mila K.', av: 'MK', ago: 'prije 20 min', inT: 'Ulaz 19:05', month: '9. dolazak ovaj mjesec', weeks: '🔥 3 tjedna zaredom', cap: 'Dan za leđa', aria: 'Zid dana, fotografija 3' },
    wallMock2: { who: 'Recepcija', av: 'R', ago: 'prije 1 h', inT: 'Ulaz 06:25', month: '21. dolazak ovaj mjesec', weeks: '🔥 9 tjedana zaredom', cap: 'Trening prije smjene', aria: 'Zid dana, fotografija 4' },
    wallMock6: { who: 'Sara M.', av: 'SM', ago: 'prije 15 min', inT: 'Ulaz 07:15', month: '11. dolazak ovaj mjesec', weeks: '🔥 5 tjedana zaredom', cap: 'Leg day ✔', aria: 'Zid dana, fotografija 5' },
    wallMock: { who: 'Tim noLMTS', av: 'NL', ago: 'prije 5 min', inT: 'Ulaz 18:40', month: '14. dolazak ovaj mjesec', weeks: '🔥 6 tjedana zaredom', cap: 'Nas troje prije treninga', aria: 'Zid dana, fotografija 5' },
    tee: { title: 'Član tromjesečja', month: 'Pobjednik Q4 2026', name: '@ime.clana', logo1: 'Logo vaše', logo2: 'teretane', aria: 'Majica za člana tromjesečja' },
    stepsT: 'Od bilježnice do Rostera u jednom danu',
    steps: [
      ['Sastanak', '15 minuta u vašoj teretani. Pokazujemo vam na vašem tabletu, bez obveze.'],
      ['Postavljanje', 'Jedan sat zajedno: cijene, zaposlenici, ormarići. Članovi se prenose iz Excela odjednom.'],
      ['Obuka', '15 minuta s vašim recepcionarima. Jednostavno, s velikim gumbima.'],
      ['Prvi dani', 'Na recepciji smo u najprometnijim satima, rame uz rame s vašim timom.'],
    ],
    trustT: 'Vaši podaci su vaši', trustPhoto: 'Neke teretane nam vjeruju od dana otvaranja.', trustPhotoAlt: 'Rukovanje u teretani',
    trust: [['Izvoz bilo kada', 'Svi vaši podaci u jednoj Excel datoteci, jednim klikom, bez pitanja ikoga.'], ['Pisano jamstvo', 'Ako Roster ikad prestane s radom: najmanje 3 mjeseca unaprijed obavijest, a plaćeno vrijeme se vraća.'], ['Odvojeno i zaštićeno', 'Svaka teretana vidi samo svoje podatke. Lozinke se čuvaju šifrirane.']],
    clientsK: 'Naši klijenti', clientsT: 'Neki od naših klijenata', clientsGo: 'Pogledajte web stranicu',
    clientsP: 'Web stranica za vašu teretanu dolazi uz svaki Roster paket. Kliknite i pogledajte.',
    clients: [['Pulse Fitness', '', 'https://pulse-fitness-zg.onrender.com', ''], ['noLMTS', '', 'https://nolmts-zg.onrender.com', '']] as [string, string, string, string][],
    priceN: '1', offerK: 'Besplatna proba', offerT: 'Mjesec dana besplatno, bez obveze', per: 'mjesec besplatno',
    offerP: 'Koristite Roster u svojoj teretani cijeli mjesec, s pravim članovima. Bez kartice i bez obveze: ako vam ne odgovara, jednostavno ne nastavljate. Ako ostanete, plaćate prema broju članova, od 31 € mjesečno po božićnoj cijeni, s uključenom fiskalizacijom. Ako počnete do 6. siječnja, božićna cijena vam ostaje cijelu godinu.',
    offerPAfter: 'Koristite Roster u svojoj teretani cijeli mjesec, s pravim članovima. Bez kartice i bez obveze: ako vam ne odgovara, jednostavno ne nastavljate. Ako ostanete, plaćate prema broju članova, od 39 € mjesečno, s uključenom fiskalizacijom.',
    tiers: [['Start', 'do 150 članova', '31 €', '39 €'], ['Standard', 'do 500 članova', '47 €', '59 €'], ['Lanac', 'sve poslovnice, neograničeno članova', 'po dogovoru']],
    tierHot: '★ Najpopularnije', tierXmas: 'Božićna cijena do 6. siječnja', tierWas: 'Prethodna cijena:',
    lk: {"k": "Ormarići i ključevi", "t": "Ključ na recepciji ili na ormariću: vi birate", "p": "Roster sam dodjeljuje slobodan ormarić pri ulazu, u muškoj ili ženskoj svlačionici, i pamti koji je član kada imao koji ormarić. Kako rade ključevi, birate u postavkama.", "ticks": ["Na recepciji: recepcija daje i prima ključ, a Roster pokazuje koji ključ nije vraćen", "Na ormarićima: ključ stoji na ormariću, član ga uzme i ostavi ondje kad odlazi", "Mijenja se u postavkama, kad god želite"], "alt": "Ormarići s ključevima", "note": "Roster vodi ormariće koje već imate. Ne izrađujemo i ne prodajemo ormariće."},
    kio: {"k": "Način kiosk", "t": "Članovi se sami prijavljuju", "p": "Stavite tablet na ulaz, a član skenira QR kod s mobitela. Roster provjerava vrijedi li članarina, bilježi ulaz i dodjeljuje ormarić. Recepcija je slobodna za druge poslove.", "ticks": ["Radi na svakom tabletu ili mobitelu s kamerom", "Jasna poruka: dobrodošli, istekla ili zamrznuta članarina", "Izlaz iz kioska samo lozinkom"], "alt": "Roster kiosk"},
    cls: {"k": "Grupni treninzi", "t": "Raspored i rezervacije u aplikaciji", "p": "Članovi vide raspored, rezerviraju mjesto i otkazuju s mobitela. Vi vidite tko dolazi i koliko je mjesta ostalo. Bez doplate: javite nam i uključujemo ih kad vam zatrebaju.", "ticks": ["Ograničen broj mjesta po terminu", "Otkazivanje do određenog vremena prije treninga", "Recepcija vidi popis prijavljenih"], "alt": ["Grupni trening 1", "Grupni trening 2"]},
    addon: 'Grupni treninzi s rezervacijom uključeni su u cijenu. Javite nam i uključujemo ih kad vam zatrebaju.',
    offerS: 'Mjesečne cijene. Bez dugog ugovora: prestanite kad god želite. Godišnje plaćanje: 10 mjeseci za 12.',
    inclK: 'U svakom paketu:', incl: [['Majice za člana tromjesečja', ''], ['Plaćanje članarine u aplikaciji', 'uskoro']],
    faqT: 'Pitanja koja vlasnici postavljaju',
    faq: [
      ['Trebam li kupiti skener ili posebnu opremu?', 'Ne. Roster radi na mobitelima i računalima koje već imate: recepcija skenira QR kod kamerom mobitela ili laptopa. Ako kasnije želite brže, USB čitač košta oko 70 €, a zaslon za članove na ulazu je običan tablet. Vaš izbor, ne obveza.'],
      ['Kakvu poslovnu web stranicu dobivam?', 'Modernu web stranicu za vašu teretanu: cijene, radno vrijeme, lokacija i kontakt, prilagođena mobitelima. Mi je izrađujemo i uključena je u mjesečnu cijenu bez dodatnog troška.'],
      ['Mogu li članovi platiti članarinu u aplikaciji?', 'Uskoro. Ako želite, član će moći produžiti članarinu karticom izravno u aplikaciji, a vi ćete uplatu vidjeti odmah. Vaš je izbor: tko želi, može i dalje plaćati na recepciji.'],
      ['Što ako padne internet?', 'Recepcija radi dalje. Sve se čuva na tabletu i šalje samo kad se internet vrati.'],
      ['Što s članovima bez pametnog telefona?', 'Recepcija ih upisuje po imenu za pet sekundi. Svaki ručni ulaz se bilježi: tko ga je napravio i kada.'],
      ['Izdaje li Roster fiskalne račune?', 'Da. Svaki račun u gotovini ili karticom Roster šalje Poreznoj upravi i dobiva JIR, bez fiskalne blagajne. Račun se ispisuje na običnom termalnom pisaču na recepciji, a član ga vidi i u aplikaciji s QR kodom. Fiskalizacija kreće s prvim teretanama u probnoj fazi.'],
      ['Trebam li novi certifikat?', 'Ne. Koristite FINA certifikat za fiskalizaciju koji već imate za sadašnji program. Učitate ga u Postavkama i Roster potpisuje račune u ime vaše tvrtke. Oznaku poslovnog prostora i naplatnog uređaja dogovaramo zajedno s vašim knjigovođom.'],
      ['Što ako nema interneta kod naplate?', 'Račun se izdaje odmah, sa zaštitnim kodom (ZKI), a Roster ga sam pošalje Poreznoj upravi čim se veza vrati.'],
      ['Radi li s FitKitom?', 'Da. Dolazak se potvrđuje u FitKit aplikaciji kao i dosad, bilježi se u Rosteru jednim klikom i ulazi u mjesečni izvještaj.'],
      ['Koliko su sigurni podaci i aplikacija?', 'Sigurnost gradimo od prvog dana, ne dodajemo je naknadno. Sve ide preko šifrirane veze (HTTPS), a baza je kod profesionalnog pružatelja i šifrirana je. Svaka teretana vidi samo svoje članove: to provjerava poslužitelj pri svakom zahtjevu, ne aplikacija na mobitelu. Recepcija vidi samo ono što joj treba za posao, a prihode i postavke vidi samo vlasnik, odnosno menadžer. Lozinke se čuvaju šifrirane, pa ih nitko ne može pročitati, ni mi. QR kod člana mijenja se svakih 30 sekundi i vrijedi za jedno skeniranje, a prijavu s novog mobitela mora odobriti recepcija. Svaki storno, ručni ulaz i otpisani dug bilježi se s imenom i vremenom. Prije svake nove verzije pokrećemo više od 400 automatskih sigurnosnih provjera.'],
      ['Što ako Roster prestane s radom?', 'Svoje podatke možete preuzeti u Excel bilo kada. Uvjeti jamče najmanje 3 mjeseca pisane obavijesti, a plaćeno vrijeme se vraća.'],
      ['Koliko traje početak?', 'Jedan dan. Postavljanje i članovi navečer, obuka ujutro, i teretana radi na Rosteru.'],
    ],
    endT: 'Krenemo?', endP: 'Jedan sat zajedno i vaša teretana je na Rosteru. Prvi mjesec ne plaćate ništa.', city: 'iomys, Skopje',
    foot: '© 2026 iomys · Skopje · Izrađeno u Sjevernoj Makedoniji', theme: ['Svijetla tema', 'Tamna tema'], lang: 'Jezik',
    phone: { hello: 'Pulse Fitness', member: 'Ana Petrovska', once: 'Vrijedi za jedno skeniranje', active: 'Članarina aktivna', until: 'do 31.12 · niz od 12 tjedana' },
    canvas: 'Mobitel člana prislanja se na čitač, QR kod se očita i ulaz je odobren',
  },
}
export type Dict = typeof T.mk

/** Reveal on scroll. */
function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={'reveal ' + (on ? 'in ' : '') + className} style={{ transitionDelay: delay + 'ms' }}>{children}</div>
}

/** A card that leans toward the pointer, in 3D. */
function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const move = (e: React.PointerEvent) => {
    const el = ref.current; if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    el.classList.add('live')
    el.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 10}deg) translateZ(0)`
    el.style.setProperty('--gx', (x + 0.5) * 100 + '%'); el.style.setProperty('--gy', (y + 0.5) * 100 + '%')
  }
  const leave = () => { const el = ref.current; if (el) { el.classList.remove('live'); el.style.transform = '' } }
  return <div ref={ref} className={'tilt ' + className} onPointerMove={move} onPointerLeave={leave}>{children}</div>
}

function Logo({ size = 34 }: { size?: number }) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
        <rect width="48" height="48" rx="12" fill="#FF4D2E" />
        <g fill="#111315" transform="translate(24 24) rotate(-28) scale(1.45) translate(-12 -12)">
          <rect x="7.5" y="10.9" width="9" height="2.2" rx="1.1" /><rect x="1.6" y="8.2" width="2.4" height="7.6" rx="1.1" opacity=".75" />
          <rect x="4.4" y="5.4" width="3.3" height="13.2" rx="1.4" /><rect x="16.3" y="5.4" width="3.3" height="13.2" rx="1.4" />
          <rect x="20" y="8.2" width="2.4" height="7.6" rx="1.1" opacity=".75" />
        </g>
      </svg>
      {HOLIDAY_HAT && XMAS && <img className="logo-hat" src="/santa-hat.svg" alt="" width={Math.round(size * 0.82)} height={Math.round(size * 0.72)} style={{ top: -size * 0.36, left: -size * 0.2 }} />}
      <b>Roster</b>
    </span>
  )
}

const SHOT: Record<string, [number, number]> = { 'p-member': [540, 1169], 'd-dashboard': [1600, 1000], 'app-staff': [800, 560] }

function MidCta({ t }: { t: Dict }) {
  return <Reveal className="midcta band"><p>{t.midT}</p><a className="btn primary" href="#kontakt">{t.cta}</a></Reveal>
}

function CallButton({ t, big }: { t: Dict; big?: boolean }) {
  return (
    <span className="call">
      <a className={'btn primary' + (big ? ' big' : '')} href="#kontakt">{t.cta}</a>
      <a className="btn ghost" href={'mailto:' + EMAIL}>{EMAIL}</a>
    </span>
  )
}

// what the form data is used for, next to the form, with a link to the privacy policy
/** Online membership payments: the photo with an iPhone-style notification, and the honest status (live in the US, next at home). */
// "Where Roster works" cards: each card always in its own country's language, whatever the page language
// Review of the week: a real client's words, exactly as he wrote them (kept in English on every language).
const REVIEW = {
  quote: 'Top-notch technical support! We use Roster for our weekly group training sessions and new member check-ins. So far, David has been our go-to remote support guy, helping us out from across the globe!',
  name: 'Felix Scharf', role: 'Owner, American Iron Gym · Pittsburgh, PA', url: 'https://theamericanirongym.com/', site: 'theamericanirongym.com',
}
const REVIEW_T: Record<Lang, { k: string; t: string; since: string; note: string }> = {
  mk: { k: 'Прашајте ги клиентите', t: 'Рецензија на неделата', since: 'Користи Roster од декември 2026', note: 'Рецензијата е на оригиналниот јазик, без превод, за да остане автентична.' },
  en: { k: 'Ask the clients', t: 'Review of the week', since: 'Using Roster since December 2026', note: '' },
  hr: { k: 'Pitajte klijente', t: 'Recenzija tjedna', since: 'Koristi Roster od prosinca 2026.', note: 'Recenzija je na izvornom jeziku, bez prijevoda, radi autentičnosti.' },
}
const CTRY_FLAG: Record<string, string> = { mk: '🇲🇰', hr: '🇭🇷', us: '🇺🇸' }
const CTRY_LANG: [string, Lang][] = [['mk', 'mk'], ['hr', 'hr'], ['us', 'en']]

const PAY: Record<Lang, { k: string; h: string; p: string; ticks: string[]; go: string; now: string; paid: string; msg: string; alt: string }> = {
  mk: { k: 'Онлајн плаќање', h: 'Членарината се плаќа од телефон, по желба', p: 'Веќе работи кај нашите клиенти во САД. За Македонија го поврзуваме преку вашата банка. Не е задолжително, вие одлучувате дали ќе го вклучите.', ticks: ['Членот плаќа со картичка, од апликацијата', 'Автоматска обнова пред да истече членарината', 'Членот го откажува кога сака, со едно копче', 'Парите одат директно на сметката на теретаната'], go: 'Пријавете интерес', now: 'сега', paid: 'Платено. Важи до 28 јануари.', msg: 'Членарината е обновена. Влегуваш со QR‑кодот, како и секогаш.', alt: 'Елена се смее, со микрофон во теретана' },
  en: { k: 'Online payments', h: 'Members pay from their phone, if you want', p: 'Already live at our clients in the US. It is optional: you decide whether to turn it on for your gym.', ticks: ['Members pay by card in the app', 'Automatic renewal before the membership runs out', 'Members cancel anytime with one tap', 'The money goes straight to the gym’s account'], go: 'Ask about it', now: 'now', paid: 'Paid. Valid until January 28.', msg: 'Your membership is renewed. Check in with your QR code, as always.', alt: 'Elena smiling, holding a microphone in a gym' },
  hr: { k: 'Online plaćanje', h: 'Članarina se plaća s mobitela, po želji', p: 'Već radi kod naših klijenata u SAD-u. Za Hrvatsku pripremamo povezivanje. Nije obavezno, vi odlučujete hoćete li ga uključiti.', ticks: ['Član plaća karticom, u aplikaciji', 'Automatska obnova prije isteka članarine', 'Član otkazuje kad želi, jednim klikom', 'Novac ide izravno na račun teretane'], go: 'Javite nam se', now: 'sada', paid: 'Plaćeno. Vrijedi do 28. siječnja.', msg: 'Članarina je obnovljena. Ulaziš QR kodom, kao i uvijek.', alt: 'Elena se smije, s mikrofonom u teretani' },
}
const ASK: Record<Lang, { chip: string; alt: string }> = {
  mk: { chip: 'Прашајте нè сè што ве интересира.', alt: 'Елена зборува на микрофон во теретана' },
  en: { chip: 'Ask us anything.', alt: 'Elena talking into a microphone in a gym' },
  hr: { chip: 'Pitajte nas sve što vas zanima.', alt: 'Elena govori u mikrofon u teretani' },
}
/** What the owner gets in every plan, on each price card; the chain adds all its branches. */
const TIER_INC: Record<Lang, { all: string[]; chain: string; std: string }> = {
  mk: { all: ['Членови, членарини и QR влез', 'Фискални сметки од рецепција', 'Апликација за членовите', 'Сопствен дигитален тренер', 'Бизнис-сајт за вашата теретана', 'Обука и поддршка од нас'], chain: 'Сите подружници, една цена', std: 'Roster маички' },
  en: { all: ['Members, memberships and QR check-in', 'Front desk payments and receipts', 'An app for your members', 'Your own digital trainer', 'A business website for your gym', 'Training and support from us'], chain: 'All your branches, one price', std: 'Roster T-shirts' },
  hr: { all: ['Članovi, članarine i QR ulaz', 'Fiskalizacija računa, bez fiskalne blagajne', 'Aplikacija za članove', 'Vlastiti digitalni trener', 'Poslovna web stranica za vašu teretanu', 'Obuka i podrška od nas'], chain: 'Sve poslovnice, jedna cijena', std: 'Roster majice' },
}
const FORM_PRIV: Record<Lang, [string, string]> = { mk: ['Податоците ги користиме само за да ви одговориме.', 'Приватност'], en: ['We use these details only to reply to you.', 'Privacy'], hr: ['Podatke koristimo samo da vam odgovorimo.', 'Privatnost'] }

function ContactForm({ t }: { t: Dict }) {
  const f = t.form
  const lg: Lang = t.sx === '-en' ? 'en' : t.sx === '-hr' ? 'hr' : 'mk'
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle')
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    if (data.get('_honey')) return
    setState('sending')
    try {
      const r = await fetch(FORM_URL, { method: 'POST', headers: { Accept: 'application/json' }, body: data })
      const j = await r.json().catch(() => ({}))
      if (!r.ok || j.success === false || j.success === 'false') throw new Error()
      setState('ok'); e.currentTarget?.reset?.()
    } catch { setState('err') }
  }
  if (state === 'ok') return <p className="form-ok" role="status">{f.ok}</p>
  return (
    <form className="cform" onSubmit={submit}>
      <input type="hidden" name="_subject" value={f.subject} />
      <input type="hidden" name="_template" value="table" />
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <label>{f.name}<input name="name" required autoComplete="name" /></label>
      <label>{f.gym}<input name="gym" autoComplete="organization" /></label>
      <label className="wide">{f.reply}<input name="reply" required /></label>
      <label className="wide">{f.msg}<textarea name="message" rows={4} placeholder={f.msgPh} /></label>
      <button className="btn primary big wide" disabled={state === 'sending'}>{state === 'sending' ? f.sending : f.send}</button>
      {state === 'err' && <p className="form-err wide" role="alert">{f.err} <a href={'mailto:' + EMAIL}>{EMAIL}</a></p>}
      <p className="form-priv wide">{FORM_PRIV[lg][0]} <a href={LEGAL[lg].paths.privacy}>{FORM_PRIV[lg][1]}</a></p>
    </form>
  )
}

/** A peek bar at the bottom of the screen: drag or tap it up for the contact form. Built as an interruptible spring. */
function Sheet({ t }: { t: Dict }) {
  const PEEK = 84
  const el = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLDivElement>(null)
  const [open, setOpenS] = useState(false)
  const [hide, setHide] = useState(true)
  const h = useRef(600)
  const closed = () => h.current - PEEK
  const spring = useRef<Spring | null>(null)
  if (!spring.current) spring.current = new Spring(2000, (y) => {
    if (el.current) el.current.style.transform = `translate3d(0, ${y}px, 0)`
    if (back.current) back.current.style.opacity = String(Math.max(0, Math.min(1, 1 - y / Math.max(1, closed()))))
  })
  const sp = spring.current
  const openRef = useRef(false)
  const setOpen = (o: boolean) => { openRef.current = o; setOpenS(o) }
  const rest = (hidden = hide) => openRef.current ? 0 : hidden ? h.current + 40 : closed()
  useLayoutEffect(() => {
    const node = el.current; if (!node) return
    const ro = new ResizeObserver(() => { h.current = node.offsetHeight; if (!drag.current) sp.to(rest(), { damping: 1 }) })
    ro.observe(node); h.current = node.offsetHeight; sp.set(h.current + 40)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    const k = document.getElementById('kontakt')
    const f = () => setHide(scrollY < 400 || (!!k && k.getBoundingClientRect().top < innerHeight * 0.9))
    addEventListener('scroll', f, { passive: true }); f(); return () => removeEventListener('scroll', f)
  }, [])
  useEffect(() => { if (!drag.current) sp.to(rest(hide), { damping: 1, response: 0.45 }) }, [hide])
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') go(false) }
    addEventListener('keydown', esc)
    return () => { document.body.style.overflow = ''; removeEventListener('keydown', esc) }
  }, [open])
  const go = (o: boolean, velocity?: number) => {
    if (o !== openRef.current) haptic()
    setOpen(o)
    sp.to(o ? 0 : hide ? h.current + 40 : closed(), { velocity, damping: velocity && Math.abs(velocity) > 400 ? 0.8 : 1, response: 0.32 })
  }
  // dragging: 1:1 from where it was grabbed, soft past both ends, then thrown to the nearer rest point of where the flick is heading
  const drag = useRef<{ y0: number; p0: number; moved: boolean; tr: Tracker } | null>(null)
  const down = (e: React.PointerEvent) => {
    sp.stop(); (e.currentTarget as Element).setPointerCapture(e.pointerId)
    drag.current = { y0: sp.value, p0: e.clientY, moved: false, tr: new Tracker() }
  }
  const move = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return
    const dy = e.clientY - d.p0
    if (!d.moved && Math.abs(dy) < 8) return
    d.moved = true
    const raw = d.y0 + dy, c = closed()
    const y = raw < 0 ? -rubberband(-raw, h.current) : raw > c ? c + rubberband(raw - c, h.current) : raw
    sp.set(y); d.tr.push(y)
  }
  const up = () => {
    const d = drag.current; if (!d) return
    drag.current = null
    if (!d.moved) { go(!openRef.current); return }
    const v = d.tr.velocity(), land = sp.value + project(v, 0.995)
    go(Math.abs(land) < Math.abs(land - closed()), v)
  }
  const press = { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up }
  return (
    <>
      <div ref={back} className={'sheet-back' + (open ? ' on' : '')} style={{ opacity: 0 }} onClick={() => go(false)} aria-hidden="true" />
      <div ref={el} className={'sheet' + (open ? ' open' : '') + (reducedMotion() ? ' rm' : '')} role="dialog" aria-modal={open} aria-label={t.sheet.t}>
        <button className="sheet-peek" {...press} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(!openRef.current) } }}
          aria-expanded={open} aria-label={open ? t.sheet.close : t.sheet.open}>
          <span className="grab" aria-hidden="true" />
          <span className="sheet-row">
            <span className="sheet-txt"><b>{t.sheet.t}</b><small>{open ? t.sheet.pDown : t.sheet.p}</small></span>
            <span className={'sheet-arrow' + (open ? ' up' : '')} aria-hidden="true">↑</span>
          </span>
        </button>
        <div className="sheet-body" inert={!open}>
          <ContactForm t={t} />
          <p className="who">{t.form.or} <a href={'mailto:' + EMAIL}>{EMAIL}</a></p>
        </div>
      </div>
    </>
  )
}

/** A believable view of the owner's screen, built in HTML. */
function OwnerScreen({ t }: { t: Dict }) {
  const s = t.scr
  return (
    <div className="screen" aria-label={s.aria}>
      <div className="screen-top"><Logo size={22} /></div>
      <div className="kpis">
        <div><small>{s.inside}</small><b>23</b></div>
        <div><small>{s.paid}</small><b>{s.paidN} <i>{s.cur}</i></b></div>
        <div className="warn"><small>{s.diff}</small><b>{s.diffN} <i>{s.cur}</i></b></div>
      </div>
      <ul className="feed">
        {s.rows.map(([n, h, tm, l]) => (
          <li key={n}><span className="av">{n.split(' ').map((w) => w[0]).join('')}</span><span className="who"><b>{n}</b><small>{l ? s.locker + ' ' + l : '—'}</small></span>
            <span className={'tag ' + (h === 'FitKit' ? 'fk' : h === 'm' ? 'mn' : '')}>{h === 'm' ? s.manual : h}</span><time>{tm}</time></li>
        ))}
      </ul>
      <p className="screen-note">{s.note}</p>
    </div>
  )
}

/** Language picker: a small menu that grows out of its own button. */
// the Christmas offer ends after 6 January (Skopje time, UTC+1): from 7 January 00:00 the regular prices show on their own
const XMAS = Date.now() < Date.UTC(2027, 0, 6, 23)

// a yearly plan is paid at once for 10 months and runs 12: "1.490 ден." → 1.242 a month, 14.900 a year
function yearPrice(p: string, lang: Lang): { month: string; total: string } | null {
  const m = p.match(/^(\D*)([\d.,]+)(.*)$/)
  if (!m) return null
  const n = Number(m[2].replace(/[.,]/g, ''))
  const f = (x: number) => m[1] + x.toLocaleString(lang === 'en' ? 'en-US' : 'de-DE') + m[3]
  return { month: f(Math.round(n * 10 / 12)), total: f(n * 10) }
}

// Roster's motto: one line, kept in English on every language, like a brand signature
const MOTTO = 'Your gym. Your app.'

// small flags for the language menu, drawn in SVG (Windows shows letters instead of flag emoji)
function Flag({ lang }: { lang: Lang }) {
  const sh = 20 / 13
  return (
    <svg className="flag" viewBox="0 0 30 20" width="21" height="14" aria-hidden="true">
      <defs><clipPath id={'fl-' + lang}><rect width="30" height="20" rx="3" /></clipPath></defs>
      <g clipPath={'url(#fl-' + lang + ')'}>
        {lang === 'mk' && <>
          <rect width="30" height="20" fill="#D20000" />
          <g fill="#FFE600">
            <path d="M15 10L0 0h4zM15 10L0 0v3zM15 10L30 0h-4zM15 10L30 0v3zM15 10L0 20h4zM15 10L0 20v-3zM15 10L30 20h-4zM15 10L30 20v-3z" />
            <path d="M15 10L12.6 0h4.8zM15 10L12.6 20h4.8zM15 10L0 8v4zM15 10L30 8v4z" />
          </g>
          <circle cx="15" cy="10" r="3.9" fill="#D20000" /><circle cx="15" cy="10" r="3.1" fill="#FFE600" />
        </>}
        {lang === 'hr' && <>
          <rect width="30" height="20" fill="#171796" /><rect width="30" height="13.33" fill="#fff" /><rect width="30" height="6.67" fill="#FF0000" />
          <rect x="12" y="5" width="6" height="7.5" rx="0.6" fill="#fff" />
          {Array.from({ length: 20 }, (_, i) => (i % 4 + Math.floor(i / 4)) % 2 ? null : <rect key={i} x={12 + (i % 4) * 1.5} y={5 + Math.floor(i / 4) * 1.5} width="1.5" height="1.5" fill="#FF0000" />)}
        </>}
        {lang === 'en' && <>
          <rect width="30" height="20" fill="#fff" />
          {Array.from({ length: 7 }, (_, i) => <rect key={i} y={i * 2 * sh} width="30" height={sh} fill="#B22234" />)}
          <rect width="12.5" height={7 * sh} fill="#3C3B6E" />
          {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={1.8 + (i % 4) * 3} cy={1.6 + Math.floor(i / 4) * 3.2} r="0.65" fill="#fff" />)}
        </>}
      </g>
      <rect width="30" height="20" rx="3" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="0.8" />
    </svg>
  )
}

function LangMenu({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('pointerdown', out); addEventListener('keydown', esc)
    return () => { removeEventListener('pointerdown', out); removeEventListener('keydown', esc) }
  }, [open])
  const cur = LANGS.find((l) => l[0] === lang)!
  return (
    <span className="lang" ref={box}>
      <button className="tog tog-lang" onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} aria-label={'Јазик · Language · Jezik: ' + cur[2]}><Flag lang={lang} /><span>{lang}</span></button>
      <span className={'lang-menu' + (open ? ' on' : '')} role="menu" inert={!open}>
        {LANGS.map(([k, code, name]) => (
          <button key={k} role="menuitemradio" aria-checked={k === lang} className={k === lang ? 'here' : ''} onClick={() => { setLang(k); setOpen(false) }}>
            <Flag lang={k} /><b>{code}</b>{name}
          </button>
        ))}
      </span>
    </span>
  )
}

function Toggles({ t, lang, setLang, theme, setTheme }: { t: Dict; lang: Lang; setLang: (l: Lang) => void; theme: Theme; setTheme: (x: Theme) => void }) {
  return (
    <span className="toggles">
      <LangMenu lang={lang} setLang={setLang} />
      <button className="tog" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? t.theme[0] : t.theme[1]}>
        {theme === 'dark'
          ? <svg key="sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
          : <svg key="moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg>}
      </button>
    </span>
  )
}

/** Quick access to the sections on phones and tablets: a sheet from the top with the sections, language and theme. */
const MENU: Record<Lang, { open: string; close: string; items: [string, string][] }> = {
  mk: { open: 'Отвори мени', close: 'Затвори мени', items: [['Апликации', 'aplikacii'], ['Фискална каса', 'fiskalna'], ['Онлајн плаќање', 'online'], ['Понуда и цени', 'ponuda'], ['Клиенти', 'klienti'], ['Прашања', 'prasanja'], ['Контакт', 'kontakt']] },
  en: { open: 'Open menu', close: 'Close menu', items: [['Apps', 'aplikacii'], ['Front desk payments', 'fiskalna'], ['Online payments', 'online'], ['Offer and pricing', 'ponuda'], ['Clients', 'klienti'], ['FAQ', 'prasanja'], ['Contact', 'kontakt']] },
  hr: { open: 'Otvori izbornik', close: 'Zatvori izbornik', items: [['Aplikacije', 'aplikacii'], ['Fiskalizacija', 'fiskalna'], ['Online plaćanje', 'online'], ['Ponuda i cijene', 'ponuda'], ['Klijenti', 'klienti'], ['Pitanja', 'prasanja'], ['Kontakt', 'kontakt']] },
}
const MENU_ICONS: Record<string, ReactNode> = {
  aplikacii: <><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>,
  fiskalna: <><path d="M6 2.5h12v19l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5z" /><path d="M9 7.5h6M9 11h6M9 14.5h4" /></>,
  online: <><rect x="2.5" y="5.5" width="19" height="13" rx="2.5" /><path d="M2.5 10h19M6.5 15h3" /></>,
  ponuda: <><path d="M20.5 13.5 13.5 20.5a2 2 0 0 1-2.8 0L3 12.8V3h9.8l7.7 7.7a2 2 0 0 1 0 2.8z" /><circle cx="7.5" cy="7.5" r="1.3" /></>,
  klienti: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.5a6.5 6.5 0 0 1 3 5.5" /></>,
  prasanja: <><circle cx="12" cy="12" r="9.5" /><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.2-2.5 3.9" /><path d="M12 17h.01" /></>,
  kontakt: <><rect x="2.5" y="4.5" width="19" height="15" rx="2.5" /><path d="m3 6 9 7 9-7" /></>,
}
function MobileMenu({ t, lang, setLang, theme, setTheme }: { t: Dict; lang: Lang; setLang: (l: Lang) => void; theme: Theme; setTheme: (x: Theme) => void }) {
  const [open, setOpen] = useState(false)
  const m = MENU[lang]
  useEffect(() => {
    // while the menu is open the contact bar at the bottom steps away, so the language and theme buttons stay reachable
    document.body.classList.toggle('menu-open', open)
    if (!open) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('keydown', key)
    return () => { removeEventListener('keydown', key); document.body.classList.remove('menu-open') }
  }, [open])
  const go = (id: string) => (e: { preventDefault(): void }) => {
    e.preventDefault(); setOpen(false)
    // wait for the scroll lock to lift, then glide to the section
    setTimeout(() => { document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }); history.replaceState(null, '', '#' + id) }, 60)
  }
  return (
    <>
      <button className={'burger' + (open ? ' on' : '')} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mmenu" aria-label={open ? m.close : m.open}><i /><i /><i /></button>
      {typeof document !== 'undefined' && createPortal(<>
      <div className={'mmenu-back' + (open ? ' on' : '')} onClick={() => setOpen(false)} aria-hidden="true" />
      <div id="mmenu" className={'mmenu' + (open ? ' on' : '')} role="dialog" aria-modal="true" aria-label={m.open} inert={!open}>
        <button className="burger on mm-close" onClick={() => setOpen(false)} aria-label={m.close}><i /><i /><i /></button>
        <nav className="mmenu-list">
          {m.items.map(([n, id]) => (
            <a key={id} href={'#' + (id === 'kontakt' ? 'pocni' : id)} onClick={go(id === 'kontakt' ? 'pocni' : id)}>
              <span className="mm-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{MENU_ICONS[id]}</svg></span>
              <span>{n}</span>
              <svg className="mm-go" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>
            </a>
          ))}
        </nav>
        <div className="mmenu-foot">
          <Toggles t={t} lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} />
          <a className="btn primary" href="#pocni" onClick={go('pocni')}>{t.sheet.t}</a>
        </div>
      </div>
      </>, document.body)}
    </>
  )
}

const langPath = (l: Lang) => (l === 'mk' ? '/' : `/${l}/`)

// Icons for "your data is yours": export to a spreadsheet, written guarantee, separated and locked
function ParallaxBg({ src = '/photos/elena-pozadina.webp', srcSet = '/photos/elena-pozadina-800.webp 900w, /photos/elena-pozadina.webp 1696w', w = 1696, h = 2528 }: { src?: string; srcSet?: string; w?: number; h?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (reducedMotion()) return
    let raf = 0
    const tick = () => {
      raf = 0
      const el = box.current, im = img.current
      if (!el || !im) return
      const r = el.getBoundingClientRect(), vh = innerHeight
      if (r.bottom < -100 || r.top > vh + 100) return
      im.style.transform = `translate3d(0, ${((r.top + r.height / 2 - vh / 2) * -0.22).toFixed(1)}px, 0)`
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(tick) }
    tick()
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf) }
  }, [])
  return (
    <div ref={box} className="px-bg" aria-hidden="true">
      <img ref={img} src={src} srcSet={srcSet || undefined} sizes="100vw" alt="" width={w} height={h} loading="lazy" decoding="async" />
    </div>
  )
}

const TRUST_ICONS = [
  <svg key="x" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M12 11v6" /><path d="m9 14 3 3 3-3" /></svg>,
  <svg key="g" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z" /><path d="m9 12 2 2 4-4" /></svg>,
  <svg key="l" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /><path d="M12 14.5v2" /></svg>,
]

// Client logos: single-colour PNG masks (white on transparent, 120px tall), as on iomys.mk.
// w keeps the aspect ratio, s balances their optical size.
const CLIENT_LOGOS = [
  { id: 'pulse-fitness', name: 'Pulse Fitness', w: 554, s: 0.72 },
  { id: 'nolmts', name: 'noLMTS', w: 611, s: 0.74 },
  { id: 'redline-gym', name: 'Redline Gym', w: 203, s: 1.5 },
  { id: 'iron-revolution', name: 'Iron Revolution', w: 591, s: 0.8 },
  { id: 'powerhouse-gym', name: 'Powerhouse Gym', w: 178, s: 1.5 },
  { id: 'american-iron-gym', name: 'American Iron Gym', w: 136, s: 1.7 },
]

// the two Instagram slides in the members section, described per language
const AWARD_ALT: Record<Lang, [string, string]> = {
  mk: ['Member of the Quarter маичка', 'Потсетник за членовите: нотификација на телефон'],
  en: ['Member of the Quarter T-shirt', 'Member reminder: a notification on the phone'],
  hr: ['Majica za člana tromjesečja', 'Podsjetnik za članove: obavijest na mobitelu'],
}

// the people in the wall photos agreed to be shown on this website
const WALL_CONSENT: Record<Lang, string> = {
  mk: 'Луѓето на сликите се согласија да бидат прикажани на нашиот сајт.',
  en: 'The people in these photos agreed to be shown on our website.',
  hr: 'Osobe na fotografijama pristale su biti prikazane na našoj stranici.',
}

// the people in the handshake photo agreed to be shown on this website
// the hero sentence about the member app carrying the gym's own name and logo, shown in bold
/** Own-brand section: the member app carries the gym's logo and name once the gym adds its logo. */
// the door opening from the member app (Shelly relay on the gym's own electric lock), on request
const DOOR: Record<Lang, { k: string; t: string; p: string; steps: [string, string][]; ticks: string[]; note: string; cta: string; btn: string; ok: string; lock: string; alt: string }> = {
  mk: {
    k: 'По желба', t: 'Вратата се отвора од телефон',
    p: 'Ако сакате, ја поврзуваме вашата врата со Roster. Членот притиска „Отвори“ во апликацијата и вратата се отклучува, без картички, без клучеви и без турникет.',
    steps: [['Членот притиска Отвори', 'Во апликацијата со името и логото на вашата теретана.'], ['Roster проверува', 'Важечка членарина, одобрен телефон, дека е пред теретаната и работното време. Ако нешто не е во ред, вратата останува заклучена.'], ['Бравата се отклучува', 'За неколку секунди, а влезот се брои како посета.']],
    ticks: ['Рецепцијата отвора од компјутер за гости, нови членови и доставувачи', 'Секое отворање се запишува: кој, кога, и зошто не успеало', 'Мало Shelly реле на вашата електрична брава, без менување на вратата'],
    note: 'Се договара посебно со секоја теретана: каква брава имате, монтажа и цена на уредот.', cta: 'Прашајте за вашата врата',
    btn: 'Отвори: Влез', ok: 'Отворено, влези', lock: 'Shelly реле', alt: 'Копче Отвори во апликацијата за членови ја отклучува вратата на теретаната',
  },
  en: {
    k: 'On request', t: 'The door opens from the phone',
    p: 'If you want, we connect your door to Roster. The member taps “Open” in the app and the door unlocks: no cards, no keys, no turnstile.',
    steps: [['The member taps Open', 'In the app with your gym’s name and logo.'], ['Roster checks', 'A valid membership, an approved phone, that they are at the gym, and opening hours. If anything is off, the door stays locked.'], ['The lock opens', 'For a few seconds, and the entry counts as a visit.']],
    ticks: ['The front desk opens it from the computer for guests, new members and deliveries', 'Every opening is logged: who, when, and why it failed', 'A small Shelly relay on your electric lock, no new door needed'],
    note: 'Arranged with each gym: what lock you have, installation and the price of the device.', cta: 'Ask about your door',
    btn: 'Open: Entrance', ok: 'Open, come in', lock: 'Shelly relay', alt: 'The Open button in the member app unlocks the gym door',
  },
  hr: {
    k: 'Po želji', t: 'Vrata se otvaraju mobitelom',
    p: 'Ako želite, vaša vrata povezujemo s Rosterom. Član pritisne „Otvori“ u aplikaciji i vrata se otključaju, bez kartica, bez ključeva i bez okretišta.',
    steps: [['Član pritisne Otvori', 'U aplikaciji s imenom i logom vaše teretane.'], ['Roster provjerava', 'Važeću članarinu, odobreni mobitel, da je ispred teretane i radno vrijeme. Ako nešto nije u redu, vrata ostaju zaključana.'], ['Brava se otključa', 'Na nekoliko sekundi, a ulaz se broji kao dolazak.']],
    ticks: ['Recepcija otvara s računala za goste, nove članove i dostavljače', 'Svako otvaranje se bilježi: tko, kada i zašto nije uspjelo', 'Mali Shelly relej na vašoj električnoj bravi, bez mijenjanja vrata'],
    note: 'Dogovara se posebno sa svakom teretanom: kakvu bravu imate, montaža i cijena uređaja.', cta: 'Pitajte za svoja vrata',
    btn: 'Otvori: Ulaz', ok: 'Otvoreno, uđi', lock: 'Shelly relej', alt: 'Gumb Otvori u aplikaciji za članove otključava vrata teretane',
  },
}

function DoorSection({ lang }: { lang: Lang }) {
  const d = DOOR[lang]
  return (
    <section id="vrata" className="band doors">
      <div className="wl-grid2">
        <Reveal className="wl-copy">
          <p className="kicker">{d.k}</p>
          <h2 className="title">{d.t}</h2>
          <p className="wl-lead">{d.p}</p>
          <ol className="door-steps">{d.steps.map(([h, x]) => <li key={h}><b>{h}</b><span>{x}</span></li>)}</ol>
          <ul className="ticks">{d.ticks.map((y) => <li key={y}>{y}</li>)}</ul>
          <p className="door-note">{d.note}</p>
          <a className="btn primary" href="#kontakt">{d.cta}</a>
        </Reveal>
        <Reveal delay={150} className="wl-visual">
          <div className="door-pair" role="img" aria-label={d.alt}>
            <div className="door-phone" aria-hidden="true">
              <span className="door-app-top"><i /><b /></span>
              <span className="door-app-card"><b /><i /><i /></span>
              <span className="grow" />
              <span className="door-app-btn"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 21V4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5V21" /><path d="M3 21h18" /><path d="M15 12h.01" /></svg>{d.btn}</span>
              <span className="door-app-ok">✓ {d.ok}</span>
            </div>
            <span className="wl-arrow" aria-hidden="true">→</span>
            <svg className="door-art" viewBox="0 0 180 220" aria-hidden="true">
              <rect x="20" y="14" width="120" height="196" rx="6" className="door-frame" />
              <rect x="32" y="26" width="96" height="184" rx="3" className="door-leaf" />
              <circle cx="112" cy="122" r="5" className="door-knob" />
              <rect x="100" y="60" width="26" height="30" rx="5" className="door-relay" />
              <circle cx="107" cy="69" r="2.4" className="door-led" />
              <path d="M113 60c0-10 10-18 22-18" className="door-wave" />
              <path d="M113 60c0-16 16-28 34-28" className="door-wave w2" />
            </svg>
          </div>
          <p className="door-cap">{d.lock}</p>
        </Reveal>
      </div>
    </section>
  )
}

const WL: Record<Lang, { k: string; t: string; p: string; how: string; ex: string; before: string; after: string; ticks: string[]; note: string; alt: string }> = {
  mk: {
    k: 'Вашата апликација', t: 'Вашето лого. Вашето име. Без Roster.',
    p: 'Roster не го промовира своето лого кај вашите членови. Штом го прикачите вашето лого во Поставки, апликацијата за членовите е ваша.',
    how: 'Поставки → Лого на теретаната → Додај лого',
    ex: 'На пример: со логото на American Iron Gym, членовите на телефонот ја имаат иконата и името „American Iron Gym“, без Roster.',
    before: 'Пред логото', after: 'Со вашето лого',
    ticks: ['Иконата и името на почетниот екран на телефонот', 'Логото и името внатре во апликацијата и на киоскот на рецепција', 'Известувањата до членовите доаѓаат со вашата икона', 'Сликите што членовите ги споделуваат и маиците за член на месецот: само вашето лого', 'Поканата: „Активирај ја апликацијата на вашата теретана“'],
    note: 'Додека не ставите лого, апликацијата се прикажува како Roster. Условите и политиката за приватност го наведуваат iomys како обработувач на податоците, како што бара законот.',
    alt: 'Почетен екран на телефон: пред логото иконата е Roster, со логото е иконата на American Iron Gym',
  },
  en: {
    k: 'Your app', t: 'Your logo. Your name. No Roster.',
    p: "Roster doesn't promote its own logo to your members. Once you upload your logo in Settings, the member app is yours.",
    how: 'Settings → Gym logo → Add logo',
    ex: 'For example: with the American Iron Gym logo, members get the “American Iron Gym” icon and name on their phones, no Roster.',
    before: 'Before your logo', after: 'With your logo',
    ticks: ['The icon and name on the phone’s home screen', 'Your logo and name inside the app and on the front-desk kiosk', 'Notifications to members arrive with your icon', 'Photos members share and the member-of-the-month shirt: only your logo', 'The invite: “Activate the [your gym] app”'],
    note: 'Until you add a logo, the app shows as Roster. The terms and privacy policy name iomys as the data processor, as the law requires.',
    alt: 'Phone home screen: before the logo the icon is Roster, with the logo it is the American Iron Gym icon',
  },
  hr: {
    k: 'Vaša aplikacija', t: 'Vaš logo. Vaše ime. Bez Rostera.',
    p: 'Roster ne promovira svoj logo vašim članovima. Čim učitate svoj logo u Postavkama, aplikacija za članove je vaša.',
    how: 'Postavke → Logo teretane → Dodaj logo',
    ex: 'Na primjer: s logom American Iron Gyma članovi na mobitelu imaju ikonu i ime „American Iron Gym”, bez Rostera.',
    before: 'Prije loga', after: 'S vašim logom',
    ticks: ['Ikona i ime na početnom zaslonu mobitela', 'Logo i ime unutar aplikacije i na kiosku na recepciji', 'Obavijesti članovima stižu s vašom ikonom', 'Fotografije koje članovi dijele i majice za člana mjeseca: samo vaš logo', 'Pozivnica: „Aktiviraj aplikaciju vaše teretane”'],
    note: 'Dok ne dodate logo, aplikacija se prikazuje kao Roster. Uvjeti i pravila privatnosti navode iomys kao izvršitelja obrade podataka, kako zakon traži.',
    alt: 'Početni zaslon mobitela: prije loga ikona je Roster, s logom je ikona American Iron Gyma',
  },
}

function HomeScreen({ icon, name, label, on }: { icon: string; name: string; label: string; on?: boolean }) {
  return (
    <figure className={'wl-phone' + (on ? ' on' : '')}>
      <div className="wl-screen">
        <div className="wl-grid">
          {Array.from({ length: 11 }, (_, i) => <span key={i} className="wl-app" />)}
          <span className="wl-app me"><img src={icon} alt="" width={192} height={192} loading="lazy" decoding="async" /><small>{name}</small></span>
        </div>
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  )
}

const BRAND_LINE: Record<Lang, string> = {
  mk: 'Апликацијата за членовите е со името и логото на вашата теретана.',
  en: "The member app carries your gym's name and logo.",
  hr: 'Aplikacija za članove nosi ime i logo vaše teretane.',
}


const FI = {
  off: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 2l20 20" /><path d="M8.5 16.4a5 5 0 0 1 7 0" /><path d="M5 12.9a10 10 0 0 1 5.2-2.7" /><path d="M14.2 10.3A10 10 0 0 1 19 12.9" /><path d="M1.5 9.3a15 15 0 0 1 4.3-2.6" /><path d="M10.7 5.1A15 15 0 0 1 22.5 9.3" /><path d="M12 20h.01" /></svg>,
  qr: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="3.5" width="6" height="6" rx="1.2" /><rect x="14.5" y="3.5" width="6" height="6" rx="1.2" /><rect x="3.5" y="14.5" width="6" height="6" rx="1.2" /><path d="M14.5 14.5h2v2h-2zM18.5 18.5h2v2h-2zM18.5 14.5h2M14.5 19.5v1" /></svg>,
  till: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5" /><circle cx="12" cy="12" r="2.6" /><path d="M6 9.5v.01M18 14.5v.01" /></svg>,
  key: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="15" r="4" /><path d="m10.8 12.2 8.7-8.7" /><path d="m16.5 6.5 2.5 2.5" /><path d="m14 9 2 2" /></svg>,
  bag: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>,
  cal: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="M8 14h2M14 14h2M8 17h2" /></svg>,
  logo: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8L3.5 9.2l5.9-.9z" /></svg>,
  users: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 5.2a3.5 3.5 0 0 1 0 6.6" /><path d="M18 14.2a6.5 6.5 0 0 1 3.5 5.8" /></svg>,
  inv: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 17h4" /></svg>,
  card: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2.5" y="5.5" width="19" height="13" rx="2.5" /><path d="M2.5 10h19" /><path d="M6.5 15h3" /><path d="M17 15.5l1.2-1.2 1.3 1.2" /></svg>,
  rcpt: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 21z" /><path d="M9 8h6M9 12h6M9 16h3" /></svg>,
  snow: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17" /><path d="m9.5 4 2.5 2 2.5-2M9.5 20l2.5-2 2.5 2" /></svg>,
  xls: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="2.5" /><path d="M3.5 9h17M3.5 14.5h17M10 9v11.5" /></svg>,
  globe: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>,
}
// one icon per card in the same order as t.features; the 9th card differs per language
const featIcons = (lang: Lang) => [FI.off, FI.qr, FI.till, FI.key, FI.bag, FI.cal, FI.logo, FI.users, lang === 'en' ? FI.card : lang === 'hr' ? FI.rcpt : FI.inv, FI.snow, FI.xls, FI.globe]

/** ssrLang: the build renders the page to HTML ahead of time (vite.config.ts), so search engines read the text without running JavaScript. */
export default function App({ ssrLang }: { ssrLang?: Lang } = {}) {
  // the yearly plan is shown first: it saves the gym two months
  const [yearly, setYearly] = useState(true)
  const [featAll, setFeatAll] = useState(false)
  // each language has its own address: / Macedonian, /hr/ Croatian, /en/ English (see seo.config.ts)
  const [lang, setLangS] = useState<Lang>(() => {
    if (ssrLang) return ssrLang
    const ok = (v: string | null) => (LANGS.some((l) => l[0] === v) ? (v as Lang) : null)
    const fromPath = location.pathname.match(/^\/(hr|en)(\/|$)/)?.[1] as Lang | undefined
    if (fromPath) { store.set('roster.site.lang', fromPath); return fromPath }
    // an old link with ?lang=, the visitor's earlier choice, or a Croatian browser: move to that language's address
    const want = ok(new URLSearchParams(location.search).get('lang')) ?? ok(store.get('roster.site.lang')) ?? (/^(hr|bs)\b/i.test(navigator.language) ? 'hr' : 'mk')
    if (want !== 'mk') history.replaceState(null, '', langPath(want) + location.hash)
    else if (location.search.includes('lang=')) history.replaceState(null, '', '/' + location.hash)
    return want
  })
  const [theme, setThemeS] = useState<Theme>(() => ssrLang ? 'dark' : (store.get('roster.site.theme') as Theme) ?? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'))
  const setLang = (l: Lang) => { setLangS(l); store.set('roster.site.lang', l); history.pushState(null, '', langPath(l) + location.hash) }
  useEffect(() => {
    const back = () => { const m = location.pathname.match(/^\/(hr|en)(\/|$)/)?.[1] as Lang | undefined; setLangS(m ?? 'mk') }
    addEventListener('popstate', back); return () => removeEventListener('popstate', back)
  }, [])
  const setTheme = (x: Theme) => { setThemeS(x); store.set('roster.site.theme', x) }
  useEffect(() => { document.documentElement.lang = lang; document.title = PAGES[lang].title; document.querySelector('meta[name=description]')?.setAttribute('content', PAGES[lang].desc) }, [lang])
  useEffect(() => { document.documentElement.dataset.theme = theme; document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#111315' : '#F3F4F1') }, [theme])
  const t = T[lang]
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => { const f = () => setScrolled(scrollY > 20); addEventListener('scroll', f, { passive: true }); f(); return () => removeEventListener('scroll', f) }, [])
  const [open, setOpen] = useState<number | null>(0)
  const ids = t.nav.map((n) => n[1])
  // wayfinding: the menu shows which part of the page you are in, with a pill that slides between items
  const [here, setHere] = useState(-1)
  const links = useRef<HTMLElement>(null)
  const [navPill, setNavPill] = useState<React.CSSProperties>({ opacity: 0 })
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const f = () => {
      const y = innerHeight * 0.35
      let k = -1
      els.forEach((el, i) => { if (el.getBoundingClientRect().top < y) k = i })
      const last = els[els.length - 1]
      if (k === els.length - 1 && last.getBoundingClientRect().bottom < y) k = -1
      setHere(k)
    }
    addEventListener('scroll', f, { passive: true }); f(); return () => removeEventListener('scroll', f)
  }, [lang])
  useLayoutEffect(() => {
    const a = here >= 0 ? links.current?.querySelectorAll('a')[here] as HTMLElement | undefined : undefined
    setNavPill(a ? { opacity: 1, width: a.offsetWidth + 24, transform: `translateX(${a.offsetLeft - 12}px)` } : { opacity: 0, width: navPill.width, transform: navPill.transform })
  }, [here, lang])

  return (
    <>
      <header className={'nav' + (scrolled ? ' solid' : '')}>
        <a href="#top" aria-label={t.home}><Logo /></a>
        <nav className="links" ref={links}>
          <span className="nav-pill" aria-hidden="true" style={navPill} />
          {t.nav.map(([n, id], i) => <a key={id} href={'#' + id} className={here === i ? 'here' : ''} aria-current={here === i ? 'location' : undefined}>{n}</a>)}
        </nav>
        <span className="nav-right"><Toggles t={t} lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} /><a className="btn primary sm" href="#kontakt">{t.contact}</a><MobileMenu t={t} lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} /></span>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-copy">
            <p className="kicker motto" lang="en">{MOTTO}</p>
            <h1>{t.h1a} <span className="h1-sub">{t.h1b}</span></h1>
            <ul className="hero-ticks">{t.heroTicks.map((x) => <li key={x}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{x}</li>)}</ul>
            <CallButton t={t} big />
            <a className="hero-review" href="#recenzija"><q lang="en">Top-notch technical support!</q> <span className="hr-who">· {REVIEW.name}, American Iron Gym 🇺🇸</span> <span aria-hidden="true">→</span></a>
            <ul className="hero-facts">{t.facts.map(([a, b]) => <li key={a}><b>{a}</b> {b}</li>)}</ul>
          </div>
          <div className="hero-3d">
            <HeroVideo t={t} theme={theme} />
          </div>
        </section>

        <section id="aplikacii" className="band apps">
          <Reveal><p className="kicker">{t.appsK}</p><h2 className="title">{t.appsT}</h2></Reveal>
          <div className="apps-grid">
            {t.apps.map((x, i) => (
              <Reveal key={x.h} delay={i * 120}>
                <div className="app-card">
                  <div className={'app-shot ' + (i ? 'desk' : 'phone')}><img src={`/shots/${x.img}${t.sx}.webp`} alt={x.alt} width={SHOT[x.img][0]} height={SHOT[x.img][1]} loading="lazy" decoding="async" /></div>
                  <h3>{x.h}</h3>
                  <p>{x.p}</p>
                  <ul className="ticks">{x.ticks.map((y) => <li key={y}>{y}</li>)}</ul>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="brand-note">{t.brandNote}</p>
        </section>

        <section id="vashe-logo" className="band wl">
          <div className="wl-grid2">
            <Reveal className="wl-copy">
              <p className="kicker">{WL[lang].k}</p>
              <h2 className="title">{WL[lang].t}</h2>
              <p className="wl-lead">{WL[lang].p}</p>
              <p className="wl-how">{WL[lang].how}</p>
              <p className="wl-ex">{WL[lang].ex}</p>
              <ul className="ticks">{WL[lang].ticks.map((y) => <li key={y}>{y}</li>)}</ul>
            </Reveal>
            <Reveal delay={150} className="wl-visual">
              <div className="wl-pair" role="img" aria-label={WL[lang].alt}>
                <HomeScreen icon="/photos/wl-roster.webp" name="Roster" label={WL[lang].before} />
                <span className="wl-arrow" aria-hidden="true">→</span>
                <HomeScreen icon="/photos/wl-aig.webp" name="American Iron Gym" label={WL[lang].after} on />
              </div>
            </Reveal>
          </div>
          <p className="brand-note">{WL[lang].note}</p>
        </section>

        <DoorSection lang={lang} />

        <section className="band kio">
          <div className="kio-grid">
            <Reveal className="kio-photo"><img src={`/photos/kiosk${t.sx}.webp`} srcSet={`/photos/kiosk${t.sx}-800.webp 800w, /photos/kiosk${t.sx}.webp 1600w`} sizes="(max-width: 820px) 92vw, 50vw" alt={t.kio.alt} width={1600} height={1600} loading="lazy" decoding="async" /></Reveal>
            <Reveal delay={150} className="kio-copy">
              <p className="kicker">{t.kio.k}</p>
              <h2 className="title">{t.kio.t}</h2>
              <p>{t.kio.p}</p>
              <ul className="ticks">{t.kio.ticks.map((y) => <li key={y}>{y}</li>)}</ul>
            </Reveal>
          </div>
        </section>

        <section className="band lk">
          <div className="lk-grid">
            <Reveal className="kio-copy">
              <p className="kicker">{t.lk.k}</p>
              <h2 className="title">{t.lk.t}</h2>
              <p>{t.lk.p}</p>
              <ul className="ticks">{t.lk.ticks.map((y) => <li key={y}>{y}</li>)}</ul>
            </Reveal>
            <Reveal delay={150} className="kio-photo"><img src="/photos/lockers.webp" srcSet="/photos/lockers-800.webp 800w, /photos/lockers.webp 1400w" sizes="(max-width: 820px) 92vw, 50vw" alt={t.lk.alt} width={1400} height={935} loading="lazy" decoding="async" /><p className="lk-note">{t.lk.note}</p></Reveal>
          </div>
        </section>

        {t.fis && (
          <section id="fiskalna" className="band fis">
            <Reveal className="pay-row solo px-pay fis-px">
              <ParallaxBg src={`/photos/fis-phone${t.sx}.webp`} srcSet="" w={900} h={1878} />
              <div className="pay-copy fis-copy">
                <p className="kicker">{t.fis.k}</p>
                <h2 className="title">{t.fis.t}</h2>
                <p>{t.fis.p}</p>
                <ul className="ticks">{t.fis.ticks.map((y) => <li key={y}>{y}</li>)}</ul>
                {t.fis.note && <p className="fis-note">{t.fis.note}</p>}
              </div>
              <TallReceipt rc={t.rc} />
            </Reveal>
            <span id="online" className="anchor" aria-hidden="true" />
            <Reveal className="pay-row solo px-pay">
              <ParallaxBg src="/photos/pay-phone.webp" srcSet="" w={900} h={1880} />
              <div className="pay-copy">
                <p className="kicker">{PAY[lang].k}</p>
                <h3 className="title">{PAY[lang].h}</h3>
                <p>{PAY[lang].p}</p>
                <ul className="ticks">{PAY[lang].ticks.map((y) => <li key={y}>{y}</li>)}</ul>
                <a className="btn primary" href="#kontakt">{PAY[lang].go} →</a>
              </div>
            </Reveal>
            <Reveal className="fis-photos"><img className="fis-photo" src="/photos/pos1.webp" srcSet="/photos/pos1-800.webp 800w, /photos/pos1.webp 1600w" sizes="(max-width: 820px) 92vw, 50vw" alt={t.fis.alt} width={1600} height={895} loading="lazy" decoding="async" /><img className="fis-photo fis-photo-2" src="/photos/recepcija.webp" srcSet="/photos/recepcija-800.webp 800w, /photos/recepcija.webp 1600w" sizes="(max-width: 820px) 92vw, 50vw" alt={t.fis.alt2} width={1600} height={1066} loading="lazy" decoding="async" /></Reveal>
            <Reveal><ol className="fis-flow">{t.fis.flow.map(([h, d], i) => <li key={h}><span className="fnum">{i + 1}</span><span><b>{h}</b><span>{d}</span></span></li>)}</ol></Reveal>
          </section>
        )}

        <MidCta t={t} />

        <section className="band owner">
          <div className="owner-grid">
            <Reveal className="owner-copy">
              <p className="kicker">{t.ownerK}</p>
              <h2 className="title">{t.ownerT}</h2>
              <p>{t.ownerP}</p>
              <ul className="ticks">{t.ticks.map((x) => <li key={x}>{x}</li>)}</ul>
            </Reveal>
            <Reveal delay={150}><Tilt className="screen-wrap"><OwnerScreen t={t} /></Tilt></Reveal>
          </div>
          <Reveal><img className="owner-photo" src="/photos/recepcija-vlezovi.webp" srcSet="/photos/recepcija-vlezovi-800.webp 800w, /photos/recepcija-vlezovi.webp 1600w" sizes="(max-width: 820px) 92vw, 1200px" alt={t.ownerAlt} width={1600} height={1067} loading="lazy" decoding="async" /></Reveal>
        </section>

        <section className="band features">
          <Reveal><h2 className="title">{t.featT}</h2></Reveal>
          <div className={'fgrid' + (featAll ? ' all' : '')}>
            {t.features.map(([h, d], i) => <Reveal key={h} delay={(i % 4) * 80}><div className="feat"><span className="feat-ic" aria-hidden="true">{featIcons(lang)[i]}</span><h3>{h}</h3><p>{d}</p></div></Reveal>)}
          </div>
          <button type="button" className="feat-more" aria-expanded={featAll} onClick={() => setFeatAll((v) => !v)}>{featAll ? t.featLess : t.featMore}</button>
        </section>

        <section className="band cls">
          <div className="cls-grid">
            <Reveal className="cls-copy">
              <p className="kicker">{t.cls.k}</p>
              <h2 className="title">{t.cls.t}</h2>
              <p>{t.cls.p}</p>
              <ul className="ticks">{t.cls.ticks.map((y) => <li key={y}>{y}</li>)}</ul>
            </Reveal>
            <Reveal delay={150} className="cls-photos">
              <img src="/photos/cls1.webp" srcSet="/photos/cls1-800.webp 800w, /photos/cls1.webp 1100w" sizes="(max-width: 820px) 92vw, 50vw" alt={t.cls.alt[0]} width={1100} height={866} loading="lazy" decoding="async" />
              <img src="/photos/cls2.webp" alt={t.cls.alt[1]} width={900} height={1493} loading="lazy" decoding="async" />
              <img className="cls-phone" src={`/shots/p-classes${t.sx}.webp`} alt="" width={540} height={1169} loading="lazy" decoding="async" />
            </Reveal>
          </div>
        </section>

        <Gallery t={t} />

        <MidCta t={t} />

        <section className="band award">
          <div className="award-grid award-solo">
            <Reveal className="award-copy">
              <p className="kicker">{t.awardK}</p>
              <h2 className="title">{t.awardT}</h2>
              <p>{t.awardP[0]}<b>{t.awardP[1]}</b>{t.awardP[2]}</p>
              <p className="muted">{t.awardM}</p>
            </Reveal>
          </div>
          {(
            <div className="award-slides">
              <Reveal><img className="award-slide" src={`/photos/clenovi-ig${t.sx}.webp`} srcSet={`/photos/clenovi-ig${t.sx}-540.webp 540w, /photos/clenovi-ig${t.sx}.webp 1080w`} sizes="(max-width: 820px) 92vw, 560px" alt={AWARD_ALT[lang][0]} width={1080} height={1350} loading="lazy" decoding="async" /></Reveal>
              <Reveal delay={120}><img className="award-slide" src={`/photos/clenovi-ig-2${t.sx}.webp`} srcSet={`/photos/clenovi-ig-2${t.sx}-540.webp 540w, /photos/clenovi-ig-2${t.sx}.webp 1080w`} sizes="(max-width: 820px) 92vw, 560px" alt={AWARD_ALT[lang][1]} width={1080} height={1350} loading="lazy" decoding="async" /></Reveal>
            </div>
          )}
        </section>

        <section className="band wall">
          <div className="award-grid">
            <Reveal delay={150} className="wall-mock-wrap"><Tilt className="wall-tilt"><WallMock t={t} /></Tilt><p className="wall-consent">{WALL_CONSENT[lang]}</p></Reveal>
            <Reveal className="award-copy">
              <p className="kicker">{t.wallK}</p>
              <h2 className="title">{t.wallT}</h2>
              <p>{t.wallP}</p>
              <p className="muted">{t.wallM}</p>
            </Reveal>
          </div>
        </section>


        <section id="klienti" className="band clients">
          <Reveal>
            <h2 className="cl-label" lang="en">Proudly featuring</h2>
          </Reveal>
          <ul className="sr-only">{CLIENT_LOGOS.map((c) => <li key={c.id}>{c.name}</li>)}</ul>
          <div className="cl-marquee" aria-hidden="true">
            <div className="cl-track">
              {[0, 1].map((g) => (
                <div className="cl-group" key={g}>
                  {[...CLIENT_LOGOS, ...CLIENT_LOGOS].map((c, i) => (
                    <span className="cl-item" key={c.id + i}>
                      <span className="cl-logo" style={{ '--src': `url(/clients/${c.id}.png)`, '--ar': c.w / 120, '--s': c.s } as React.CSSProperties} />
                      <span className="cl-dot" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="recenzija" className="band review">
          <Reveal>
            <p className="kicker">{REVIEW_T[lang].k}</p>
            <h2 className="title">{REVIEW_T[lang].t}</h2>
          </Reveal>
          <Reveal delay={120}>
            <figure className="rv-card">
              <span className="rv-mark" aria-hidden="true">“</span>
              <blockquote lang="en">{REVIEW.quote}</blockquote>
              <figcaption>
                <span className="rv-av" aria-hidden="true">FS</span>
                <span className="rv-who"><b>{REVIEW.name} <span aria-hidden="true">🇺🇸</span></b><span>{REVIEW.role}</span><span className="rv-since">{REVIEW_T[lang].since} · <a href={REVIEW.url} target="_blank" rel="noopener">{REVIEW.site}</a></span></span>
              </figcaption>
            </figure>
            {REVIEW_T[lang].note && <p className="rv-note">{REVIEW_T[lang].note}</p>}
          </Reveal>
        </section>

        <section id="drzave" className="band ctry">
          <Reveal>
            <p className="kicker">{t.ctry.k}</p>
            <h2 className="title">{t.ctry.t}</h2>
            <p className="muted cl-sub">{t.ctry.p}</p>
          </Reveal>
          <div className="ctry-grid">
            {CTRY_LANG.map(([id, l], n) => { const c = T[l].ctry.list.find((x) => x.id === id)!; return (
              <Reveal key={c.id} delay={n * 120}>
                <figure lang={l === 'en' ? 'en' : l} className={'ctry-card' + (c.id === (lang === 'en' ? 'us' : lang) ? ' here' : '')}>
                  <img src={`/photos/country-${c.id}.webp`} alt={c.alt} width={720} height={1290} loading="lazy" decoding="async" />
                  <figcaption className="ctry-body">
                    <span className="ctry-top"><span className="ctry-flag" aria-hidden="true">{CTRY_FLAG[c.id]}</span><em>{c.st}</em></span>
                    <b className="ctry-name">{c.name}</b>
                    <span className="ctry-p">{c.p}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ) })}
          </div>
        </section>

        <section id="pocetok" className="band">
          <Reveal><h2 className="title">{t.stepsT}</h2></Reveal>
          <ol className="steps">
            {t.steps.map(([h, d], i) => <Reveal key={h} delay={i * 100}><li><span className="snum">{i + 1}</span><h3>{h}</h3><p>{d}</p></li></Reveal>)}
          </ol>
        </section>

        <section className="band trust">
          <Reveal className="trust-inner has-photo">
            <div className="trust-media"><figure className="trust-photo"><span className="tp-frame"><img src="/photos/rakuvanje.webp" width={720} height={1073} loading="lazy" decoding="async" alt={t.trustPhotoAlt} /></span></figure></div>
            <div className="trust-body">
              <h2 className="title">{t.trustT}</h2>
              <div className="trust-grid">{t.trust.map(([h, d], i) => <div key={h}><span className="trust-ic" aria-hidden="true">{TRUST_ICONS[i]}</span><h3>{h}</h3><p>{d}</p></div>)}</div>
            </div>
          </Reveal>
        </section>

        <section id="ponuda" className="band offer">
          <Reveal className="offer-inner">
            <p className="kicker dark">{t.offerK}</p>
            <h2 className="title">{t.offerT}</h2>
            <div className="offer-row">
              <p className="price">{t.priceN} <span>{t.per}</span></p>
              <p>{XMAS ? t.offerP : t.offerPAfter}</p>
            </div>
            <div className="bill" role="group" aria-label={`${t.billYear} / ${t.billMonth}`}><button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>{t.billYear} <em>{t.billFree}</em></button><button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>{t.billMonth}</button></div>
            <div className="tiers">{t.tiers.map(([h, w, pr0, was0], i) => { const prM = XMAS || !was0 ? pr0 : was0, yp = yearly ? yearPrice(prM, lang) : null, pr = yp ? yp.month : prM, was = XMAS && !yp ? was0 : undefined; return <div key={h} className={i === 1 ? 'tier hot' : 'tier'}>{(i === 1 || (XMAS && was0)) && <div className="tier-tags">{i === 1 && <span className="tier-tag hot">{t.tierHot}</span>}{XMAS && was0 && <span className="tier-tag xmas">{t.tierXmas}</span>}</div>}<h3>{h}</h3><p>{w}</p><ul className="tier-inc">{(i === 2 ? [TIER_INC[lang].chain, ...TIER_INC[lang].all, TIER_INC[lang].std] : i === 1 ? [...TIER_INC[lang].all, TIER_INC[lang].std] : TIER_INC[lang].all).map((x) => <li key={x}>{x}</li>)}</ul><span className="tier-price"><b>{pr}</b>{/\d/.test(pr) && <small>{t.perMo}</small>}{was && <span className="tier-was"><s><span className="sr-only">{t.tierWas} </span>{was}</s><span className="tier-off">−20%</span></span>}{yp && <span className="tier-year">{t.yearLine.replace('{total}', yp.total)}</span>}</span></div> })}</div>
            <p className="addon"><span aria-hidden="true">+</span> {t.addon}</p>
            <ul className="incl" aria-label={t.inclK}><li className="incl-k">{t.inclK}</li>{t.incl.map(([h, tag]) => <li key={h} className="incl-i"><span aria-hidden="true">✓</span><span>{h}{tag && <> <em>{tag}</em></>}</span></li>)}</ul>
            <p className="small">{t.offerS}</p>
          </Reveal>
        </section>

        <section id="prasanja" className="band faq">
          <Reveal className="faq-head">
            <h2 className="title">{t.faqT}</h2>
            <span className="faq-elena" aria-hidden="true">
              <span className="fe-ring" />
              <img src="/photos/elena-faq.webp" alt="" width={600} height={800} loading="lazy" decoding="async" />
              <span className="fe-bubble"><i /><i /><i /></span>
            </span>
          </Reveal>
          <div className="qa">
            {t.faq.map(([q, a], i) => (
              <div key={q} className={'q' + (open === i ? ' open' : '')}>
                <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{q}<span aria-hidden="true">+</span></button>
                <div className="a"><p>{a}</p></div>
              </div>
            ))}
          </div>
        </section>

        <section id="kontakt" className="band contact">
          <div className="contact-grid solo">
            <Reveal delay={120} className="contact-inner">
              <h2 id="pocni">{t.endT}</h2>
              <p className="lead">{t.endP}</p>
              <ContactForm t={t} />
              <p className="who">{t.form.or} <a href={'mailto:' + EMAIL}>{EMAIL}</a> · {t.city}</p>
            </Reveal>
          </div>
        </section>
        <section className="signoff" aria-label={'Roster · ' + MOTTO}>
          <p className="so-brand" aria-hidden="true">Roster<span>.</span></p>
          <p className="so-line" lang="en">{MOTTO}</p>
        </section>
      </main>

      <Sheet t={t} />
      <footer className="foot"><Logo size={26} />
        {lang === 'mk' && <nav className="foot-links" aria-label="Повеќе за Roster">{SEO_PAGES.map((p) => <a key={p.path} href={p.path}>{p.h1}</a>)}</nav>}
        <nav className="foot-links foot-legal" aria-label={LEGAL[lang].ui.privacy + ' · ' + LEGAL[lang].ui.terms}><a href={LEGAL[lang].paths.privacy}>{LEGAL[lang].ui.privacy}</a><a href={LEGAL[lang].paths.terms}>{LEGAL[lang].ui.terms}</a></nav>
        <a className="foot-ig" href={INSTAGRAM} target="_blank" rel="noopener" aria-label="Instagram @rostergyms"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg>@rostergyms</a>
        <span>{t.foot}</span></footer>
    </>
  )
}

function Tee({ t }: { t: Dict }) {
  // centre the "powered by Roster" line once its fonts are in
  const txt = useRef<SVGTextElement>(null)
  const [off, setOff] = useState(-105)
  useEffect(() => {
    const fit = () => { const w = txt.current?.getComputedTextLength(); if (w) setOff(-(36 + w) / 2) }
    fit(); document.fonts?.ready.then(fit).catch(() => {})
  }, [t])
  // the same print as the shirt preview in the Roster app: the chest on the wearer's left, the gym's logo high in the middle and "powered by Roster" right under it
  return (
    <svg className="tee" viewBox="0 0 520 560" role="img" aria-label={t.tee.aria}>
      <defs>
        <linearGradient id="tg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#24282D" /><stop offset="1" stopColor="#0E1012" /></linearGradient>
      </defs>
      <path d="M190 30 Q260 70 330 30 L470 90 L430 210 L410 200 L410 530 L110 530 L110 200 L90 210 L50 90 Z" fill="url(#tg)" />
      <path d="M190 30 Q260 70 330 30" fill="none" stroke="#33383E" strokeWidth="10" />
      <g textAnchor="middle">
        <text x="345" y="118" fill="#FF4D2E" fontFamily="'Cormorant Garamond', Georgia, serif" fontStyle="italic" fontWeight="600" fontSize="15.5">{t.tee.title}</text>
        <text x="345" y="133" fill="rgba(255,255,255,.7)" fontFamily="Inter, sans-serif" fontWeight="500" fontSize="9.5">{t.tee.month}</text>
        <text x="345" y="155" fill="#FFFFFF" fontFamily="Manrope, sans-serif" fontWeight="800" fontSize="13">{t.tee.name}</text>
      </g>
      <rect x="185" y="185" width="150" height="150" rx="30" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="2.5" strokeDasharray="10 8" />
      <text x="260" y="256" fill="rgba(255,255,255,.8)" fontFamily="Inter, sans-serif" fontSize="15" fontWeight="600" textAnchor="middle">{t.tee.logo1}</text>
      <text x="260" y="276" fill="rgba(255,255,255,.8)" fontFamily="Inter, sans-serif" fontSize="15" fontWeight="600" textAnchor="middle">{t.tee.logo2}</text>
      <g transform="translate(260 372)">
        <g transform={`translate(${off} 0)`}>
          <rect x="0" y="-21" width="26" height="26" rx="7.3" fill="#FF4D2E" />
          <g stroke="#111315" strokeWidth="2.4" strokeLinecap="round">
            <path d="M5.2 -8 H20.8" /><path d="M6.4 -12.7 V-3.3" /><path d="M19.6 -12.7 V-3.3" />
          </g>
          <text ref={txt} x="36" y="0" fontSize="20"><tspan fill="rgba(255,255,255,.7)" fontFamily="Inter, sans-serif" fontWeight="500">powered by </tspan><tspan fill="#FFFFFF" fontFamily="Manrope, sans-serif" fontWeight="800">Roster</tspan></text>
        </g>
      </g>
    </svg>
  )
}

/** A post on the wall of the day, drawn (no real person): a sunrise over the rowing machine, with Roster's stamp. */
function Gallery({ t }: { t: Dict }) {
  const [i, setI] = useState(0)
  const phonesRef = useRef<HTMLDivElement>(null)
  // the orange pill slides from the old tab to the new one, so the eye follows the change
  const tabs = useRef<HTMLDivElement>(null)
  // fetch the other screens only once the gallery is near, so they never slow the first view
  const [warm, setWarm] = useState(false)
  useEffect(() => {
    const el = tabs.current; if (!el || warm) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setWarm(true); io.disconnect() } }, { rootMargin: '600px 0px' })
    io.observe(el); return () => io.disconnect()
  }, [warm])
  const [pill, setPill] = useState<React.CSSProperties>({ opacity: 0 })
  useLayoutEffect(() => {
    const place = () => {
      const b = tabs.current?.querySelectorAll('button')[i] as HTMLElement | undefined
      if (b) setPill({ width: b.offsetWidth, height: b.offsetHeight, transform: `translate(${b.offsetLeft}px, ${b.offsetTop}px)` })
    }
    place(); addEventListener('resize', place); return () => removeEventListener('resize', place)
  }, [i, t])
  const [id, label, cap] = t.shots[i]
  return (
    <section id="aplikacija" className="band gallery">
      <Reveal>
        <p className="kicker">{t.shotsK}</p>
        <h2 className="title">{t.shotsT}</h2>
        <p className="muted gal-sub">{t.shotsP}</p>
      </Reveal>
      <div className="gal-tabs" role="tablist" aria-label={t.shotsT} ref={tabs}>
        <span className="gal-pill" aria-hidden="true" style={pill} />
        {t.shots.map(([k, l], n) => <button key={k} role="tab" aria-selected={n === i} className={n === i ? 'on' : ''} onPointerDown={() => setI(n)} onClick={() => setI(n)}>{l}</button>)}
      </div>
      <figure className="browser">
        <div className="browser-bar" aria-hidden="true"><i /><i /><i /><span>app.rosterforgyms.com</span></div>
        <a href={`/shots/${id}${t.sx}.webp`} target="_blank" rel="noopener"><img key={id} src={`/shots/${id}${t.sx}.webp`} alt={`Roster: ${label}`} width={1600} height={1000} loading="lazy" decoding="async" /></a>
        <figcaption><b>{label}</b> {cap}</figcaption>
      </figure>
      {/* preload the other screens so switching is instant */}
      <div hidden>{warm && t.shots.map(([k]) => k !== id && <link key={k} rel="prefetch" href={`/shots/${k}${t.sx}.webp`} />)}</div>
      <div className="gal-phones-head">
        <h3 className="gal-phones-t">{t.phonesT}</h3>
        <span className="phones-nav">
          <button type="button" aria-label="←" onClick={() => phonesRef.current?.scrollBy({ left: -(phonesRef.current.clientWidth * 0.6), behavior: 'smooth' })}>←</button>
          <button type="button" aria-label="→" onClick={() => phonesRef.current?.scrollBy({ left: phonesRef.current.clientWidth * 0.6, behavior: 'smooth' })}>→</button>
        </span>
      </div>
      <div className="phones" ref={phonesRef}>
        {t.phones.map(([k, l, c], n) => (
          <Reveal key={k} delay={n * 90}>
            <figure className="phone">
              <img src={`/shots/${k}${t.sx}.webp`} alt={`Roster: ${l}`} width={540} height={1169} loading="lazy" />
              <figcaption><b>{l}</b><span>{c}</span></figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
      <p className="brand-note">{t.brandNote}</p>
    </section>
  )
}

/** What is new: group classes (included), front-desk sales and the gym's own logo. Each row: the words,
 *  a photo with the phone screen over it and, for the first two, the screen at the front desk. */
// A real sale screen from Roster and the receipt it would print: the same items (2 waters, a protein bar, a pre-workout).
/** A tall, narrow thermal receipt: each item on its own line, the amount under it on the right. */
function TallReceipt({ rc }: { rc: Rc }) {
  const W = 160, y0 = 100, step = 36, line = y0 + rc.rows.length * step - 4, H = line + 140
  const teeth = Array.from({ length: W / 5 }, (_, i) => `l-5 ${i % 2 ? -10 : 10}`).join('')
  return (
    <div className="fis-rc">
      <svg className="fis-receipt" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <path d={`M0 0h${W}v${H - 12}${teeth}z`} fill="#fff" />
        <g fontFamily="ui-monospace, Menlo, Consolas, monospace" fill="#222" fontSize="9.5">
          <text x={W / 2} y="28" textAnchor="middle" fontWeight="700" fontSize="11">{rc.name}</text>
          <text x={W / 2} y="43" textAnchor="middle" fill="#666">{rc.city}</text>
          <text x={W / 2} y="66" textAnchor="middle" fontWeight="700">{rc.head}</text>
          <path d={`M12 80h${W - 24}`} stroke="#bbb" strokeDasharray="3 3" />
          {rc.rows.map(([a, b], i) => <g key={a}><text x="12" y={y0 + i * step}>{a}</text><text x={W - 12} y={y0 + i * step + 14} textAnchor="end">{b}</text></g>)}
          <path d={`M12 ${line}h${W - 24}`} stroke="#bbb" strokeDasharray="3 3" />
          <text x="12" y={line + 22} fontWeight="700" fontSize="11">{rc.total}</text><text x={W - 12} y={line + 22} textAnchor="end" fontWeight="700" fontSize="11">{rc.totalN}</text>
          <text x="12" y={line + 42} fill="#666">{rc.pay}</text><text x={W - 12} y={line + 42} textAnchor="end" fill="#666">{rc.payN}</text>
          <text x={W / 2} y={line + 72} textAnchor="middle" fill="#666" fontSize="8.5">{rc.foot}</text>
          <text x={W / 2} y={line + 92} textAnchor="middle" fontWeight="700" letterSpacing="1.5">{rc.foot2}</text>
        </g>
      </svg>
    </div>
  )
}

function FisVisual({ rc }: { rc: Rc }) {
  const n = rc.rows.length, y0 = 104, step = 22, line = y0 + n * step - 8
  return (
    <div className="fis-stage">
      {<img className="fis-phone" src={`/shots/${rc.img}.webp`} alt="" width={540} height={1169} loading="lazy" decoding="async" />}
      <svg className="fis-receipt" viewBox={`0 0 220 ${line + 138}`} aria-hidden="true">
        <path d={`M0 0h220v${line + 126}l-11 12-11-12-11 12-11-12-11 12-11-12-11 12-11-12-11 12-11-12-11 12-11-12-11 12-11-12-11 12-11-12-11 12-11-12-11 12L0 ${line + 126}z`} fill="#fff" />
        <g fontFamily="ui-monospace, Menlo, Consolas, monospace" fill="#222" fontSize="10.5">
          <text x="110" y="30" textAnchor="middle" fontWeight="700" fontSize="12">{rc.name}</text>
          <text x="110" y="46" textAnchor="middle" fill="#666">{rc.city}</text>
          <text x="110" y="70" textAnchor="middle" fontWeight="700">{rc.head}</text>
          <path d="M16 82h188" stroke="#bbb" strokeDasharray="3 3" />
          {rc.rows.map(([a, b], i) => <g key={a}><text x="16" y={y0 + i * step}>{a}</text><text x="204" y={y0 + i * step} textAnchor="end">{b}</text></g>)}
          <path d={`M16 ${line}h188`} stroke="#bbb" strokeDasharray="3 3" />
          <text x="16" y={line + 24} fontWeight="700" fontSize="12.5">{rc.total}</text><text x="204" y={line + 24} textAnchor="end" fontWeight="700" fontSize="12.5">{rc.totalN}</text>
          <text x="16" y={line + 46} fill="#666">{rc.pay}</text><text x="204" y={line + 46} textAnchor="end" fill="#666">{rc.payN}</text>
          <text x="110" y={line + 78} textAnchor="middle" fill="#666">{rc.foot}</text>
          <text x="110" y={line + 100} textAnchor="middle" fontWeight="700" letterSpacing="2">{rc.foot2}</text>
        </g>
      </svg>
    </div>
  )
}

/** The hero: a member's phone settles into the QR reader at the door, is read and let in. A short looping video,
 *  one per language and theme; with reduced motion only its first frame is shown. */
function HeroVideo({ t, theme }: { t: Dict; theme: Theme }) {
  const base = `/scan-${theme}${t.sx}`
  const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <div className="hero-video" role="img" aria-label={t.canvas}>
      {still
        ? <img src={`${base}.webp`} alt="" width={760} height={1000} fetchPriority="high" />
        : <video key={base} src={`${base}.mp4`} poster={`${base}.webp`} width={760} height={1000} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />}
    </div>
  )
}

function WallMock({ t }: { t: Dict }) {
  // two posts in a fanned stack; a click brings the one behind to the front
  const posts = [
    { ...t.wallMock4, img: '/shots/wall-martin.webp', fire: 7, ar: '415 / 739', w: 415, h: 739 },
    { ...t.wallMock2, img: '/shots/wall-recep.webp', fire: 9, ar: '335 / 597', w: 670, h: 1194 },
    { ...t.wallMock6, img: '/shots/wall-sara.webp', fire: 14, ar: '4 / 5', w: 830, h: 1038 },
    { ...t.wallMock5, img: '/shots/wall-alex.webp', fire: 23, ar: '463 / 662', w: 463, h: 662 },
    { ...t.wallMock3, img: '/shots/wall-back.webp', fire: 18, ar: '415 / 739', w: 830, h: 1478 },
  ]
  const [front, setFront] = useState(2)
  // the front post follows the finger sideways; a flick sends it behind and brings the next one forward
  const els = useRef<(HTMLElement | null)[]>([])
  const springs = useRef<Spring[]>([])
  if (!springs.current.length) springs.current = posts.map((_, n) => new Spring(0, (v) => {
    const el = els.current[n]; if (el) { el.style.setProperty('--dx', v + 'px'); el.style.setProperty('--dr', v / 22 + 'deg') }
  }))
  const g = useRef<{ n: number; x: number; y: number; axis: '' | 'x' | 'y'; tr: Tracker; dragged: boolean } | null>(null)
  const down = (e: React.PointerEvent, n: number) => {
    if (n !== front) return
    springs.current[n].stop()
    g.current = { n, x: e.clientX - springs.current[n].value, y: e.clientY, axis: '', tr: new Tracker(), dragged: false }
  }
  const move = (e: React.PointerEvent) => {
    const d = g.current; if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (!d.axis) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { d.axis = 'x'; (e.currentTarget as Element).setPointerCapture(e.pointerId) }
      else if (Math.abs(dy) > 10) { d.axis = 'y'; g.current = null; return }
      else return
    }
    d.dragged = true
    const lim = 140, x = Math.abs(dx) > lim ? Math.sign(dx) * (lim + rubberband(Math.abs(dx) - lim, 300)) : dx
    springs.current[d.n].set(x); d.tr.push(x)
  }
  const up = () => {
    const d = g.current; if (!d) return
    g.current = null
    if (d.axis !== 'x') return
    const sp = springs.current[d.n], v = d.tr.velocity(), land = sp.value + project(v, 0.99)
    if (land < -80) { setFront((d.n + 1) % posts.length); haptic() }
    else if (land > 80) { setFront((d.n + posts.length - 1) % posts.length); haptic() }
    sp.to(0, { velocity: v, damping: Math.abs(v) > 300 ? 0.8 : 1, response: 0.4 })
    if (d.dragged) { suppress.current = true; setTimeout(() => { suppress.current = false }, 0) }
  }
  const suppress = useRef(false)
  return (
    <div className="wall-stack" onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      {posts.map((w, n) => (
        <figure key={n} ref={(el) => { els.current[n] = el }} className={'wall-mock ' + (n === front ? 'front' : 'back')} role="img" aria-label={w.aria}
          style={{ zIndex: 10 - Math.abs(n - front) }}
          onPointerDown={(e) => down(e, n)} onClick={() => { if (!suppress.current && n !== front) setFront(n) }}>
          <div className="wm-img" style={{ aspectRatio: w.ar }}>
            <img src={w.img} alt="" width={w.w} height={w.h} loading="lazy" />
            <span className="wm-stamp"><b>{w.inT}</b><span>{w.month}</span><span>{w.weeks}</span></span>
          </div>
          <figcaption className="wm-meta">
            <span className="wm-av" aria-hidden="true">{w.av}</span>
            <span className="wm-who"><b>{w.who}</b> <small>· {w.ago}</small></span>
            <span className="wm-fire">💪 {w.fire}</span>
          </figcaption>
          {w.cap && <p className="wm-cap">{w.cap}</p>}
        </figure>
      ))}
    </div>
  )
}
