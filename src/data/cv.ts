/**
 * Diana's CV, transcribed (docs/ABOUT_CV_STORY.md).
 *
 * Source: `السيرة الذاتية_ديانا حباشنة.pdf`, shipped verbatim at
 * /docs/diana-habashneh-cv.pdf, plus the hero/about copy she wrote herself in
 * `Final structure.docx`. Nothing here is paraphrased into marketing language
 * and nothing is added — where the CV is silent, the site is silent.
 *
 * ── On the Arabic ──────────────────────────────────────────────────────────
 * Every English string here has an Arabic twin (`…Ar` on a record, `…_AR` on a
 * module-level constant) except the proper nouns that stay Latin in both
 * languages: employer names (`Post.org`) and the client marks at the bottom of
 * the file. Both are rendered and CSS shows one, so the two must
 * carry the *same* claims: the Arabic is a translation, never a second draft.
 * If the English hedges ("over 15 years"), the Arabic hedges with it, and no
 * date, count or client changes across the pair.
 *
 * Terminology is pinned to src/i18n/terms.ts so the About page does not
 * disagree with the case chrome. The decisions that repeat:
 *   brand identity   → هوية بصرية        (terms.ts DISCIPLINE)
 *   UI / interface   → واجهات الاستخدام   (terms.ts DISCIPLINE)
 *   illustration     → الرسم التوضيحي
 *   design research  → البحث التصميمي
 *   design thinking  → التفكير التصميمي
 *   curriculum       → مناهج             (terms.ts UI.leadInstructor)
 *   mentorship       → إرشاد              (terms.ts UI.mentorshipTraining)
 *   collective       → تجمّع               (projects.ts)
 *   residency        → إقامة فنية
 *   workshop         → ورشة
 *   animation        → التحريك
 *   maker space      → مساحة الصُّنّاع
 *   creative lifecycle → دورة العمل الإبداعي
 *
 * Proper nouns stay in Latin script unless an official Arabic name exists —
 * see the comments at each site where that call was made. Numerals stay Latin
 * (the `.numeral` class isolates them for bidi); they are never converted to
 * Arabic-Indic digits.
 */

/** Diana's own words for the top of the About page (Final structure.docx). */
export const HEADLINE = "Bridging the digital, the tangible, and the educational.";
/* Nominal, not first person: the English headline is a gerund with no "I" in
   it, and an Arabic verb here ("أمدُّ الجسور…") would put her in the sentence
   where the English keeps her out of it. */
export const HEADLINE_AR = "جسرٌ بين الرقمي والملموس والتعليمي.";

export const INTRO =
  "As an artist, designer, maker, and former Art Director & Communication Specialist, my work lives at the intersection of technical strategy and hands-on creation. With an MFA and over 15 years of experience across design, creative production, and training, I design comprehensive visual systems, shape physical products, and empower others through mentorship.";

/* First person throughout, as the English is. The long English appositive
   ("As an artist, designer, maker, and former…") is broken into a nominal
   opening clause and then a verb, because Arabic will not carry that much
   apposition in front of its subject without going slack. */
export const INTRO_AR =
  "فنانةٌ ومصمِّمةٌ وصانعة، عملتُ سابقًا مديرةً فنية وأخصائيةَ اتصال؛ ويقع عملي عند تقاطع الاستراتيجية التقنية والصُّنع اليدوي المباشر. أحملُ ماجستير الفنون الجميلة، ولي خبرةٌ تتجاوز 15 عامًا في التصميم والإنتاج الإبداعي والتدريب، أُصمِّم بها أنظمةً بصرية شاملة، وأصوغ منتجاتٍ مادية، وأُمكِّن غيري عبر الإرشاد.";

/** CV summary paragraph, verbatim. */
export const SUMMARY =
  "Experienced Graphic Designer and Design Educator specializing in visual storytelling, UI design, and brand identity. Proven expertise in managing the full creative lifecycle and conducting in-depth design research. Highly skilled in facilitating comprehensive training programs that empower creatives through hands-on instruction in design thinking, illustration, and multimedia creation.";

/* Third person feminine, matching the subjectless CV register of the English.
   The English runs three sentences; the Arabic runs two, because "Proven
   expertise in…" and "Highly skilled in…" are the same grammatical move and
   Arabic reads them better joined than repeated. */
export const SUMMARY_AR =
  "مصمِّمة غرافيك ومدرِّسة تصميم ذات خبرة، متخصِّصة في السرد البصري وتصميم واجهات الاستخدام والهوية البصرية. لها خبرة مُثبَتة في إدارة دورة العمل الإبداعي كاملةً وفي إجراء بحث تصميمي معمَّق، ومهارة عالية في تيسير برامج تدريبية شاملة تُمكِّن المبدعين عبر تدريب عملي على التفكير التصميمي والرسم التوضيحي وإنتاج الوسائط المتعددة.";

export interface Post {
  org: string;
  role: string;
  /**
   * The Arabic role line. Required, not optional: a post without it would
   * render its title in Latin on an otherwise Arabic page, which is the exact
   * failure this pass exists to remove.
   *
   * `org` stays single-language on purpose — the employer names are Latin
   * wordmarks and no official Arabic form for them appears in the CV.
   */
  roleAr: string;
  from: string;
  to: string;
  /**
   * The Arabic date pair. Three of these five posts carry a Latin month
   * abbreviation ("Jan 2025", "Aug 2022", "Dec 2007"), which would sit as a
   * Latin island on an otherwise Arabic line — and RESEARCH_AR already spells
   * its month out in Arabic («حزيران 2023»), so leaving these in English made
   * the page disagree with itself. Month names are the Levantine set the rest
   * of the file uses; the numerals stay Latin, as everywhere on the site.
   * Where the CV gives a bare year the Arabic string is the same digits.
   *
   * Both are required so the pair can never be half-populated. `/about`
   * renders `${from} — ${to}` per post and once more in the section header
   * (first post's `from`, last post's `to`); the Arabic branch must read
   * `fromAr`/`toAr` in all three places.
   */
  fromAr: string;
  toAr: string;
  /** Sort key: start year. */
  year: number;
  notes: string[];
  /** One Arabic line per English note, in the same order and count. */
  notesAr: string[];
}

export const EXPERIENCE: Post[] = [
  {
    org: "I-dare for Sustainable Development",
    role: "Communication and Media Specialist",
    roleAr: "أخصائية اتصال وإعلام",
    from: "2022",
    to: "Jan 2025",
    fromAr: "2022",
    toAr: "كانون الثاني 2025",
    year: 2022,
    notes: [
      "Spearheaded funded initiatives including the Google SheRises programme inside the maker space (2022–2024), managing project logistics, compliance paperwork and timeline coordination.",
      "Project Coordinator for the Cultural and Creative Industries project — leading community activities, facilitating design research, and fostering creative growth.",
      "Moved into the Communication and Media role, using that knowledge of maker spaces to drive outreach, stakeholder engagement and storytelling.",
    ],
    /* "Google SheRises" is a programme name and stays Latin. "maker space" is
       rendered «مساحة الصُّنّاع» rather than left in English: the phrase recurs
       across the CV and the training streams, and a Latin island inside an
       Arabic sentence would break the line three times over. */
    notesAr: [
      "قادت مبادرات مموَّلة، منها برنامج Google SheRises داخل مساحة الصُّنّاع (2022–2024)، وتولّت لوجستيات المشاريع وأوراق الامتثال وتنسيق الجداول الزمنية.",
      "منسِّقة مشروع الصناعات الثقافية والإبداعية: قادت الأنشطة المجتمعية، ويسّرت البحث التصميمي، ورعت النمو الإبداعي.",
      "انتقلت إلى دور الاتصال والإعلام، ووظّفت معرفتها بمساحات الصُّنّاع في التواصل الخارجي وإشراك أصحاب المصلحة ورواية القصص.",
    ],
  },
  {
    org: "Pencilz Art Studios",
    role: "Creative Director",
    roleAr: "مديرة إبداعية",
    from: "2018",
    to: "Aug 2022",
    fromAr: "2018",
    toAr: "آب 2022",
    year: 2018,
    notes: [
      "Directed the creative vision and design strategy across projects.",
      "Managed the complete creative lifecycle from ideation and research to final presentation, holding brand integrity and client objectives throughout.",
    ],
    notesAr: [
      "قادت الرؤية الإبداعية واستراتيجية التصميم في مختلف المشاريع.",
      "أدارت دورة العمل الإبداعي كاملةً، من توليد الأفكار والبحث إلى العرض النهائي، محافِظةً في كل مرحلة على تماسك العلامة وعلى أهداف العميل.",
    ],
  },
  {
    org: "Authorides",
    role: "User Interface Designer",
    roleAr: "مصمِّمة واجهات استخدام",
    from: "2016",
    to: "2018",
    fromAr: "2016",
    toAr: "2018",
    year: 2016,
    notes: [
      "Executed end-to-end visual design, translating concepts into finalised assets for engineering hand-off.",
      "Developed wireframes, storyboards, user flows, process flows and site maps to communicate interaction models.",
    ],
    /* «المخططات الهيكلية» for wireframes is the term already used in the UI
       case bodies in projects.ts; do not swap it for «الإطارات السلكية». */
    notesAr: [
      "نفّذت التصميم البصري من أوله إلى آخره، وحوّلت المفاهيم إلى مخرجات بصرية نهائية جاهزة للتسليم إلى فريق الهندسة.",
      "طوّرت المخططات الهيكلية، ولوحات القصة المصوّرة، ومسارات المستخدم، ومسارات العمليات، وخرائط المواقع، لتوضيح نماذج التفاعل.",
    ],
  },
  {
    org: "MIT Group, Inc.",
    role: "Senior Graphic Designer",
    roleAr: "مصمِّمة غرافيك أولى",
    from: "2012",
    to: "2015",
    fromAr: "2012",
    toAr: "2015",
    year: 2012,
    notes: [
      "Ran multiple concurrent projects from research and conception through to delivery.",
      "Designed original digital and print assets — illustrations, infographics, websites and mobile applications.",
    ],
    notesAr: [
      "أدارت مشاريع متزامنة عدّة، من البحث والتصوّر الأوّلي حتى التسليم.",
      "صمّمت أعمالًا أصلية رقمية ومطبوعة: رسومًا توضيحية، وإنفوغرافات، ومواقع إلكترونية، وتطبيقات هواتف.",
    ],
  },
  {
    org: "dot.SYS | PATTERNS Design",
    role: "Graphic Designer",
    roleAr: "مصمِّمة غرافيك",
    from: "Dec 2007",
    to: "2012",
    fromAr: "كانون الأول 2007",
    toAr: "2012",
    year: 2007,
    notes: [
      "Built visual solutions from briefs, client meetings and market research.",
      "Developed layout and production design for advertisements, corporate reports and publications.",
    ],
    notesAr: [
      "بنت حلولًا بصرية انطلاقًا من الموجزات التصميمية ولقاءات العملاء وأبحاث السوق.",
      "أعدّت الإخراج الفني والتصميم التنفيذي للإعلانات والتقارير المؤسسية والمطبوعات.",
    ],
  },
];

export interface Programme {
  title: string;
  titleAr: string;
  years: string;
  detail?: string;
  /**
   * Present exactly where `detail` is, and absent exactly where it is not —
   * the pair is optional as a pair. A programme with `detailAr` but no
   * `detail` would print an Arabic caption that has no English twin to hide
   * behind on the English page.
   */
  detailAr?: string;
}

/**
 * Teaching, from the CV's own "Training & Facilitation Experience" section
 * under the heading Lead Instructor & Curriculum Developer.
 */
export const TEACHING: Programme[] = [
  { title: "Branding and Product Development", titleAr: "بناء العلامة وتطوير المنتج", years: "2026" },
  {
    title: "Social Media for Creative Club Karak · Social Media for Advocacy",
    /* "Creative Club Karak" is an organisation's own name and the CV gives no
       Arabic form for it, so it stays Latin rather than being invented as
       «نادي الكرك الإبداعي». */
    titleAr: "السوشال ميديا لـ Creative Club Karak · السوشال ميديا للمناصرة",
    years: "2025",
  },
  {
    title: "Game Development",
    titleAr: "تطوير الألعاب",
    years: "2025",
    detail: "Comprehensive training in both board-game and digital-game design principles.",
    detailAr: "تدريب شامل على مبادئ تصميم ألعاب الطاولة والألعاب الرقمية معًا.",
  },
  {
    title: "Resin & Jewelry Making",
    /* resin → «الراتنج» everywhere on the site, including the skills list; the
       colloquial «الريزن» is what the workshops are advertised as but it does
       not belong in the CV register. */
    titleAr: "أعمال الراتنج وصناعة المجوهرات",
    years: "2024",
    detail: "Advanced mould-making and crafting techniques.",
    detailAr: "تقنيات متقدمة في صناعة القوالب والتشكيل.",
  },
  {
    title: "Comic Creation",
    titleAr: "صناعة القصص المصوّرة",
    years: "2024",
    detail: "Storytelling and illustration workshops working in retro comic-book art styles.",
    detailAr: "ورش عمل في السرد والرسم التوضيحي بأساليب فن القصص المصوّرة القديمة.",
  },
  {
    title: "Woodworking and Product Design",
    titleAr: "النجارة وتصميم المنتجات",
    years: "2022–2024",
    detail: "Hands-on fabrication, including the design and making of wooden toys.",
    detailAr: "تصنيع عملي يشمل تصميم الألعاب الخشبية وصناعتها.",
  },
  {
    title: "Design Thinking for New Businesses",
    titleAr: "التفكير التصميمي للأعمال الناشئة",
    years: "2023",
    detail: "Guiding entrepreneurs through research, ideation and prototyping.",
    detailAr: "توجيه روّاد الأعمال في البحث وتوليد الأفكار وبناء النماذج الأولية.",
  },
  {
    title: "Drawing and Illustration for Animation",
    titleAr: "الرسم والرسم التوضيحي لأعمال التحريك",
    years: "2019–2020",
  },
];

/**
 * The three streams Diana groups her training under, in her own words
 * (Final structure.docx).
 */
export const TEACHING_STREAMS = [
  {
    title: "Design & Strategy",
    titleAr: "التصميم والاستراتيجية",
    body: "Design Thinking, Branding & Visual Identity, Social Media Design, and Professional Software Training.",
    bodyAr:
      "التفكير التصميمي، وبناء العلامة والهوية البصرية، وتصميم السوشال ميديا، والتدريب على البرمجيات الاحترافية.",
  },
  {
    title: "Animation & Sequential Art",
    titleAr: "التحريك والفن التسلسلي",
    body: "Illustration for Animation, Comic Creation, Zine Making, Stop-Motion, and Flipbook Animation.",
    /* "Zine" has no settled Arabic word; «المطبوعات الذاتية» describes it and
       the Latin term is kept in brackets so a designer reading the page still
       recognises the format. */
    bodyAr:
      "الرسم التوضيحي للتحريك، وصناعة القصص المصوّرة، وصناعة المطبوعات الذاتية (zine)، والتحريك بالإيقاف، والتحريك بالتقليب.",
  },
  {
    title: "Tactile Craft & Technology",
    titleAr: "الحرفة الملموسة والتكنولوجيا",
    body: "Resin Accessories & Jewelry Making, Game Development, and multidisciplinary STEAM activities.",
    /* STEAM stays Latin: it is an acronym, and the Arabic expansions in
       circulation disagree with one another. */
    bodyAr: "إكسسوارات الراتنج وصناعة المجوهرات، وتطوير الألعاب، وأنشطة STEAM متعدِّدة التخصصات.",
  },
];

export const TEACHING_STATEMENT =
  "Grounded in my studio practice and over 15 years of industry experience, I design and lead dynamic creative training across a wide range of disciplines. My programs bridge technical strategy with hands-on, tactile making, empowering learners to explore the intersection of art and technology.";

/* "studio practice" is «ممارستي في المرسم» — the studio here is an artist's
   studio, not a design agency, and «الاستوديو» would read as the latter. */
export const TEACHING_STATEMENT_AR =
  "انطلاقًا من ممارستي في المرسم ومن خبرة تتجاوز 15 عامًا في هذا القطاع، أُصمِّم تدريبات إبداعية حيّة وأقودها في مجالات واسعة. تصل برامجي بين الاستراتيجية التقنية والصُّنع اليدوي الملموس، وتُمكِّن المتدرِّبين من استكشاف التقاطع بين الفن والتكنولوجيا.";

export const RESEARCH = [
  "Two published articles on the creative industries and cultural management, in Etar Fanni.",
  "«Redefining the Public Space: Street Art and Graffiti in Amman» — Art and the City: Urban Space, Art and Social Change, Columbia University Global Centers, Amman, June 2023.",
];

/**
 * The Arabic of RESEARCH, entry for entry and in the same order.
 *
 * Kept as a parallel array rather than folded into objects because the English
 * export is a plain `string[]` that the About page already reads; changing its
 * shape would be a component change, and this pass touches data only.
 *
 * The paper's title is translated (a talk title is prose, and an Arabic reader
 * should be able to tell what the paper was about) while the conference and
 * the host institution keep their registered English names. "Etar Fanni" is
 * left as the CV transliterates it — the publication's own Arabic spelling
 * does not appear anywhere in this repo and is not ours to guess.
 */
export const RESEARCH_AR = [
  "مقالتان منشورتان عن الصناعات الإبداعية والإدارة الثقافية، في Etar Fanni.",
  "«إعادة تعريف الفضاء العام: فن الشارع والغرافيتي في عمّان» — ضمن Art and the City: Urban Space, Art and Social Change، Columbia University Global Centers، عمّان، حزيران 2023.",
];

export interface Collaboration {
  title: string;
  /**
   * The Arabic title. For a programme whose name is a Latin wordmark this is
   * the same string as `title` — the field is still filled so that no record
   * silently falls back and so the wiring can read one field for both.
   */
  titleAr: string;
  years: string;
  body: string;
  bodyAr: string;
  /** Slug of the related case study, when one exists. */
  project?: string;
  category?: "art" | "design";
}

export const COLLABORATIONS: Collaboration[] = [
  {
    title: "Digital Transmissions II",
    titleAr: "Digital Transmissions II",
    years: "2023–2024",
    body: "Co-managed an international artist residency programme on digital culture and art, with the MetaFour collective, the Jordan National Gallery of Fine Arts, the British Council in Jordan and FutureEverything (UK).",
    /* Institutions that have an official Arabic name use it: the gallery is
       «المتحف الوطني الأردني للفنون الجميلة» and the council is «المجلس الثقافي
       البريطاني». MetaFour is «ميتافور», the spelling the collective uses in
       its own bilingual mark (projects.ts). FutureEverything has no Arabic
       name and keeps its wordmark. */
    bodyAr:
      "شاركت في إدارة برنامج إقامة فنية دولي حول الثقافة الرقمية والفن، مع تجمّع ميتافور، والمتحف الوطني الأردني للفنون الجميلة، والمجلس الثقافي البريطاني في الأردن، وFutureEverything (المملكة المتحدة).",
    project: "metafour",
    category: "art",
  },
  {
    title: "Hikayat Theatre Project — “Zareef Altoul”",
    /* Both names are Arabic originals that the CV carries in transliteration,
       so the Arabic page gives them back their own script rather than leaving
       a romanisation of Arabic sitting inside an Arabic sentence. */
    titleAr: "مشروع حكايات المسرحي — «ظريف الطول»",
    years: "2026",
    body: "Managed overall project logistics and worked with the team on creative development and execution for the theatrical play.",
    bodyAr:
      "أدارت لوجستيات المشروع عمومًا، وعملت مع الفريق على التطوير الإبداعي للعمل المسرحي وتنفيذه.",
  },
  {
    title: "TechnoSketch — “A Tale From The Future”",
    /* The exhibition was titled in English and the poster carries that title;
       only the quotation marks change to the guillemets the Arabic page uses
       everywhere else. */
    titleAr: "TechnoSketch — «A Tale From The Future»",
    years: "2024",
    body: "Facilitated a collaborative exhibition connecting artists and cultural organisations from Jordan, Yemen and the UK.",
    bodyAr: "يسّرت معرضًا تعاونيًا جمع فنانين ومؤسسات ثقافية من الأردن واليمن والمملكة المتحدة.",
    project: "metafour",
    category: "art",
  },
  {
    title: "Cultural Games Lab, Yemen",
    titleAr: "مختبر الألعاب الثقافية، اليمن",
    years: "2026",
    body: "Contributed to the Cultural Advocacy Project implemented by the Hadhramout Culture Foundation with UNESCO and the European Union.",
    /* UNESCO and the European Union have official Arabic names and take them.
       The Hadhramout Culture Foundation keeps its English name: the CV gives
       no Arabic form, and the foundation's registered Arabic title is not
       something to reconstruct from a translation. */
    bodyAr:
      "ساهمت في مشروع المناصرة الثقافية الذي نفّذته Hadhramout Culture Foundation بالتعاون مع اليونسكو والاتحاد الأوروبي.",
  },
];

/* «الجامعة الأردنية» is the university's own name, not a translation of
   "Jordan University". The degree names keep their English acronyms because
   that is how they are written on the certificates. */
export const EDUCATION = [
  {
    degree: "Master of Fine Arts (MFA)",
    degreeAr: "ماجستير في الفنون الجميلة (MFA)",
    place: "Jordan University",
    placeAr: "الجامعة الأردنية",
    year: "2023",
  },
  {
    degree: "Bachelor of Visual Arts (BVA)",
    degreeAr: "بكالوريوس في الفنون البصرية (BVA)",
    place: "Jordan University",
    placeAr: "الجامعة الأردنية",
    year: "2007",
  },
];

export const SKILLS = [
  {
    title: "Manual & Digital Fabrication",
    titleAr: "التصنيع اليدوي والرقمي",
    body: "Woodworking (manual, machine, laser CNC, router), 3D printing (design and operation), resin and silicone mould making, jewellery making, metal art work in copper and silver.",
    /* Machine names stay Latin (CNC, router) — they are what the machines are
       called in every Jordanian workshop. */
    bodyAr:
      "النجارة (اليدوية والآلية والليزر CNC والراوتر)، والطباعة ثلاثية الأبعاد (تصميمًا وتشغيلًا)، وصناعة قوالب الراتنج والسيليكون، وصناعة المجوهرات، والأعمال الفنية المعدنية بالنحاس والفضة.",
  },
  {
    title: "Design & Multimedia",
    titleAr: "التصميم والوسائط المتعددة",
    body: "Visual design, UI design, brand identity, illustration, photography, game design principles.",
    bodyAr:
      "التصميم البصري، وتصميم واجهات الاستخدام، والهوية البصرية، والرسم التوضيحي، والتصوير الفوتوغرافي، ومبادئ تصميم الألعاب.",
  },
  {
    title: "Research & Management",
    titleAr: "البحث والإدارة",
    body: "Design research, creative project management, timeline coordination, strategic outreach.",
    bodyAr:
      "البحث التصميمي، وإدارة المشاريع الإبداعية، وتنسيق الجداول الزمنية، والتواصل الاستراتيجي.",
  },
  {
    title: "Training & Leadership",
    titleAr: "التدريب والقيادة",
    body: "Curriculum development, mentoring (kids, teens, adults), cross-functional leadership, stakeholder management.",
    bodyAr:
      "تطوير المناهج، والإرشاد (للأطفال واليافعين والبالغين)، وقيادة الفرق المتعددة الاختصاصات، وإدارة أصحاب المصلحة.",
  },
];

export const CONTACT = {
  email: "diana.habashneh@gmail.com",
  phone: "+962 79 599 5711",
  phoneHref: "+962795995711",
  city: "Amman, Jordan",
  cityAr: "عمّان، الأردن",
  linkedin: "linkedin.com/in/diana-habashneh",
  linkedinHref: "https://linkedin.com/in/diana-habashneh",
  languages: "Arabic (native) · English (fluent)",
  /* Character for character the same string as UI.languagesValue.ar in
     src/i18n/terms.ts. The contact block and the footer print this line from
     two different sources; they must not drift apart. */
  languagesAr: "العربية (لغة أم) · الإنجليزية (بطلاقة)",
  cv: "/docs/diana-habashneh-cv.pdf",
};

/**
 * Clients, partners and institutions — every entry is a logo Diana supplied in
 * `4/Clients`. Nothing is added from memory; the names are read off the marks.
 */
export interface ClientMark {
  key: string;
  name: string;
  /** Width in the loop is normalised optically, not by pixel width. */
  optical?: number;
}

export const CLIENTS: ClientMark[] = [
  { key: "4-clients/asset-1", name: "Watar Al Sharq" },
  { key: "4-clients/asset-2", name: "Crazy Piranha Entertainment" },
  { key: "4-clients/asset-3", name: "iPARK" },
  { key: "4-clients/asset-4", name: "PayOne" },
  { key: "4-clients/asset-5", name: "Experia Healthcare Systems" },
  { key: "4-clients/asset-6", name: "Arab Bank" },
  { key: "4-clients/asset-7", name: "King Hussein Foundation — Information and Research Center" },
  { key: "4-clients/asset-8", name: "Ajbal" },
  { key: "4-clients/asset-9", name: "ACKD" },
  { key: "4-clients/asset-10", name: "Rowaq Al Ordon" },
  { key: "4-clients/asset-11", name: "Jordan Assembly for Arts and Disability" },
  { key: "4-clients/asset-12", name: "Factory" },
  { key: "4-clients/asset-13", name: "FutureEverything" },
  { key: "4-clients/asset-14", name: "British Council" },
  { key: "4-clients/asset-15", name: "Jordan National Gallery of Fine Arts" },
  { key: "4-clients/asset-16", name: "Majid" },
  { key: "4-clients/asset-17", name: "UNDP" },
  { key: "4-clients/asset-18", name: "UNESCO" },
  { key: "4-clients/asset-19", name: "Co-funded by the European Union" },
  { key: "4-clients/asset-20", name: "Hadhramout Culture Foundation" },
  { key: "4-clients/asset-21", name: "MetaFour" },
];
