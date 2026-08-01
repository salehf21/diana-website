/**
 * Controlled vocabulary, in both languages.
 *
 * Discipline labels, role lines and the site's own interface copy are a closed
 * set that repeats across 27 projects, so they live here once rather than as
 * an `ar` twin on every record. Diana's *prose* — taglines and case bodies —
 * is not vocabulary and stays with the project it belongs to.
 *
 * Arabic here is Modern Standard, matched to the register Diana uses in her
 * own portfolio deck: plain professional design language, no marketing verbs.
 * Anything unmapped falls back to the English, visibly rather than silently.
 *
 * ---------------------------------------------------------------- glossary --
 *
 * This file is the tie-breaker for terminology. When a data file needs one of
 * these words in Arabic prose, it uses the rendering below rather than a fresh
 * synonym — a portfolio that calls the same thing «هوية» on one page and
 * «علامة تجارية» on the next reads as three translators, not one voice.
 *
 *   identity ................ هوية        (brand identity → هوية بصرية)
 *   brand, the mark ......... علامة       (logo → شعار; wordmark → علامة نصّية)
 *   lockup .................. تركيبة      (primary lockup → التركيبة الأساسية)
 *   case study .............. دراسة حالة
 *   installation ............ عمل تركيبي  (not «تجهيز»)
 *   curation, curator ....... تنسيق، منسّقة
 *   curriculum .............. منهج / مناهج
 *   workshop ................ ورشة عمل    (pl. ورش عمل, never «ورشات»)
 *   programme ............... برنامج
 *   residency ............... إقامة فنية
 *   packaging ............... تغليف
 *   editorial ............... تحريري      (editorial design → تصميم تحريري)
 *   key visual .............. صورة مفتاحية
 *   stationery .............. مطبوعات
 *   maker ................... صانعة
 *
 * Numerals stay Latin everywhere, including inside Arabic strings. The site
 * transcribes counts and years from Diana's own material, which writes them
 * in Latin figures, and `.numeral` already bidi-isolates them.
 */

/** Discipline labels, exactly as they appear in `type` on a project. */
export const DISCIPLINE: Record<string, string> = {
  "Art Installation": "عمل تركيبي",
  "Interactive Installation": "عمل تركيبي تفاعلي",
  /* "Food design" is a design discipline, not nutrition. «تصميم غذائي» reads
     as food *engineering* in Arabic — the previous rendering here. «تصميم
     الطعام» is the term the field actually uses. */
  "Food Design · Exhibition": "تصميم الطعام · معرض",
  "Curation · Exhibiting Artist": "تنسيق · فنانة مشاركة",
  "Collective · Identity · Curation": "تجمّع · هوية · تنسيق",
  "Brand Identity": "هوية بصرية",
  "Brand & Company Profile": "هوية وملف تعريفي",
  "Personal Brand": "هوية شخصية",
  "Identity & Portfolio": "هوية وملف أعمال",
  "Company Profile": "ملف تعريفي",
  "Leasing Brochure": "كتيّب تأجير",
  /* Arabic «أغلفة» on its own covers packaging wrappers too, so the noun it
     belongs to has to stay in. */
  "Book Cover Series": "سلسلة أغلفة كتب",
  Packaging: "تغليف",
  "Packaging · Key Visuals": "تغليف · صور مفتاحية",
  "Product Launch": "إطلاق منتج",
  /* The settled Arabic is «واجهة المستخدم» — the interface belongs to the
     user. «واجهة استخدام» is a back-translation and no one says it. */
  "User Interface": "واجهة المستخدم",
  Infographic: "إنفوغرافيك",
  /* Not «سوشال ميديا»: a transliteration of an English phrase inside an
     otherwise Modern Standard dictionary. */
  Social: "تواصل اجتماعي",
  "Event Poster": "ملصق فعالية",
  "Cultural Poster": "ملصق ثقافي",
  /* Latin numeral, per the rule at the top of this file. This label used to
     read «٢٢ علامة», which is the one place on the site where an Arabic-Indic
     figure had slipped in. */
  "22 Marks": "22 علامة",
};

/** Role lines from the case headers. */
export const ROLE: Record<string, string> = {
  "Artist — mixed media and electronics": "فنانة — وسائط متعددة وإلكترونيات",
  "Brochure design": "تصميم الكتيّب",
  "Co-founder — identity, curation, programme management":
    "شريكة مؤسِّسة — الهوية والتنسيق وإدارة البرنامج",
  "Cover series design": "تصميم سلسلة الأغلفة",
  /* «ورشات» is a colloquial plural; the glossary above fixes «ورش عمل». */
  "Curator, artist connector, workshop mentor & exhibiting artist":
    "منسّقة، وحلقة وصل بين الفنانين، ومُرشِدة في ورش العمل، وفنانة مشاركة",
  /* «حِرَفية» is pointed for the same reason as `studied` below: unpointed it
     is also «حَرْفية» — "literalness" — which is the opposite of a credit. */
  "Design collaborator & technical artisan": "شريكة في التصميم وحِرَفية تقنية",
  "Identity & event graphics": "الهوية وغرافيك الفعالية",
  "Identity & portfolio design": "تصميم الهوية وملف الأعمال",
  "Identity & stationery": "الهوية والمطبوعات",
  /* «عمل تركيبي جداري», not «تركيب جداري»: the glossary at the top of this
     file settles *installation* on «عمل تركيبي», and this line was the one
     place a second rendering of the same word had survived. */
  "Interactive game, wall installation & material exhibition":
    "لعبة تفاعلية، وعمل تركيبي جداري، ومعرض مواد",
  "Key visual design": "تصميم الصور المفتاحية",
  "Logo design": "تصميم الشعار",
  "Packaging design": "تصميم التغليف",
  "Profile design": "تصميم الملف التعريفي",
};

/** Everything the site says in its own voice. */
export const UI = {
  // chrome
  home: { en: "home", ar: "الرئيسية" },
  skipToContent: { en: "Skip to content", ar: "تخطَّ إلى المحتوى" },
  scroll: { en: "scroll", ar: "مرِّر" },
  scrollDown: { en: "scroll ↓", ar: "مرِّر ↓" },
  enter: { en: "enter", ar: "ادخل" },
  view: { en: "view", ar: "شاهد" },
  /* The rail's cards carry a picture, a name and a plus. This is the sentence
     a screen reader gets in place of the plus, which means nothing spoken. */
  viewCase: { en: "View the case study.", ar: "اطّلع على دراسة الحالة." },
  backTo: { en: "back to", ar: "العودة إلى" },
  /* The collaboration rows on /about link through to the case that stands
     behind them. It was a bare English literal, which meant two links on the
     Arabic page rendered as right-aligned Latin. */
  seeTheCase: { en: "see the case", ar: "شاهد دراسة الحالة" },
  nextProject: { en: "Next project", ar: "المشروع التالي" },

  // roles / descriptors
  artistDesignerMaker: { en: "Artist · Designer · Maker", ar: "فنانة · مصمِّمة · صانعة" },
  artDesign: { en: "Art · Design", ar: "فن · تصميم" },
  basedIn: { en: "Amman, Jordan", ar: "عمّان، الأردن" },

  // counts
  cases: { en: "cases", ar: "دراسات حالة" },
  pieces: { en: "pieces", ar: "أعمال مفردة" },
  programmes: { en: "programmes", ar: "برامج" },
  singlePieces: { en: "Single pieces", ar: "أعمال مفردة" },

  // home
  clientsPartners: { en: "Clients, partners & institutions", ar: "عملاء وشركاء ومؤسسات" },
  clientsPartnersLong: {
    en: "Clients, partners and institutions",
    ar: "عملاء وشركاء ومؤسسات",
  },
  selectedWork: { en: "selected work", ar: "أعمال مختارة" },
  designAndArt: { en: "Design and Art", ar: "التصميم والفن" },
  introduction: { en: "Introduction", ar: "مقدمة" },
  /* An artist's statement, not a communiqué. Bare «بيان» is what a ministry
     issues; the qualifier is what makes it the art-world sense. */
  statement: { en: "Statement", ar: "بيان فني" },
  knowledgeSharing: { en: "Knowledge sharing", ar: "مشاركة المعرفة" },
  mentorshipTraining: { en: "Mentorship & training", ar: "إرشاد وتدريب" },
  theTeachingPractice: { en: "the teaching practice", ar: "ممارسة التدريس" },

  // about
  downloadCv: { en: "download cv", ar: "تحميل السيرة الذاتية" },
  /* Addressed to the visitor, whose gender the site does not know, so the
     masculine default — the same person the site already tells «شاهد»,
     «مرِّر» and «تخطَّ». It read «تواصلي معي», which addresses a woman. */
  getInTouch: { en: "get in touch", ar: "تواصل معي" },
  aboutDiana: { en: "about diana", ar: "عن ديانا" },
  leadInstructor: {
    en: "Lead Instructor & Curriculum Developer",
    ar: "مدرِّبة رئيسية ومطوِّرة مناهج",
  },
  /* Heading over the experience track, which is ordered newest-first. Read as
     travelling back through the years, which «إلى الوراء» carries and the
     previous «بالمقلوب» — closer to "upside down" — did not. */
  fifteenYears: { en: "Fifteen years, backwards", ar: "خمسة عشر عامًا، إلى الوراء" },
  convened: { en: "Convened", ar: "نظّمت" },
  written: { en: "Written", ar: "كتبت" },
  /* Vowelled because unpointed «درست» is equally "she studied" and "she
     taught", and this heading sits above her degrees. */
  studied: { en: "Studied", ar: "دَرَست" },
  /* Heading over the list of fields she works in. English can leave a
     preposition hanging; Arabic cannot leave the letter «بـ» orphaned at the
     end of a line with its noun on the row below. */
  worksIn: { en: "Works in", ar: "تعمل في" },

  // case chrome
  discipline: { en: "Discipline", ar: "التخصص" },
  year: { en: "Year", ar: "السنة" },
  role: { en: "Role", ar: "الدور" },
  client: { en: "Client", ar: "العميل" },
  context: { en: "Context", ar: "السياق" },

  // contact
  contact: { en: "Contact", ar: "تواصل" },
  /* Deliberately spoken, not written: the English is "Let's talk", not "We
     invite you to make contact". Please do not raise this to «لنتحدّث» — the
     informality is the point, and it is the one place the site uses the
     Jordanian register Diana speaks in. */
  letsTalk: { en: "Let’s talk", ar: "تعال نحكي" },
  /* Beside «الهاتف», bare «البريد» reads as post. */
  email: { en: "Email", ar: "البريد الإلكتروني" },
  phone: { en: "Phone", ar: "الهاتف" },
  /* A product name, so it stays in Latin in both languages, like MetaFour and
     every client wordmark. «لينكدإن» is a transliteration of a trademark that
     has no Arabic form. */
  linkedin: { en: "LinkedIn", ar: "LinkedIn" },
  basedInLabel: { en: "Based in", ar: "المقر" },
  languages: { en: "Languages", ar: "اللغات" },
  languagesValue: {
    en: "Arabic (native) · English (fluent)",
    ar: "العربية (لغة أم) · الإنجليزية (بطلاقة)",
  },
  herOwnMark: { en: "her own mark", ar: "علامتها الخاصة" },
  /* Label standing opposite the teaching streams. Same orphaned-prefix problem
     as `worksIn`: «لـ» cannot end the label on its own. */
  alsoAvailableFor: { en: "Also available for", ar: "متاحة أيضًا في" },
  amman: { en: "Amman, Jordan", ar: "عمّان، الأردن" },

  // errors
  /* `notFoundTitle` is the 404 page's accessible name (src/app/not-found.tsx
     renders it screen-reader-only, because the visible heading is the numeral
     "404" and a numeral names nothing). `notFoundBody` is the plain twin of
     the visible line, which is written in the site's stitch metaphor. */
  /* Feminine, agreeing with the subject it stands in for — «الصفحة». The
     masculine «غير موجود» read as an impersonal "does not exist" and clashed
     with `notFoundPageTitle` two blocks down, which already says «صفحة غير
     موجودة». Kept a fragment, because the English is one too. */
  notFoundTitle: { en: "Not here.", ar: "غير موجودة." },
  notFoundBody: {
    en: "That page has moved or never existed.",
    ar: "هذه الصفحة انتقلت أو لم تكن موجودة أصلًا.",
  },
  /* «العودة إلى الرئيسية», not «العودة للرئيسية»: `backTo` above is the site's
     other return label and reads «العودة إلى», so the two said the same thing
     with different prepositions on adjacent screens. */
  backHome: { en: "back home", ar: "العودة إلى الرئيسية" },

  /* ------------------------------------------------ document metadata ---- *
   * <title> and meta description cannot go through <T> — they are strings in
   * a Next `Metadata` object, not rendered nodes. The vocabulary is kept here
   * so that when the metadata pass lands, both languages come from the same
   * dictionary as the rest of the interface. Page *descriptions* are not
   * here: they are prose, and their Arabic already exists beside the English
   * in the data files (`CATEGORIES.*.noteAr`, the CV headline, and each
   * project's `taglineAr`).
   */
  /* Her name in Arabic is «ديانا حباشنة» — the spelling used in her own CV
     file name and already rendered in the header, the about page and the
     contact imprint. Do not "correct" it to حبشنة. */
  siteName: { en: "Diana Habashneh", ar: "ديانا حباشنة" },
  siteTitle: {
    en: "Diana Habashneh — Artist, Designer, Maker",
    ar: "ديانا حباشنة — فنانة ومصمِّمة وصانعة",
  },
  /* Three of the four page names; `contact` is already in the contact block
     above and is not duplicated here. The Arabic is word-for-word the header's
     nav labels, so the tab and the link a visitor clicked say the same thing;
     only the English is title-cased, because a <title> is not a nav item. */
  design: { en: "Design", ar: "تصميم" },
  art: { en: "Art", ar: "فن" },
  about: { en: "About", ar: "عن ديانا" },
  notFoundPageTitle: { en: "Not found", ar: "صفحة غير موجودة" },

  /* ------------------------------------ inside frozen components -------- *
   * The last visible English string on the Arabic build that this pass could
   * not reach. `play full film` is the button over the Zad exhibition film,
   * and it lives in CaseVideo.tsx — a client component under the animation
   * freeze, which cannot be edited to route the label through <T>. It is
   * written here rather than left only in the JSX so that whoever lifts the
   * freeze changes one literal into `<U k="playFullFilm" />` and is done.
   *
   * «شغّل», not «العب»: Arabic distinguishes playing a recording from playing
   * a game, and this button starts a film. «الفيلم كاملًا» keeps the English's
   * point — the loop is already running, this is the whole thing. */
  playFullFilm: { en: "play full film", ar: "شغّل الفيلم كاملًا" },

  /* -------------------------------------------- accessible names -------- *
   * Landmark and section labels that are read aloud but never seen. They are
   * `aria-label` attributes today, which means they are hardcoded English in
   * components; the strings live here so the fix is a lookup, not a rewrite.
   */
  mainNav: { en: "Main", ar: "التنقّل الرئيسي" },
  languageControl: { en: "Language", ar: "اللغة" },
  footerLandmark: { en: "Footer", ar: "تذييل الصفحة" },
  /* English composes these two from the category name — `All ${title}` and
     `${title} — selected work`. Arabic cannot: «كل» + «تصميم» is "every
     design", and the category has to become a genitive («أعمال التصميم»).
     So each combination is written out rather than assembled at runtime. */
  allDesignWork: { en: "All design", ar: "كل أعمال التصميم" },
  allArtWork: { en: "All art", ar: "كل الأعمال الفنية" },
  designSelectedWork: { en: "Design — selected work", ar: "التصميم — أعمال مختارة" },
  artSelectedWork: { en: "Art — selected work", ar: "الفن — أعمال مختارة" },
  clientsRowFirst: {
    en: "Clients and partners, first row",
    ar: "عملاء وشركاء، الصف الأول",
  },
  clientsRowSecond: {
    en: "Clients and partners, second row",
    ar: "عملاء وشركاء، الصف الثاني",
  },
  /* MetaFour keeps its Latin wordmark inside the Arabic string: it is a brand
     name, and the site renders «ميتافور» only where the design being shown is
     the Arabic lockup itself. */
  metafourSection: {
    en: "MetaFour, collaborations, writing and education",
    ar: "MetaFour والتعاونات والكتابة والتعليم",
  },
} as const;

export type UIKey = keyof typeof UI;

/** Arabic for a discipline label, or the English back if it is not mapped. */
export const disciplineAr = (en: string): string => DISCIPLINE[en] ?? en;
export const roleAr = (en: string): string => ROLE[en] ?? en;
