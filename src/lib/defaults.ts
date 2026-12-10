import type { Member, Project, Service, Settings } from "./types";

/**
 * Fallback content. Used when Supabase is not configured yet, or a table is
 * empty. Everything here can be replaced from /admin.
 */
export const DEFAULT_SETTINGS: Settings = {
  phone: "+251 937 595 664",
  email: "",
  address: "Addis Ababa · Sheger City, Ethiopia",
  telegram: "https://t.me/abrolabs",
  tiktok: "https://www.tiktok.com/@abrolabs1",
  facebook: "",
  instagram: "",
  linkedin: "",
  youtube: "",
  ascii_video_url: "",
  depth_image_url: "",
  depth_map_url: "",
  portrait_url: "",
  accent: "#2563ff",
  accent2: "#7b3df0",
  signal: "#f5b83d",
  sections: {
    liquid: true,
    exploded: true,
    services: true,
    beforeAfter: true,
    work: true,
    ascii: true,
    depth: true,
    team: true,
    contact: true,
  },
};

const svc = (
  slug: string,
  tag: string,
  sort: number,
  t: [string, string, string],
  b: [string, string, string],
): Service => ({
  id: slug,
  slug,
  tag,
  image_url: null,
  video_url: null,
  sort,
  title_en: t[0],
  title_am: t[1],
  title_om: t[2],
  body_en: b[0],
  body_am: b[1],
  body_om: b[2],
});

export const DEFAULT_SERVICES: Service[] = [
  svc(
    "web",
    "WEB / APP",
    1,
    ["Web & App Development", "ድረ-ገጽ እና መተግበሪያ ልማት", "Misooma Weebsaayitii fi Appii"],
    [
      "Company websites, clinic and school portals, online shops and mobile apps — fast on any phone, any connection.",
      "የድርጅት ድረ-ገጾች፣ የክሊኒክ እና የትምህርት ቤት ፖርታሎች፣ የኦንላይን ሱቆች እና የሞባይል መተግበሪያዎች — በማንኛውም ስልክ እና ኔትወርክ ፈጣን።",
      "Weebsaayitii dhaabbataa, poortaala kilinikaa fi mana barumsaa, suuqii toora interneetii fi appii moobaayilaa — bilbila kamiin iyyuu saffisaa.",
    ],
  ),
  svc(
    "erp",
    "ERP / SYSTEMS",
    2,
    ["School & Business ERP", "የትምህርት ቤት እና የንግድ ERP", "ERP Mana Barumsaa fi Daldalaa"],
    [
      "Students, staff, grades, payments, stock and reports in one system — with a role for every user.",
      "ተማሪዎች፣ ሠራተኞች፣ ውጤቶች፣ ክፍያዎች፣ ክምችት እና ሪፖርቶች በአንድ ሲስተም — ለእያንዳንዱ ተጠቃሚ የራሱ ሚና።",
      "Barattoota, hojjettoota, qabxii, kaffaltii, kuusaa fi gabaasa sirna tokko keessatti — fayyadamaa hundaaf gahee mataa isaa.",
    ],
  ),
  svc(
    "cctv",
    "SECURITY",
    3,
    ["CCTV Camera Installation", "የCCTV ካሜራ ተከላ", "Dhaabbii Kaameraa CCTV"],
    [
      "Camera planning, installation, recording and mobile viewing for homes, shops, offices, schools and clinics.",
      "ለቤቶች፣ ሱቆች፣ ቢሮዎች፣ ትምህርት ቤቶች እና ክሊኒኮች የካሜራ እቅድ፣ ተከላ፣ ቀረጻ እና በስልክ መከታተያ።",
      "Karoora kaameraa, dhaabbii, waraabbii fi bilbilaan hordofuu manneen, suuqiiwwan, waajjiraalee, mana barumsaa fi kilinikootaaf.",
    ],
  ),
  svc(
    "telegram",
    "AUTOMATION",
    4,
    ["Telegram Bots", "የቴሌግራም ቦቶች", "Boottii Telegraam"],
    [
      "Bots that take orders, book appointments, send notifications and answer customers — day and night.",
      "ትዕዛዝ የሚቀበሉ፣ ቀጠሮ የሚይዙ፣ ማሳወቂያ የሚልኩ እና ደንበኞችን ቀን ከሌሊት የሚመልሱ ቦቶች።",
      "Boottii ajaja fudhatan, beellama qabatan, beeksisa ergan fi maamiltootaaf halkanii guyyaa deebii kennan.",
    ],
  ),
  svc(
    "it-support",
    "IT SUPPORT",
    5,
    ["PC & Software Repair", "የኮምፒውተር እና ሶፍትዌር ጥገና", "Suphaa Kompiitaraa fi Sooftiweerii"],
    [
      "Office-to-office computer maintenance: hardware repair, Windows and software installs, virus removal and upgrades.",
      "ከቢሮ ቢሮ የኮምፒውተር ጥገና፦ የሃርድዌር ጥገና፣ የዊንዶውስ እና ሶፍትዌር ጭነት፣ ቫይረስ ማስወገድ እና ማሻሻያ።",
      "Suphaa kompiitaraa waajjira irraa waajjiratti: suphaa haardweerii, fe'iinsa Windows fi sooftiweerii, vaayirasii balleessuu fi fooyyessuu.",
    ],
  ),
  svc(
    "network",
    "NETWORK",
    6,
    ["Networking & Wi-Fi", "ኔትወርክ እና ዋይፋይ", "Neetworkii fi Wi-Fi"],
    [
      "Office LAN cabling, routers, switches and Wi-Fi that reaches every room — tidy, labelled and documented.",
      "የቢሮ LAN ኬብል ዝርጋታ፣ ራውተሮች፣ ስዊቾች እና ሁሉንም ክፍል የሚደርስ ዋይፋይ — ንጹሕ እና የተደራጀ።",
      "Kebila LAN waajjiraa, raawutara, swiichii fi Wi-Fi kutaa hunda ga'u — qulqulluu fi qindaa'aa.",
    ],
  ),
  svc(
    "brand",
    "BRAND / UI",
    7,
    ["Branding & UI/UX Design", "ብራንዲንግ እና UI/UX ዲዛይን", "Brandii fi Dizaayinii UI/UX"],
    [
      "Logos, visual identities, brochures and app interfaces people actually enjoy using.",
      "ሎጎዎች፣ የድርጅት መለያ ገጽታ፣ ብሮሸሮች እና ሰዎች መጠቀም የሚወዱት የመተግበሪያ በይነገጽ።",
      "Loogoo, eenyummaa mul'ataa, birooshara fi intarfeesii appii namoonni fayyadamuu jaallatan.",
    ],
  ),
];

/** Real projects only. Add the rest from the dashboard. */
export const DEFAULT_PROJECTS: Project[] = [
  {
    id: "jenan",
    slug: "jenan-surgical-speciality-center",
    service: "web",
    category: "Healthcare · Website",
    image_url: null,
    url: null,
    year: "2025",
    client: "Jenan Surgical Speciality Center",
    location: "Melka Nono, Ashewa Meda — Sheger City",
    services: "Web design, Development, Hosting, Content",
    tech: "Next.js, Responsive UI",
    video_url: null,
    gallery: [],
    sort: 1,
    published: true,
    title_en: "Jenan Surgical Speciality Center",
    title_am: "ጀናን የቀዶ ሕክምና ልዩ ማዕከል",
    title_om: "Giddugala Yaala Baqaqsanii Jenan",
    summary_en: "Official web platform for a surgical centre in Melka Nono, Ashewa Meda.",
    summary_am: "በመልካ ኖኖ፣ አሸዋ ሜዳ ለሚገኝ የቀዶ ሕክምና ማዕከል ይፋዊ ድረ-ገጽ።",
    summary_om: "Weebsaayitii seeraa giddugala yaala Malkaa Noonoo, Ashawaa Maddaa.",
    body_en:
      "Jenan needed an official home on the web: a place where patients can see the centre's specialities, find the location and reach the team quickly — on any phone, on any connection.\n\nWe designed and built a fast, responsive site that puts the essentials first: services, doctors, contact and directions.",
    body_am:
      "ጀናን ይፋዊ የድረ-ገጽ መኖሪያ ያስፈልገው ነበር፤ ታካሚዎች የማዕከሉን ልዩ ሕክምናዎች የሚያዩበት፣ አድራሻውን የሚያገኙበት እና ቡድኑን በፍጥነት የሚያገኙበት — በማንኛውም ስልክ፣ በማንኛውም ኔትወርክ።\n\nአስፈላጊውን ነገር የሚያስቀድም ፈጣን እና ለሁሉም ስክሪን የሚስማማ ድረ-ገጽ ነድፈን ገነባን።",
    body_om:
      "Jenan weebii irratti mana seeraa barbaada ture: bakka dhukkubsattoonni ogummaa giddugalichaa itti argan, teessoo itti argatan fi garee saffisaan itti quunnaman — bilbila kamiin iyyuu.\n\nWeebsaayitii saffisaa fi hunda irratti hojjetu kan wantoota barbaachisoo dursu dizaayinee ijaarre.",
  },
];

/** Placeholder roster: replace with real people from the dashboard. */
export const DEFAULT_TEAM: Member[] = (
  [
    ["leader", "Founder & Lead", "መሥራች እና መሪ", "Hundeessaa fi Hogganaa"],
    ["leader", "Head of Engineering", "የኢንጂነሪንግ ኃላፊ", "Itti Gaafatamaa Injinariingii"],
    ["developer", "Full-stack Developer", "ፉል-ስታክ ዴቨሎፐር", "Misoomsaa Full-stack"],
    ["developer", "Mobile Developer", "የሞባይል ዴቨሎፐር", "Misoomsaa Moobaayilaa"],
    ["designer", "UI/UX & Brand Designer", "UI/UX እና ብራንድ ዲዛይነር", "Dizaayinara UI/UX fi Brandii"],
    ["engineer", "Network & CCTV Engineer", "የኔትወርክ እና CCTV መሐንዲስ", "Injinara Neetworkii fi CCTV"],
  ] as const
).map(([group, en, am, om], i) => ({
  id: `member-${i}`,
  name: "AbroLabs",
  group,
  photo_url: null,
  github: null,
  linkedin: null,
  telegram: null,
  sort: i,
  published: true,
  role_en: en,
  role_am: am,
  role_om: om,
  bio_en: "",
  bio_am: "",
  bio_om: "",
}));
