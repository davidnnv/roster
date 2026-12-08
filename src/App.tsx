// roster.mk: the site a gym owner opens after the meeting. Everything here is true today; no made-up clients or numbers.
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { haptic, project, reducedMotion, rubberband, Spring, Tracker } from './spring'

const Hero3D = lazy(() => import('./Hero3D'))

const EMAIL = 'iomysagency@gmail.com'
const FORM_URL = 'https://formsubmit.co/ajax/' + EMAIL

export type Lang = 'mk' | 'en' | 'hr'
const LANGS: [Lang, string, string][] = [['mk', 'MK', 'Македонски'], ['en', 'EN', 'English'], ['hr', 'HR', 'Hrvatski']]
type Theme = 'dark' | 'light'
const store = { get: (k: string) => { try { return localStorage.getItem(k) } catch { return null } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } } }

type NF = { id: string; badge?: string; title: string; p: string; ticks: string[]; photo: string; photoAlt: string; phone: string; phoneAlt: string; desk?: string; deskL?: string; deskC?: string }

const T = {
  mk: {
    name: 'Давид', nav: ['Предности', 'Ново', 'Почеток', 'Понуда', 'Прашања'], contact: 'Контакт', home: 'Roster, почеток',
    kicker: 'Софтвер за теретани · Скопје', h1a: 'Теретаната', h1b: 'во вашиот џеб.',
    lead: 'Членови, влезови со QR код, наплата и каса на едно место. Направено од некого кој со години работел на рецепција и знае каде се губат парите. Работи на телефоните и компјутерите што веќе ги имате.',
    cta: 'Закажи бесплатна средба', copied: 'Копирано',
    sheet: { t: 'Бесплатна средба', p: 'Првиот месец е гратис. Повлечи нагоре.', pDown: 'Повлечи надолу за да затвориш.', open: 'Отвори контакт', close: 'Затвори контакт' },
    form: { name: 'Име и презиме', gym: 'Теретана и град', reply: 'Email или телефон за одговор', msg: 'Порака', msgPh: 'Пр. имаме околу 200 членови, сакаме да видиме како работи QR влезот.', send: 'Испрати', sending: 'Се праќа…', ok: 'Ви благодариме! Пораката стигна, ќе ви одговориме во рок од еден работен ден.', err: 'Пораката не се испрати. Пишете ни директно на', or: 'или пишете ни на', subject: 'Roster: нова порака од сајтот' },
    facts: [['1 месец', 'бесплатно'], ['1 ден', 'до старт'], ['0 ден.', 'за опрема']],
    whyK: 'Зошто Roster',
    quote: '„Знам како изгледа рецепција во гужва, затоа што со години стоев зад неа: редица пред пултот, телефонот ѕвони, касата на крајот мора да се совпадне, а интернетот токму тогаш решава да падне. Roster е системот што тогаш ми требаше.“',
    founder: 'од Roster',
    pillarsT: 'Три работи што тетратката не може',
    pillars: [
      ['Без интернет', 'Рецепцијата не застанува', 'Кога ќе падне интернетот, влезовите и наплатите се чуваат во таблетот и се испраќаат сами кога ќе се врати, со точното време. Без хартија, без двојно внесување.'],
      ['Каса', 'Касата се совпаѓа, секоја вечер', 'Секоја смена се брои посебно, без рецепционерот да знае колку треба да има. Грешка се поправа со сторно, никогаш со бришење. Дневниот извештај го споредува Z-извештајот од фискалната каса со Roster.'],
      ['QR', 'Никој не влегува бесплатно', 'QR-кодот од телефонот на членот важи за едно скенирање. Слика од екранот пратена на другар не работи. Истечена членарина се гледа веднаш, а секој рачен влез е запишан со име и време.'],
    ],
    ownerK: 'За сопственикот', ownerT: 'Знаете што се случува, и кога не сте таму',
    ownerP: 'Од дома, од одмор, од телефон: кој е внатре, колку е наплатено, која смена има разлика и кому му истекува членарината. Секоја вечер дневен извештај за цела рецепција, спореден со Z-извештајот од фискалната каса.',
    ticks: ['Смените се бројат слепо, секоја посебно', 'Чесниот рецепционер има доказ дека е чесен', 'Известување за секое сторно и разлика'],
    scr: { live: 'во живо', inside: 'Во теретана сега', paid: 'Наплатено денес', diff: 'Смена со разлика', paidN: '18.400', diffN: '−200', cur: 'ден.', locker: 'Ормар', manual: 'рачно', note: 'Примерен приказ со измислени имиња.', aria: 'Примерен приказ на екранот на сопственикот',
      rows: [['Ана Петровска', 'QR', '07:12', '14'], ['Марко Илиевски', 'QR', '07:18', '3'], ['Елена Стојанова', 'FitKit', '07:25', '22'], ['Игор Трајков', 'm', '07:31', '']] },
    featT: 'Сè што рецепцијата прави секој ден',
    features: [
      ['FitKit и партнери', 'Гостите од FitKit се внесуваат со еден клик. Месечен извештај по датум и име, за споредба со нивната пресметка.'],
      ['Апликација за членови', 'Членарина, посети, серија на доаѓање и потсетник пред да истече. Се отвара од QR на постерот, без продавница за апликации.'],
      ['Ормарчиња и клучеви', 'Ормарчето се доделува при влез. Се гледа кој клуч не е вратен и кој е изгубен.'],
      ['Фактури на фирми', 'Членарина што ја плаќа фирмата, со фактура, рок и потсетник за неплатените.'],
      ['Замрзнување', 'Членарината се замрзнува кога членот е болен или патува, и платените денови не се губат.'],
      ['Надзор', 'Разлика во каса, сторно, рачен влез, смена што останала отворена: сè стигнува до сопственикот, со име.'],
      ['Сите податоци во Excel', 'Со едно копче, кога сакате: членови, плаќања, посети, смени. Податоците се ваши.'],
      ['Македонски и англиски', 'За рецепцијата и за членовите, со светла и темна тема, на компјутер, таблет и телефон.'],
    ],
    awardK: 'За членовите', awardT: 'Member of the Quarter добива маица, на подарок',
    awardP: ['Годината ја делиме на 4 поглавја. На крајот на секое, Roster сам го наоѓа најредовниот член. Вие го прогласувате и ни го кажувате неговото Instagram име и бројот на маицата. Ние ја изработуваме, со логото на вашата теретана и „powered by Roster“, ', 'бесплатно', ', како подарок и благодарност од тимот на Roster за секој член што е дел од приказната на теретаната.'],
    awardM: 'Членот и теретаната го споделуваат на Instagram. Мотивација за членовите, бесплатна реклама за вас.',
    photosK: 'Во теретаната', photosT: 'Ти тренирај. Roster ја води теретаната.', photosP: 'Пријава со QR, членарини, шкафчиња и Ѕидот на денот работат сами, па на рецепцијата ѝ останува време за луѓето.', photosAlt: ['Вежбачка во Roster маица позира во теретана', 'Насмеана вежбачка во Roster маица', 'Вежбачка со слушалки во Roster маица'],
    wallK: 'Ново за членовите', wallT: 'Ѕидот на денот: слики само од теретаната',
    wallP: 'Членовите објавуваат слика само додека се внатре во вашата теретана. На секоја слика Roster сам става печат што не може да се смени: време на влез, посети овој месец и недели по ред. Не е обично story, туку доказ дека бил на тренинг.',
    wallM: 'Ѕидот почнува празен секој ден. Другите членови даваат 💪, а рецепцијата со еден клик ја гледа секоја слика и ја крие ако не е во ред.',
    shotsK: 'Од демото', shotsT: 'Погледнете ја апликацијата',
    shotsP: 'Вистински екрани од Roster, од демо-теретана со измислени членови.',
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
    ] as [string, string, string][],
    wallMock3: { who: 'Mila K.', av: 'MK', ago: 'пред 20 мин', inT: 'Влез 19:05', month: '9. посета овој месец', weeks: '🔥 3 недели по ред', cap: 'Back day', aria: 'Трета пример-слика на ѕидот на денот, со печат' },
    wallMock2: { who: 'Reception', av: 'R', ago: 'пред 1 час', inT: 'Влез 06:25', month: '21. посета овој месец', weeks: '🔥 9 недели по ред', cap: 'Тренинг пред смена', aria: 'Втора пример-слика на ѕидот на денот, со печат' },
    wallMock: { who: 'Тимот на noLMTS', av: 'NL', ago: 'пред 5 мин', inT: 'Влез 18:40', month: '14. посета овој месец', weeks: '🔥 6 недели по ред', cap: 'Тројцата пред тренинг', aria: 'Пример на слика на ѕидот на денот, со печат: време на влез, посети овој месец и недели по ред' },
    tee: { title: 'Member of the Quarter', month: 'Winner of Q4 2026', name: '@ime.na.clenot', logo1: 'Логото на', logo2: 'теретаната', aria: 'Маица: Member of the Quarter и Instagram името на членот на градите, логото на теретаната на средина, powered by Roster веднаш под него' },
    stepsT: 'Од тетратка до Roster за еден ден',
    steps: [
      ['Средба', '15 минути во вашата теретана. Ви покажувам на вашиот таблет, без обврска.'],
      ['Поставување', 'Еден час заедно: цени, вработени, ормарчиња. Членовите ги префрламе од Excel одеднаш.'],
      ['Обука', '15 минути со рецепционерите. Сè е на македонски, со големи копчиња.'],
      ['Првите денови', 'Јас сум на рецепција во најголемата гужва, рамо до рамо со вашиот тим.'],
    ],
    trustT: 'Вашите податоци се ваши',
    trust: [['Извоз во секое време', 'Сите податоци во еден Excel-фајл, со едно копче, без да прашувате никого.'], ['Писмена гаранција', 'Ако Roster некогаш престане: известување најмалку 3 месеци однапред, а платеното се враќа.'], ['Одвоено и заштитено', 'Секоја теретана ги гледа само своите податоци. Шифрите се чуваат шифрирани.']],
    clientsK: 'Веќе со Roster', clientsT: 'Првите теретани го избраа Roster',
    clientsP: 'Од Загреб до Сплит. Сајтовите на Pulse Fitness и noLMTS ги направивме ние, вклучени во цената. Кликнете и видете.',
    clients: [['Pulse Fitness', 'Загреб', 'https://pulse-fitness-zg.onrender.com', 'Веќе со нас'], ['noLMTS', 'Загреб', 'https://nolmts-zg.onrender.com', 'Почнува во декември'], ['Auron Fitness', 'Сплит', 'https://auron-fitness.hr/', 'Наскоро со нас']] as [string, string, string, string][],
    priceN: '1', offerK: 'Бесплатен пробен период', offerT: 'Еден месец бесплатно, без обврска', per: 'месец бесплатно',
    offerP: 'Цел месец го користите Roster во вашата теретана, со вистински членови. Не ви треба картичка и немате обврска: ако не ви одговара, едноставно не продолжувате. Ако продолжите, плаќате според бројот на членови, од 1.490 ден. месечно.',
    tiers: [['Старт', 'до 150 членови', '1.490 ден.'], ['Стандард', 'до 500 членови', '2.490 ден.'], ['Ланец', 'повеќе подружници', 'по договор']],
    newK: 'Ново во Roster', newT: 'Три нови работи за вашата теретана',
    nf: [
      { id: 'classes', badge: 'Дополнителна услуга · цена по договор', title: 'Групни тренинзи, со резервација во апликацијата',
        p: 'Членовите го гледаат распоредот, резервираат место со еден клик и гледаат колку места останале. Кога терминот е полн, нема повеќе резервации. Откажувањето важи до времето што вие ќе го одредите.',
        ticks: ['Присуството се бележи само: скенирањето на влез го означува членот како дојден', 'Рецепцијата гледа кој е резервиран за секој термин и може да резервира за член', 'Се вклучува само за теретаните што држат групни тренинзи'],
        photo: 'elena-train', photoAlt: 'Вежбачка во маица Roster тренира со дамбели', phone: 'p-classes', phoneAlt: 'Групни часови во апликацијата за членови: термини, слободни места и копче Резервирај',
        desk: 'd-classes', deskL: 'Групни часови', deskC: 'Термините за неделата, колку се резервирани и колку дошле.' },
      { id: 'shop', title: 'Продажба на рецепција: вода, суплементи, опрема',
        p: 'Рецепционерот ги избира производите, а Roster ја пресметува сметката, ја печати фискалната сметка со секој производ и ја намалува залихата. Сопственикот гледа што се продало, во која смена и што е при крај.',
        ticks: ['Залиха, со предупредување кога нешто е при крај', 'Кеш или картичка, во истиот дневен извештај со членарините', 'Враќање на производ со сторно, никогаш со бришење'],
        photo: 'elena-mic', photoAlt: 'Девојка во маица Roster снима видео во теретана', phone: 'p-shop', phoneAlt: 'Продажба на телефон: производи со цена и залиха',
        desk: 'd-shop', deskL: 'Продажба', deskC: 'Производите и сметката на еден екран, со залихата под секој производ.' },
      { id: 'brand', title: 'Вашето лого, вашата апликација',
        p: 'Сопственикот го прикачува логото на теретаната и тоа се појавува насекаде: во апликацијата за членовите, кај рецепцијата и на екранот на влезот. За членовите, Roster изгледа како апликација на вашата теретана.',
        ticks: ['Името и логото на вашата теретана на секој екран', 'Секоја теретана ги гледа само своите членови и податоци', 'Без продавница за апликации: се отвара од QR-кодот на постерот'],
        photo: 'elena-logo', photoAlt: 'Девојка во маица Roster во теретана', phone: 'p-brand', phoneAlt: 'Апликацијата за членови со логото и името на теретаната горе, профилна слика на членката и QR-код за влез' },
    ] as NF[],
    addon: 'Групни тренинзи со резервации: дополнителна услуга, цена по договор.',
    offerS: 'Цени месечно. Без долг договор: прекинувате кога сакате. Годишно плаќате 10 месеци, добивате 12.',
    inclK: 'Во секој пакет:', incl: [['Бизнис-сајт за вашата теретана', ''], ['Маица за Member of the Quarter', ''], ['Обука и поддршка од мене', ''], ['Плаќање членарина во апликацијата', 'наскоро']],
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
    endT: 'Да почнеме?', endP: 'Еден час заедно и вашата теретана е во Roster. Првиот месец не плаќате ништо.', city: 'iomys, Скопје',
    foot: '© 2026 iomys · Скопје · Направено во Македонија', theme: ['Светла тема', 'Темна тема'], lang: 'English',
    phone: { hello: 'Добредојде,', member: 'Ана Петровска', once: 'Важи за едно скенирање', active: 'Членарина активна', until: 'до 31.12 · серија 12 недели' },
    canvas: 'Телефон на член со QR код за влез во теретана',
  },
  en: {
    name: 'David', nav: ['Benefits', 'New', 'Getting started', 'Offer', 'FAQ'], contact: 'Contact', home: 'Roster, home',
    kicker: 'Gym software · Skopje', h1a: 'Your gym,', h1b: 'in your pocket.',
    lead: 'Members, QR check-ins, payments and the till in one place. Built by someone who spent years at a front desk and knows where the money slips away. It runs on the phones and computers you already have.',
    cta: 'Book a free meeting', copied: 'Copied',
    sheet: { t: 'Free meeting', p: 'The first month is free. Swipe up.', pDown: 'Swipe down to close.', open: 'Open contact', close: 'Close contact' },
    form: { name: 'Full name', gym: 'Gym and city', reply: 'Email or phone for our reply', msg: 'Message', msgPh: 'E.g. we have about 200 members and want to see how QR check-in works.', send: 'Send', sending: 'Sending…', ok: 'Thank you! Your message arrived, we will reply within one working day.', err: 'The message was not sent. Write to us directly at', or: 'or write to us at', subject: 'Roster: new message from the website' },
    facts: [['1 month', 'free trial'], ['1 day', 'to go live'], ['0 MKD', 'on hardware']],
    whyK: 'Why Roster',
    quote: '“I know what a busy front desk looks like, because I stood behind one for years: a queue at the desk, the phone ringing, a till that has to balance at the end of the day, and the internet choosing that exact moment to drop. Roster is the system I wish I’d had.”',
    founder: 'from Roster',
    pillarsT: 'Three things a notebook can’t do',
    pillars: [
      ['Offline', 'The front desk never stops', 'When the internet drops, check-ins and payments are kept on the tablet and sent on their own when it returns, with the exact time. No paper, no typing it twice.'],
      ['Till', 'The till adds up, every night', 'Each shift is counted on its own, without the receptionist knowing what should be there. Mistakes are fixed with a storno, never deleted. The daily report checks the fiscal register’s Z report against Roster.'],
      ['QR', 'Nobody trains for free', 'The QR code on the member’s phone works for one scan. A screenshot sent to a friend doesn’t work. An expired membership shows at once, and every manual check-in is logged with name and time.'],
    ],
    ownerK: 'For the owner', ownerT: 'Know what happens, even when you’re not there',
    ownerP: 'From home, on holiday, on your phone: who is inside, what was taken, which shift is short and whose membership is ending. Every evening a daily report for the whole front desk, checked against the fiscal register’s Z report.',
    ticks: ['Shifts are counted blind, each on its own', 'An honest receptionist has proof of it', 'An alert for every storno and difference'],
    scr: { live: 'live', inside: 'In the gym now', paid: 'Taken today', diff: 'Shift difference', paidN: '18,400', diffN: '−200', cur: 'MKD', locker: 'Locker', manual: 'manual', note: 'Sample view with made-up names.', aria: 'Sample view of the owner’s screen',
      rows: [['Ana Petrovska', 'QR', '07:12', '14'], ['Marko Ilievski', 'QR', '07:18', '3'], ['Elena Stojanova', 'FitKit', '07:25', '22'], ['Igor Trajkov', 'm', '07:31', '']] },
    featT: 'Everything the front desk does every day',
    features: [
      ['FitKit and partners', 'FitKit guests are checked in with one click. A monthly report by date and name, to check against their statement.'],
      ['Member app', 'Membership, visits, attendance streak and a reminder before it runs out. Opened from the QR on the poster, no app store needed.'],
      ['Lockers and keys', 'A locker is assigned at check-in. You see which key wasn’t returned and which was lost.'],
      ['Company invoices', 'Memberships paid by a company, with an invoice, due date and a reminder for unpaid ones.'],
      ['Freezing', 'A membership can be frozen when a member is ill or travelling, and the paid days are not lost.'],
      ['Oversight', 'Till differences, stornos, manual check-ins, a shift left open: it all reaches the owner, with a name.'],
      ['All your data in Excel', 'One click, whenever you like: members, payments, visits, shifts. The data is yours.'],
      ['Macedonian and English', 'For the front desk and for members, light and dark, on computer, tablet and phone.'],
    ],
    awardK: 'For members', awardT: 'Member of the Quarter gets a T-shirt, as a gift',
    awardP: ['We split the year into 4 chapters. At the end of each, Roster finds the most regular member on its own. You announce them and tell us their Instagram name and T-shirt size. We make it, with your gym’s logo and “powered by Roster”, ', 'free', ', as a gift and a thank-you from the Roster team to every member who is part of the gym’s story.'],
    awardM: 'The member and the gym share it on Instagram. Motivation for members, free advertising for you.',
    photosK: 'In the gym', photosT: 'You train. Roster runs the gym.', photosP: 'QR check-in, memberships, lockers and the wall of the day run on their own, so the front desk has time for people.', photosAlt: ['A member in a Roster t-shirt posing in the gym', 'A smiling member in a Roster t-shirt', 'A member with headphones in a Roster t-shirt'],
    wallK: 'New for members', wallT: 'The wall of the day: photos from the gym only',
    wallP: 'Members post a photo only while they are inside your gym. Roster puts a stamp on every photo that cannot be changed: check-in time, visits this month and weeks in a row. Not just another story, but proof they trained.',
    wallM: 'The wall starts empty every day. Other members give a 💪, and the front desk sees every photo with one click and hides it if it is not right.',
    shotsK: 'From the demo', shotsT: 'See the app',
    shotsP: 'Real Roster screens, from a demo gym with made-up members.',
    shots: [
      ['d-dashboard', 'Overview', 'Everything at a glance: who is inside, revenue this month, the busiest hours and warnings.'],
      ['d-checkin', 'Check-in', 'The member’s QR code is scanned with a laptop or phone camera. A manual entry is always logged with a name.'],
      ['d-lockers', 'Lockers', 'Men’s lockers in blue, women’s in pink. Roster hands out a free locker and remembers who kept the key.'],
      ['d-member', 'Members', 'A member card: visits, payments, freezing and renewing in one click.'],
      ['d-audit', 'Oversight', 'Cash per staff member, open shifts and every event with a name and time.'],
      ['d-revenue', 'Revenue', 'Revenue this month and last, by cash, card and invoice, with partner visits apart.'],
    ] as [string, string, string][],
    phonesT: 'The member app',
    phones: [
      ['p-member', 'My QR', 'The code changes and works for one scan.'],
      ['p-trainer', 'Digital trainer', 'Answers about machines, programs and food.'],
      ['p-progress', 'Progress', 'Workouts, weeks in a row and badges.'],
      ['p-wall', 'Wall of the day', 'Photos from inside only, with a stamp.'],
    ] as [string, string, string][],
    wallMock3: { who: 'Mila K.', av: 'MK', ago: '20 min ago', inT: 'In 19:05', month: 'visit 9 this month', weeks: '🔥 3 weeks in a row', cap: 'Back day', aria: 'A third example photo on the wall of the day, with its stamp' },
    wallMock2: { who: 'Reception', av: 'R', ago: '1 h ago', inT: 'In 06:25', month: 'visit 21 this month', weeks: '🔥 9 weeks in a row', cap: 'A workout before my shift', aria: 'A second example photo on the wall of the day, with its stamp' },
    wallMock: { who: 'The noLMTS team', av: 'NL', ago: '5 min ago', inT: 'In 18:40', month: 'visit 14 this month', weeks: '🔥 6 weeks in a row', cap: 'The three of us before training', aria: 'Example photo on the wall of the day, with its stamp: check-in time, visits this month and weeks in a row' },
    tee: { title: 'Member of the Quarter', month: 'Winner of Q4 2026', name: '@member.name', logo1: 'Your gym’s', logo2: 'logo', aria: 'T-shirt: Member of the Quarter and the member’s Instagram name on the chest, the gym’s logo in the middle, powered by Roster right under it' },
    stepsT: 'From notebook to Roster in one day',
    steps: [
      ['Meeting', '15 minutes at your gym. I show you on your own tablet, no obligation.'],
      ['Setup', 'One hour together: prices, staff, lockers. Members come over from Excel all at once.'],
      ['Training', '15 minutes with your receptionists. All in Macedonian, with big buttons.'],
      ['The first days', 'I’m at the front desk at the busiest hours, side by side with your team.'],
    ],
    trustT: 'Your data is yours',
    trust: [['Export any time', 'All your data in one Excel file, one click, without asking anyone.'], ['A written guarantee', 'If Roster ever stops: at least 3 months’ notice, and paid time is refunded.'], ['Separate and protected', 'Each gym sees only its own data. Passwords are stored encrypted.']],
    clientsK: 'Already on Roster', clientsT: 'The first gyms chose Roster',
    clientsP: 'From Zagreb to Split. We built the Pulse Fitness and noLMTS websites, included in the price. Click and have a look.',
    clients: [['Pulse Fitness', 'Zagreb', 'https://pulse-fitness-zg.onrender.com', 'With us now'], ['noLMTS', 'Zagreb', 'https://nolmts-zg.onrender.com', 'Starts in December'], ['Auron Fitness', 'Split', 'https://auron-fitness.hr/', 'Joining soon']] as [string, string, string, string][],
    priceN: '1', offerK: 'Free trial', offerT: 'One month free, no commitment', per: 'month free',
    offerP: 'Use Roster in your gym for a whole month, with real members. No card needed and no commitment: if it is not for you, you simply don’t continue. If you stay, you pay by the size of your gym, from 1,490 MKD a month.',
    tiers: [['Start', 'up to 150 members', '1,490 MKD'], ['Standard', 'up to 500 members', '2,490 MKD'], ['Chain', 'several branches', 'by agreement']],
    newK: 'New in Roster', newT: 'Three new things for your gym',
    nf: [
      { id: 'classes', badge: 'Add-on service · priced by agreement', title: 'Group classes, booked in the app',
        p: 'Members see the timetable, book a place with one tap and see how many places are left. When a class is full, nobody else can book. Cancelling is allowed up to the time you choose.',
        ticks: ['Attendance marks itself: scanning in at the door marks the member as present', 'The front desk sees who booked each class and can book for a member', 'Switched on only for gyms that run group classes'],
        photo: 'elena-train', photoAlt: 'A woman in a Roster T-shirt training with dumbbells', phone: 'p-classes', phoneAlt: 'Group classes in the member app: times, free places and a Book button',
        desk: 'd-classes', deskL: 'Group classes', deskC: 'The week’s classes, how many booked and how many came.' },
      { id: 'shop', title: 'Front-desk sales: water, supplements, gear',
        p: 'The receptionist picks the products; Roster adds up the bill, prints the fiscal receipt with every item and lowers the stock. The owner sees what sold, in which shift, and what is running low.',
        ticks: ['Stock, with a warning when something runs low', 'Cash or card, in the same daily report as memberships', 'Returns by reversal, never by deleting'],
        photo: 'elena-mic', photoAlt: 'A woman in a Roster T-shirt filming a video in a gym', phone: 'p-shop', phoneAlt: 'Sales on a phone: products with price and stock',
        desk: 'd-shop', deskL: 'Sales', deskC: 'Products and the bill on one screen, with the stock under each product.' },
      { id: 'brand', title: 'Your logo, your app',
        p: 'The owner uploads the gym’s logo and it shows everywhere: in the member app, at the front desk and on the screen at the door. To members, Roster looks like your gym’s own app.',
        ticks: ['Your gym’s name and logo on every screen', 'Each gym sees only its own members and data', 'No app store: it opens from the QR code on the poster'],
        photo: 'elena-logo', photoAlt: 'A woman in a Roster T-shirt in a gym', phone: 'p-brand', phoneAlt: 'The member app with the gym’s logo and name at the top and a QR code for entry' },
    ] as NF[],
    addon: 'Group classes with booking: an add-on service, priced by agreement.',
    offerS: 'Monthly prices. No long contract: stop whenever you like. Pay yearly: 10 months for 12.',
    inclK: 'In every plan:', incl: [['A business website for your gym', ''], ['Member of the Quarter T-shirts', ''], ['Training and support from me', ''], ['Membership payments in the app', 'coming soon']],
    faqT: 'Questions owners ask',
    faq: [
      ['Do I need to buy a scanner or special hardware?', 'No. Roster runs on the phones and computers you already have: the front desk scans the QR code with the phone or laptop camera. If you want it faster later, a USB reader costs about 4,500 MKD, and a screen for members at the entrance is an ordinary tablet. Your choice, not a requirement.'],
      ['What is the business website I get?', 'A modern website for your gym: prices, opening hours, location and contact, in Macedonian and English, made for phones. We build it, and it is included in the monthly price at no extra cost.'],
      ['Can members pay their membership in the app?', 'Coming soon. If you want it, a member will be able to renew with a card right in the app, and you will see the payment at once. It is your choice: anyone who prefers can keep paying at the front desk.'],
      ['What if the internet goes down?', 'The front desk keeps working. Everything is kept on the tablet and sent on its own when the internet is back.'],
      ['What about members without a smartphone?', 'The front desk checks them in by name in five seconds. Every manual check-in is logged: who did it and when.'],
      ['Does Roster issue fiscal receipts?', 'Yes. Connect your fiscal printer and the receipt prints straight from Roster, from a computer or a phone. The daily report then checks the Z report against the payments.'],
      ['Does it work with FitKit?', 'Yes. The visit is confirmed in the FitKit app as before, recorded in Roster with one click, and counted in the monthly report.'],
      ['How safe are the data and the app?', 'We build security in from day one, not as an afterthought. Everything travels over an encrypted connection (HTTPS), and the database runs at a professional provider, encrypted. Each gym sees only its own members: the server checks this on every request, not the app on the phone. The front desk sees only what it needs for the job; revenue and settings are for the owner and manager. Passwords are stored encrypted, so nobody can read them, not even us. A member’s QR code changes every 30 seconds and works for one scan, and signing in from a new phone has to be approved by the front desk. Every storno, manual check-in and written-off debt is logged with a name and time. Before every new version we run more than 400 automated security checks.'],
      ['What if Roster stops working?', 'You can download your data to Excel at any time. The terms promise at least 3 months’ written notice, and paid time is refunded.'],
      ['How long does it take to start?', 'One day. Setup and members in the evening, training in the morning, and the gym runs on Roster.'],
    ],
    endT: 'Shall we start?', endP: 'One hour together and your gym is on Roster. You pay nothing for the first month.', city: 'iomys, Skopje',
    foot: '© 2026 iomys · Skopje · Made in North Macedonia', theme: ['Light theme', 'Dark theme'], lang: 'Македонски',
    phone: { hello: 'Welcome,', member: 'Ana Petrovska', once: 'Valid for one scan', active: 'Membership active', until: 'until 31.12 · 12-week streak' },
    canvas: 'A member’s phone with a QR code for the gym entrance',
  },
  hr: {
    name: 'David', nav: ['Prednosti', 'Novo', 'Početak', 'Ponuda', 'Pitanja'], contact: 'Kontakt', home: 'Roster, početna',
    kicker: 'Softver za teretane', h1a: 'Vaša teretana,', h1b: 'u vašem džepu.',
    lead: 'Članovi, QR ulazi, uplate i blagajna na jednom mjestu. Izradio ga je netko tko je godinama radio na recepciji i zna gdje novac curi. Radi na mobitelima i računalima koje već imate.',
    cta: 'Dogovorite besplatni sastanak', copied: 'Kopirano',
    sheet: { t: 'Besplatni sastanak', p: 'Prvi mjesec je besplatan. Povucite gore.', pDown: 'Povucite dolje za zatvaranje.', open: 'Otvori kontakt', close: 'Zatvori kontakt' },
    form: { name: 'Ime i prezime', gym: 'Teretana i grad', reply: 'Email ili telefon za odgovor', msg: 'Poruka', msgPh: 'Npr. imamo oko 200 članova i želimo vidjeti kako radi QR ulaz.', send: 'Pošalji', sending: 'Šaljem…', ok: 'Hvala! Poruka je stigla, javit ćemo vam se u roku od jednog radnog dana.', err: 'Poruka nije poslana. Pišite nam izravno na', or: 'ili nam pišite na', subject: 'Roster: nova poruka s web stranice' },
    facts: [['1 mjesec', 'besplatno'], ['1 dan', 'do početka rada'], ['0 €', 'za opremu']],
    whyK: 'Zašto Roster',
    quote: '„Znam kako izgleda gužva na recepciji jer sam godinama stajao iza nje: red na pultu, telefon zvoni, blagajna se na kraju dana mora složiti, a internet baš tada odluči pasti. Roster je sustav koji sam tada želio imati.”',
    founder: 'iz Rostera',
    pillarsT: 'Tri stvari koje bilježnica ne može',
    pillars: [
      ['Bez interneta', 'Recepcija ne staje', 'Kad internet padne, ulazi i uplate čuvaju se na tabletu i šalju se sami kad se vrati, s točnim vremenom. Bez papira, bez dvostrukog upisivanja.'],
      ['Blagajna', 'Blagajna se slaže, svaku večer', 'Svaka smjena broji se zasebno, a da recepcionar ne zna koliko bi trebalo biti. Greške se ispravljaju stornom, nikad brisanjem. Na kraju dana vidite točno koliko je naplaćeno.'],
      ['QR', 'Nitko ne trenira besplatno', 'QR kod na mobitelu člana vrijedi za jedno skeniranje. Snimka zaslona poslana prijatelju ne radi. Istekla članarina vidi se odmah, a svaki ručni ulaz bilježi se s imenom i vremenom.'],
    ],
    ownerK: 'Za vlasnika', ownerT: 'Znajte što se događa, i kad niste tamo',
    ownerP: 'Od kuće, s godišnjeg, s mobitela: tko je unutra, koliko je naplaćeno, kojoj smjeni fali i kome ističe članarina. Svaku večer dnevni izvještaj za cijelu recepciju.',
    ticks: ['Smjene se broje naslijepo, svaka zasebno', 'Pošten recepcionar ima dokaz za to', 'Upozorenje za svaki storno i razliku'],
    scr: { live: 'uživo', inside: 'Sada u teretani', paid: 'Naplaćeno danas', diff: 'Razlika u smjeni', paidN: '300', diffN: '−3', cur: '€', locker: 'Ormarić', manual: 'ručno', note: 'Primjer prikaza s izmišljenim imenima.', aria: 'Primjer vlasnikova zaslona',
      rows: [['Ana Petrovska', 'QR', '07:12', '14'], ['Marko Ilievski', 'QR', '07:18', '3'], ['Elena Stojanova', 'FitKit', '07:25', '22'], ['Igor Trajkov', 'r', '07:31', '']] },
    featT: 'Sve što recepcija radi svaki dan',
    features: [
      ['FitKit i partneri', 'FitKit gosti ulaze jednim klikom. Mjesečni izvještaj po datumu i imenu, za usporedbu s njihovim obračunom.'],
      ['Aplikacija za članove', 'Članarina, dolasci, niz treninga i podsjetnik prije isteka. Otvara se preko QR koda s plakata, bez trgovine aplikacija.'],
      ['Ormarići i ključevi', 'Ormarić se dodjeljuje pri ulazu. Vidite koji ključ nije vraćen, a koji je izgubljen.'],
      ['Računi za tvrtke', 'Članarine koje plaća tvrtka, s računom, rokom plaćanja i podsjetnikom za neplaćene.'],
      ['Zamrzavanje', 'Članarina se može zamrznuti kad je član bolestan ili na putu, a plaćeni dani se ne gube.'],
      ['Nadzor', 'Razlike u blagajni, storna, ručni ulazi, smjena ostavljena otvorena: sve stiže do vlasnika, s imenom.'],
      ['Svi podaci u Excelu', 'Jednim klikom, kad god želite: članovi, uplate, dolasci, smjene. Podaci su vaši.'],
      ['Makedonski i engleski', 'Za recepciju i za članove, svijetla i tamna tema, na računalu, tabletu i mobitelu.'],
    ],
    awardK: 'Za članove', awardT: 'Član tromjesečja dobiva majicu, na dar',
    awardP: ['Godinu dijelimo na 4 poglavlja. Na kraju svakog Roster sam pronalazi najredovitijeg člana. Vi ga objavite i javite nam njegovo Instagram ime i veličinu majice. Mi je izrađujemo, s logom vaše teretane i „powered by Roster”, ', 'besplatno', ', kao dar i zahvalu Roster tima svakom članu koji je dio priče teretane.'],
    awardM: 'Član i teretana dijele je na Instagramu. Motivacija za članove, besplatna reklama za vas.',
    photosK: 'U teretani', photosT: 'Ti treniraj. Roster vodi teretanu.', photosP: 'Prijava QR kodom, članarine, ormarići i Zid dana rade sami, pa recepciji ostaje vremena za ljude.', photosAlt: ['Vježbačica u Roster majici pozira u teretani', 'Nasmijana vježbačica u Roster majici', 'Vježbačica sa slušalicama u Roster majici'],
    wallK: 'Novo za članove', wallT: 'Zid dana: samo fotografije iz teretane',
    wallP: 'Članovi objavljuju fotografiju samo dok su u vašoj teretani. Roster na svaku fotografiju stavlja pečat koji se ne može promijeniti: vrijeme ulaska, dolasci ovaj mjesec i tjedni zaredom. Ne još jedan story, nego dokaz da su trenirali.',
    wallM: 'Zid svaki dan počinje prazan. Drugi članovi daju 💪, a recepcija jednim klikom vidi svaku fotografiju i sakrije je ako nije u redu.',
    shotsK: 'Iz demoa', shotsT: 'Pogledajte aplikaciju',
    shotsP: 'Pravi zasloni Rostera, iz demo teretane s izmišljenim članovima.',
    shots: [
      ['d-dashboard', 'Pregled', 'Sve na prvi pogled: tko je unutra, prihod ovaj mjesec, najprometniji sati i upozorenja.'],
      ['d-checkin', 'Ulazi', 'QR kod člana skenira se kamerom laptopa ili mobitela. Ručni ulaz uvijek se bilježi s imenom.'],
      ['d-lockers', 'Ormarići', 'Muški ormarići plavi, ženski rozi. Roster dodjeljuje slobodan ormarić i pamti tko je zadržao ključ.'],
      ['d-member', 'Članovi', 'Kartica člana: dolasci, uplate, zamrzavanje i produženje jednim klikom.'],
      ['d-audit', 'Nadzor', 'Gotovina po zaposleniku, otvorene smjene i svaki događaj s imenom i vremenom.'],
      ['d-revenue', 'Prihodi', 'Prihod ovaj i prošli mjesec, po gotovini, kartici i računu, s partnerskim dolascima zasebno.'],
    ] as [string, string, string][],
    phonesT: 'Aplikacija za članove',
    phones: [
      ['p-member', 'Moj QR', 'Kod se mijenja i vrijedi za jedno skeniranje.'],
      ['p-trainer', 'Digitalni trener', 'Odgovara o spravama, programima i prehrani.'],
      ['p-progress', 'Napredak', 'Treninzi, tjedni zaredom i značke.'],
      ['p-wall', 'Zid dana', 'Fotografije samo iznutra, s pečatom.'],
    ] as [string, string, string][],
    wallMock3: { who: 'Mila K.', av: 'MK', ago: 'prije 20 min', inT: 'Ulaz 19:05', month: '9. dolazak ovaj mjesec', weeks: '🔥 3 tjedna zaredom', cap: 'Dan za leđa', aria: 'Treći primjer fotografije na Zidu dana, s pečatom' },
    wallMock2: { who: 'Recepcija', av: 'R', ago: 'prije 1 h', inT: 'Ulaz 06:25', month: '21. dolazak ovaj mjesec', weeks: '🔥 9 tjedana zaredom', cap: 'Trening prije smjene', aria: 'Drugi primjer fotografije na Zidu dana, s pečatom' },
    wallMock: { who: 'Tim noLMTS', av: 'NL', ago: 'prije 5 min', inT: 'Ulaz 18:40', month: '14. dolazak ovaj mjesec', weeks: '🔥 6 tjedana zaredom', cap: 'Nas troje prije treninga', aria: 'Primjer fotografije na Zidu dana, s pečatom: vrijeme ulaska, dolasci ovaj mjesec i tjedni zaredom' },
    tee: { title: 'Član tromjesečja', month: 'Pobjednik Q4 2026', name: '@ime.clana', logo1: 'Logo vaše', logo2: 'teretane', aria: 'Majica: Član tromjesečja i Instagram ime člana na prsima, logo teretane u sredini, powered by Roster odmah ispod' },
    stepsT: 'Od bilježnice do Rostera u jednom danu',
    steps: [
      ['Sastanak', '15 minuta u vašoj teretani. Pokažem vam na vašem tabletu, bez obveze.'],
      ['Postavljanje', 'Jedan sat zajedno: cijene, zaposlenici, ormarići. Članovi se prenose iz Excela odjednom.'],
      ['Obuka', '15 minuta s vašim recepcionarima. Jednostavno, s velikim gumbima.'],
      ['Prvi dani', 'Na recepciji sam u najprometnijim satima, rame uz rame s vašim timom.'],
    ],
    trustT: 'Vaši podaci su vaši',
    trust: [['Izvoz bilo kada', 'Svi vaši podaci u jednoj Excel datoteci, jednim klikom, bez pitanja ikoga.'], ['Pisano jamstvo', 'Ako Roster ikad prestane s radom: najmanje 3 mjeseca unaprijed obavijest, a plaćeno vrijeme se vraća.'], ['Odvojeno i zaštićeno', 'Svaka teretana vidi samo svoje podatke. Lozinke se čuvaju šifrirane.']],
    clientsK: 'Već na Rosteru', clientsT: 'Prve teretane odabrale su Roster',
    clientsP: 'Od Zagreba do Splita. Izradili smo web stranice za Pulse Fitness i noLMTS, uključeno u cijenu. Kliknite i pogledajte.',
    clients: [['Pulse Fitness', 'Zagreb', 'https://pulse-fitness-zg.onrender.com', 'Već s nama'], ['noLMTS', 'Zagreb', 'https://nolmts-zg.onrender.com', 'Počinje u prosincu'], ['Auron Fitness', 'Split', 'https://auron-fitness.hr/', 'Uskoro s nama']] as [string, string, string, string][],
    priceN: '1', offerK: 'Besplatna proba', offerT: 'Mjesec dana besplatno, bez obveze', per: 'mjesec besplatno',
    offerP: 'Koristite Roster u svojoj teretani cijeli mjesec, s pravim članovima. Bez kartice i bez obveze: ako vam ne odgovara, jednostavno ne nastavljate. Ako ostanete, plaćate prema broju članova, od 24 € mjesečno.',
    tiers: [['Start', 'do 150 članova', '24 €'], ['Standard', 'do 500 članova', '40 €'], ['Lanac', 'više poslovnica', 'po dogovoru']],
    newK: 'Novo u Rosteru', newT: 'Tri nove stvari za vašu teretanu',
    nf: [
      { id: 'classes', badge: 'Dodatna usluga · cijena po dogovoru', title: 'Grupni treninzi, s rezervacijom u aplikaciji',
        p: 'Članovi vide raspored, rezerviraju mjesto jednim dodirom i vide koliko je mjesta ostalo. Kad je termin pun, nema više rezervacija. Otkazivanje vrijedi do vremena koje vi odredite.',
        ticks: ['Dolazak se bilježi sam: skeniranje na ulazu označava člana kao prisutnog', 'Recepcija vidi tko je rezervirao svaki termin i može rezervirati za člana', 'Uključuje se samo za teretane koje drže grupne treninge'],
        photo: 'elena-train', photoAlt: 'Vježbačica u Roster majici trenira s bučicama', phone: 'p-classes', phoneAlt: 'Grupni treninzi u aplikaciji za članove: termini, slobodna mjesta i gumb za rezervaciju',
        desk: 'd-classes', deskL: 'Grupni treninzi', deskC: 'Termini za tjedan, koliko je rezervirano i koliko ih je došlo.' },
      { id: 'shop', title: 'Prodaja na recepciji: voda, suplementi, oprema',
        p: 'Recepcionar odabere proizvode, a Roster zbroji račun i smanji zalihu. Vlasnik vidi što se prodalo, u kojoj smjeni i čega je pri kraju.',
        ticks: ['Zaliha, s upozorenjem kad nečega ponestaje', 'Gotovina ili kartica, u istom dnevnom izvještaju kao članarine', 'Povrat proizvoda stornom, nikad brisanjem'],
        photo: 'elena-mic', photoAlt: 'Djevojka u Roster majici snima video u teretani', phone: 'p-shop', phoneAlt: 'Prodaja na mobitelu: proizvodi s cijenom i zalihom',
        desk: 'd-shop', deskL: 'Prodaja', deskC: 'Proizvodi i račun na jednom ekranu, sa zalihom ispod svakog proizvoda.' },
      { id: 'brand', title: 'Vaš logo, vaša aplikacija',
        p: 'Vlasnik učita logo teretane i on se pojavljuje svugdje: u aplikaciji za članove, na recepciji i na ekranu na ulazu. Članovima Roster izgleda kao aplikacija vaše teretane.',
        ticks: ['Ime i logo vaše teretane na svakom ekranu', 'Svaka teretana vidi samo svoje članove i podatke', 'Bez trgovine aplikacijama: otvara se s QR koda na posteru'],
        photo: 'elena-logo', photoAlt: 'Djevojka u Roster majici u teretani', phone: 'p-brand', phoneAlt: 'Aplikacija za članove s logom i imenom teretane na vrhu i QR kodom za ulaz' },
    ] as NF[],
    addon: 'Grupni treninzi s rezervacijom: dodatna usluga, cijena po dogovoru.',
    offerS: 'Mjesečne cijene. Bez dugog ugovora: prestanite kad god želite. Godišnje plaćanje: 10 mjeseci za 12.',
    inclK: 'U svakom paketu:', incl: [['Poslovna web stranica za vašu teretanu', ''], ['Majice za člana tromjesečja', ''], ['Obuka i podrška od mene', ''], ['Plaćanje članarine u aplikaciji', 'uskoro']],
    faqT: 'Pitanja koja vlasnici postavljaju',
    faq: [
      ['Trebam li kupiti skener ili posebnu opremu?', 'Ne. Roster radi na mobitelima i računalima koje već imate: recepcija skenira QR kod kamerom mobitela ili laptopa. Ako kasnije želite brže, USB čitač košta oko 70 €, a zaslon za članove na ulazu je običan tablet. Vaš izbor, ne obveza.'],
      ['Kakvu poslovnu web stranicu dobivam?', 'Modernu web stranicu za vašu teretanu: cijene, radno vrijeme, lokacija i kontakt, prilagođena mobitelima. Mi je izrađujemo i uključena je u mjesečnu cijenu bez dodatnog troška.'],
      ['Mogu li članovi platiti članarinu u aplikaciji?', 'Uskoro. Ako želite, član će moći produžiti članarinu karticom izravno u aplikaciji, a vi ćete uplatu vidjeti odmah. Vaš je izbor: tko želi, može i dalje plaćati na recepciji.'],
      ['Što ako padne internet?', 'Recepcija radi dalje. Sve se čuva na tabletu i šalje samo kad se internet vrati.'],
      ['Što s članovima bez pametnog telefona?', 'Recepcija ih upisuje po imenu za pet sekundi. Svaki ručni ulaz se bilježi: tko ga je napravio i kada.'],
      ['Izdaje li Roster fiskalne račune?', 'Ne. Račune i dalje izdajete svojim sustavom za fiskalizaciju, kao i dosad. Roster zamjenjuje bilježnicu: vodi članove, uplate, dolaske i smjene na jednom mjestu.'],
      ['Radi li s FitKitom?', 'Da. Dolazak se potvrđuje u FitKit aplikaciji kao i dosad, bilježi se u Rosteru jednim klikom i ulazi u mjesečni izvještaj.'],
      ['Koliko su sigurni podaci i aplikacija?', 'Sigurnost gradimo od prvog dana, ne dodajemo je naknadno. Sve ide preko šifrirane veze (HTTPS), a baza je kod profesionalnog pružatelja i šifrirana je. Svaka teretana vidi samo svoje članove: to provjerava poslužitelj pri svakom zahtjevu, ne aplikacija na mobitelu. Recepcija vidi samo ono što joj treba za posao, a prihode i postavke vidi samo vlasnik, odnosno menadžer. Lozinke se čuvaju šifrirane, pa ih nitko ne može pročitati, ni mi. QR kod člana mijenja se svakih 30 sekundi i vrijedi za jedno skeniranje, a prijavu s novog mobitela mora odobriti recepcija. Svaki storno, ručni ulaz i otpisani dug bilježi se s imenom i vremenom. Prije svake nove verzije pokrećemo više od 400 automatskih sigurnosnih provjera.'],
      ['Što ako Roster prestane s radom?', 'Svoje podatke možete preuzeti u Excel bilo kada. Uvjeti jamče najmanje 3 mjeseca pisane obavijesti, a plaćeno vrijeme se vraća.'],
      ['Koliko traje početak?', 'Jedan dan. Postavljanje i članovi navečer, obuka ujutro, i teretana radi na Rosteru.'],
    ],
    endT: 'Krenemo?', endP: 'Jedan sat zajedno i vaša teretana je na Rosteru. Prvi mjesec ne plaćate ništa.', city: 'iomys, Skopje',
    foot: '© 2026 iomys · Skopje · Izrađeno u Sjevernoj Makedoniji', theme: ['Svijetla tema', 'Tamna tema'], lang: 'Jezik',
    phone: { hello: 'Dobro došli,', member: 'Ana Petrovska', once: 'Vrijedi za jedno skeniranje', active: 'Članarina aktivna', until: 'do 31.12 · niz od 12 tjedana' },
    canvas: 'Mobitel člana s QR kodom za ulaz u teretanu',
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
      <b>Roster</b>
    </span>
  )
}

function CallButton({ t, big }: { t: Dict; big?: boolean }) {
  return (
    <span className="call">
      <a className={'btn primary' + (big ? ' big' : '')} href="#kontakt">{t.cta}</a>
      <a className="btn ghost" href={'mailto:' + EMAIL}>{EMAIL}</a>
    </span>
  )
}

function ContactForm({ t }: { t: Dict }) {
  const f = t.form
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
      <div className="screen-top"><Logo size={22} /><span className="dot-live">{s.live}</span></div>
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
      <button className="tog" onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} aria-label={'Јазик · Language · Jezik: ' + cur[2]}>{cur[1]}</button>
      <span className={'lang-menu' + (open ? ' on' : '')} role="menu" inert={!open}>
        {LANGS.map(([k, code, name]) => (
          <button key={k} role="menuitemradio" aria-checked={k === lang} className={k === lang ? 'here' : ''} onClick={() => { setLang(k); setOpen(false) }}>
            <b>{code}</b>{name}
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

export default function App() {
  const [lang, setLangS] = useState<Lang>(() => {
    // ?lang=hr in a link wins, then the visitor's earlier choice, then a Croatian browser, then Macedonian
    const ok = (v: string | null) => (LANGS.some((l) => l[0] === v) ? (v as Lang) : null)
    const q = ok(new URLSearchParams(location.search).get('lang'))
    if (q) { store.set('roster.site.lang', q); return q }
    return ok(store.get('roster.site.lang')) ?? (/^(hr|bs)\b/i.test(navigator.language) ? 'hr' : 'mk')
  })
  const [theme, setThemeS] = useState<Theme>(() => (store.get('roster.site.theme') as Theme) ?? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'))
  const setLang = (l: Lang) => { setLangS(l); store.set('roster.site.lang', l) }
  const setTheme = (x: Theme) => { setThemeS(x); store.set('roster.site.theme', x) }
  useEffect(() => { document.documentElement.lang = lang; document.title = { mk: 'Roster: софтвер за теретани', en: 'Roster: gym software', hr: 'Roster: softver za teretane' }[lang] }, [lang])
  useEffect(() => { document.documentElement.dataset.theme = theme; document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#111315' : '#F3F4F1') }, [theme])
  const t = T[lang]
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => { const f = () => setScrolled(scrollY > 20); addEventListener('scroll', f, { passive: true }); f(); return () => removeEventListener('scroll', f) }, [])
  const [open, setOpen] = useState<number | null>(0)
  const ids = ['prednosti', 'novo', 'pocetok', 'ponuda', 'prasanja']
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
  }, [])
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
          {t.nav.map((n, i) => <a key={n} href={'#' + ids[i]} className={here === i ? 'here' : ''} aria-current={here === i ? 'location' : undefined}>{n}</a>)}
        </nav>
        <span className="nav-right"><Toggles t={t} lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} /><a className="btn primary sm" href="#kontakt">{t.contact}</a></span>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-copy">
            <p className="kicker">{t.kicker}</p>
            <h1>{t.h1a}<br />{t.h1b}</h1>
            <p className="lead">{t.lead}</p>
            <CallButton t={t} big />
            <ul className="hero-facts">{t.facts.map(([a, b]) => <li key={a}><b>{a}</b> {b}</li>)}</ul>
          </div>
          <div className="hero-3d">
            <Suspense fallback={<div className="hero-canvas" />}><Hero3D t={t} /></Suspense>
          </div>
        </section>

        <section className="story band">
          <Reveal className="story-inner">
            <p className="kicker">{t.whyK}</p>
            <blockquote>{t.quote}</blockquote>
            <p className="sign"><b>{t.name}</b> {t.founder}</p>
          </Reveal>
        </section>

        <section id="prednosti" className="band">
          <Reveal><h2 className="title">{t.pillarsT}</h2></Reveal>
          <div className="pillars">
            {t.pillars.map(([n, h, d], i) => (
              <Reveal key={h} delay={i * 120}><Tilt className="pillar"><span className="pnum">{n}</span><h3>{h}</h3><p>{d}</p></Tilt></Reveal>
            ))}
          </div>
        </section>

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
        </section>

        <section className="band features">
          <Reveal><h2 className="title">{t.featT}</h2></Reveal>
          <div className="fgrid">
            {t.features.map(([h, d], i) => <Reveal key={h} delay={(i % 4) * 80}><div className="feat"><h3>{h}</h3><p>{d}</p></div></Reveal>)}
          </div>
        </section>

        <Gallery t={t} />

        <NewFeatures t={t} />

        <section className="band award">
          <div className="award-grid">
            <Reveal className="award-copy">
              <p className="kicker">{t.awardK}</p>
              <h2 className="title">{t.awardT}</h2>
              <p>{t.awardP[0]}<b>{t.awardP[1]}</b>{t.awardP[2]}</p>
              <p className="muted">{t.awardM}</p>
            </Reveal>
            <Reveal delay={150}><Tilt className="tee-wrap"><Tee t={t} /></Tilt></Reveal>
          </div>
        </section>

        <section className="band wall">
          <div className="award-grid">
            <Reveal delay={150} className="wall-mock-wrap"><Tilt className="wall-tilt"><WallMock t={t} /></Tilt></Reveal>
            <Reveal className="award-copy">
              <p className="kicker">{t.wallK}</p>
              <h2 className="title">{t.wallT}</h2>
              <p>{t.wallP}</p>
              <p className="muted">{t.wallM}</p>
            </Reveal>
          </div>
        </section>

        <section className="band photos">
          <Reveal className="photos-head">
            <p className="kicker">{t.photosK}</p>
            <h2 className="title">{t.photosT}</h2>
            <p className="muted">{t.photosP}</p>
          </Reveal>
          <div className="photos-row">
            {['team-elena-1', 'team-elena-2', 'team-angela'].map((n, i) => (
              <Reveal key={n} delay={i * 120}><img className="photo" src={`/shots/${n}.webp`} alt={t.photosAlt[i]} width={720} height={1075} loading="lazy" decoding="async" /></Reveal>
            ))}
          </div>
        </section>

        <section id="pocetok" className="band">
          <Reveal><h2 className="title">{t.stepsT}</h2></Reveal>
          <ol className="steps">
            {t.steps.map(([h, d], i) => <Reveal key={h} delay={i * 100}><li><span className="snum">{i + 1}</span><h3>{h}</h3><p>{d}</p></li></Reveal>)}
          </ol>
        </section>

        <section className="band trust">
          <Reveal className="trust-inner">
            <h2 className="title">{t.trustT}</h2>
            <div className="trust-grid">{t.trust.map(([h, d]) => <div key={h}><h3>{h}</h3><p>{d}</p></div>)}</div>
          </Reveal>
        </section>

        <section id="klienti" className="band clients">
          <Reveal>
            <p className="kicker">{t.clientsK}</p>
            <h2 className="title">{t.clientsT}</h2>
            <p className="muted cl-sub">{t.clientsP}</p>
          </Reveal>
          <div className="cl-grid">
            {t.clients.map(([name, city, url, state], n) => (
              <Reveal key={name} delay={n * 100}>
                <a className={'cl-card ' + ['pf', 'nl', 'au'][n]} href={url} target="_blank" rel="noopener">
                  <span className="cl-mark" aria-hidden="true">{n === 2
                    ? <svg viewBox="0 0 48 48"><rect width="48" height="48" rx="24" fill="#1b1b1b" stroke="#ffffff55" /><path d="M14 35 24 12l10 23M18.5 26h11" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    : n
                    ? <svg viewBox="0 0 46 34" fill="none" stroke="#e9e2ff" strokeWidth="2.6" strokeLinecap="round"><path d="M2 3h28a14 14 0 0 1 0 28H14" /><path d="M9 9h21a8 8 0 0 1 0 16H18" /><path d="M22 15h8a2 2 0 0 1 0 4h-6" /></svg>
                    : <svg viewBox="0 0 48 48"><rect width="48" height="48" rx="13" fill="#ff2e4d" /><path d="M7 27h9l3-8 5 15 5-20 4 13h8" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round" /></svg>}</span>
                  <span className="cl-txt"><b>{name}</b><span>{city} · {state}</span></span>
                  <span className="cl-go" aria-hidden="true">↗</span>
                </a>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="ponuda" className="band offer">
          <Reveal className="offer-inner">
            <p className="kicker dark">{t.offerK}</p>
            <h2 className="title">{t.offerT}</h2>
            <div className="offer-row">
              <p className="price">{t.priceN} <span>{t.per}</span></p>
              <p>{t.offerP}</p>
            </div>
            <div className="tiers">{t.tiers.map(([h, w, pr]) => <div key={h}><h3>{h}</h3><p>{w}</p><b>{pr}</b></div>)}</div>
            <p className="addon"><span aria-hidden="true">+</span> {t.addon}</p>
            <ul className="incl" aria-label={t.inclK}><li className="incl-k">{t.inclK}</li>{t.incl.map(([h, tag]) => <li key={h} className="incl-i"><span aria-hidden="true">✓</span><span>{h}{tag && <> <em>{tag}</em></>}</span></li>)}</ul>
            <p className="small">{t.offerS}</p>
          </Reveal>
        </section>

        <section id="prasanja" className="band faq">
          <Reveal><h2 className="title">{t.faqT}</h2></Reveal>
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
          <Reveal className="contact-inner">
            <h2>{t.endT}</h2>
            <p className="lead">{t.endP}</p>
            <ContactForm t={t} />
            <p className="who">{t.form.or} <a href={'mailto:' + EMAIL}>{EMAIL}</a> · {t.city}</p>
          </Reveal>
        </section>
      </main>

      <Sheet t={t} />
      <footer className="foot"><Logo size={26} /><span>{t.foot}</span></footer>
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
  // the orange pill slides from the old tab to the new one, so the eye follows the change
  const tabs = useRef<HTMLDivElement>(null)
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
        <div className="browser-bar" aria-hidden="true"><i /><i /><i /><span>roster.iomys.workers.dev</span></div>
        <a href={`/shots/${id}.webp`} target="_blank" rel="noopener"><img key={id} src={`/shots/${id}.webp`} alt={`${label}: ${cap}`} width={1600} height={1000} /></a>
        <figcaption><b>{label}</b> {cap}</figcaption>
      </figure>
      {/* preload the other screens so switching is instant */}
      <div hidden>{t.shots.map(([k]) => k !== id && <link key={k} rel="prefetch" href={`/shots/${k}.webp`} />)}</div>
      <h3 className="gal-phones-t">{t.phonesT}</h3>
      <div className="phones">
        {t.phones.map(([k, l, c], n) => (
          <Reveal key={k} delay={n * 90}>
            <figure className="phone">
              <img src={`/shots/${k}.webp`} alt={`${l}: ${c}`} width={540} height={1169} loading="lazy" />
              <figcaption><b>{l}</b><span>{c}</span></figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/** What is new: group classes (an add-on), front-desk sales and the gym's own logo. Each row: the words,
 *  a photo with the phone screen over it and, for the first two, the screen at the front desk. */
function NewFeatures({ t }: { t: Dict }) {
  return (
    <section id="novo" className="band newf">
      <Reveal>
        <p className="kicker">{t.newK}</p>
        <h2 className="title">{t.newT}</h2>
      </Reveal>
      {t.nf.map((f, i) => (
        <div key={f.id} className={'nf-row' + (i % 2 ? ' flip' : '')}>
          <Reveal className="nf-copy">
            {f.badge && <p className="nf-badge">{f.badge}</p>}
            <h3 className="nf-title">{f.title}</h3>
            <p>{f.p}</p>
            <ul className="ticks">{f.ticks.map((x) => <li key={x}>{x}</li>)}</ul>
          </Reveal>
          <Reveal delay={150} className="nf-visual">
            <img className="nf-photo" src={`/photos/${f.photo}.webp`} alt={f.photoAlt} width={900} height={1613} loading="lazy" />
            <img className="nf-phone" src={`/shots/${f.phone}.webp`} alt={f.phoneAlt} width={540} height={1169} loading="lazy" />
          </Reveal>
          {f.desk && (
            <Reveal className="nf-desk">
              <figure className="browser">
                <div className="browser-bar" aria-hidden="true"><i /><i /><i /><span>roster.iomys.workers.dev</span></div>
                <a href={`/shots/${f.desk}.webp`} target="_blank" rel="noopener"><img src={`/shots/${f.desk}.webp`} alt={`${f.deskL}: ${f.deskC}`} width={1600} height={1000} loading="lazy" /></a>
                <figcaption><b>{f.deskL}</b> {f.deskC}</figcaption>
              </figure>
            </Reveal>
          )}
        </div>
      ))}
    </section>
  )
}

function WallMock({ t }: { t: Dict }) {
  // two posts in a fanned stack; a click brings the one behind to the front
  const posts = [{ ...t.wallMock, img: '/shots/wall-team.webp', fire: 12, ar: '4 / 5', h: 1038 }, { ...t.wallMock2, img: '/shots/wall-recep.webp', fire: 9, ar: '335 / 597', h: 1194 }, { ...t.wallMock3, img: '/shots/wall-back.webp', fire: 18, ar: '415 / 739', h: 1478 }]
  const [front, setFront] = useState(1)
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
          onPointerDown={(e) => down(e, n)} onClick={() => { if (!suppress.current && n !== front) setFront(n) }}>
          <div className="wm-img" style={{ aspectRatio: w.ar }}>
            <img src={w.img} alt="" width={w.h === 1194 ? 670 : 830} height={w.h} loading="lazy" />
            <span className="wm-stamp"><b>{w.inT}</b><span>{w.month}</span><span>{w.weeks}</span></span>
          </div>
          <figcaption className="wm-meta">
            <span className="wm-av" aria-hidden="true">{w.av}</span>
            <span className="wm-who"><b>{w.who}</b> <small>· {w.ago}</small></span>
            <span className="wm-fire">💪 {w.fire}</span>
          </figcaption>
          <p className="wm-cap">{w.cap}</p>
        </figure>
      ))}
    </div>
  )
}
