/**
 * Canonical content model (docs/CONTENT_TAXONOMY.md · docs/PROJECT_MANIFEST.md).
 *
 * Category → Collection → Project → Assets. A folder in Diana's delivery is a
 * *category or collection*, never a project: `2/Packaging` holds two unrelated
 * clients, `2/Social media` holds eight. Nothing is grouped because it looks
 * alike; boundaries come from client names inside the artwork, from dedicated
 * source folders, and from the labels on Diana's own portfolio deck
 * (`4/Portfolio Pages`, which titles and categorises each project in her words).
 *
 * Every string is evidence-backed: her CV, Art.docx, her portfolio deck, or
 * text legible inside the images. No invented clients, years, roles or metrics.
 * Missing facts stay absent and are listed in docs/CONTENT_GAPS.md.
 *
 * ---------------------------------------------------------------- Arabic ----
 *
 * The `…Ar` fields are translations of the English beside them, not a second
 * edit of the same material: same facts, same dates, same hedges, same order of
 * paragraphs. Where the English hedges ("not recorded in the delivered files")
 * the Arabic hedges. Nothing was added to make a case read stronger in Arabic.
 *
 * Four standing decisions, because each of them looks like an oversight to a
 * later reader and is not:
 *
 * 1. Personal names, and the names of programmes, companies and venues that
 *    have no Arabic form evidenced anywhere in Diana's material, stay in Latin
 *    inside the Arabic prose — Aya Abu Ghazaleh, FutureEverything, Rum Planet
 *    Camp, Authorides. Transliterating a real person or a real organisation is
 *    guessing at their own spelling of themselves. Institutions whose Arabic
 *    name is public and unambiguous do get it: المتحف الوطني الأردني للفنون
 *    الجميلة, المجلس الثقافي البريطاني, اليونسكو, الاتحاد الأوروبي.
 * 2. Where the English carries an Arabic phrase and then glosses it for the
 *    English reader — «أشواك وأشواق» — thorns and longings — the Arabic keeps
 *    the phrase and drops the gloss. Translating a gloss back into the language
 *    it glosses produces a stammer, and no fact is lost.
 * 3. The reverse also holds: English copy that is *inside the artwork* — the
 *    TEDx theme "Above & Beyond", Stickhouse's "Passion on a stick", Yamam's
 *    "Rent Your Future" — stays English in the Arabic, exactly as the Arabic
 *    on the KITCO packs stays Arabic in the English.
 * 4. Numerals stay Latin (2023, 950, 252). The `.numeral` class isolates them
 *    for bidi; converting to Arabic-Indic would break that and the CV.
 */

export type CategorySlug = "art" | "design";
export type Tier = "flagship" | "hero" | "strong" | "archive";
export type Scene = "dark" | "light";

/** `case` gets its own route; `piece` is a single work shown only in its index. */
export type Kind = "case" | "piece";

export interface ProjectMedia {
  /** asset-manifest key. */
  key: string;
  alt: string;
  /** hero = may fill large slots (cap intrinsic/2); editorial = cap /1.5. */
  placement?: "hero" | "editorial";
  /**
   * CSS object-position for frames that crop this image.
   *
   * The project rail gives every case the same 4:5 portrait frame, which is
   * the point — nothing there is featured and nothing is bigger than anything
   * else. The cost is that a wide packshot or a poster gets cropped hard, and
   * the centre of a 6:4 photograph is often not where the work is. This is the
   * one lever for that: per-image, opt-in, and it changes nothing anywhere the
   * image is shown at its own proportions.
   */
  focus?: string;
}

export interface Collection {
  slug: string;
  category: CategorySlug;
  title: string;
  titleAr: string;
  /** One line of orientation — what holds this group together. */
  note: string;
  noteAr: string;
}

export interface Project {
  slug: string;
  title: string;
  /**
   * Arabic title. Optional in the type but present on every record, because
   * the components read `titleAr ?? title` and an absent field is silently
   * indistinguishable from a decision to keep the name in Latin — which is how
   * the English string "Mobile App Interface" ended up inside a `lang-ar` span
   * on the next-project link of /design/kitco-kettle-cooked. Where the title is
   * a Latin brand or product name (Experia, KITCO, Cupido) `titleAr` repeats it
   * verbatim: that is the translation, and now it says so.
   */
  titleAr?: string;
  category: CategorySlug;
  collection: string;
  kind: Kind;
  /**
   * Discipline label shown on cards and case headers.
   *
   * No `typeAr` twin, and there must not be one: these labels are a closed set
   * that repeats across the 27 projects, so their Arabic lives once in
   * src/i18n/terms.ts (`DISCIPLINE`, read through `disciplineAr()`). Every
   * value used below is mapped there; adding a new one here means adding it
   * there too, or it will render in English on the Arabic page.
   */
  type: string;
  year?: string;
  /** Same arrangement as `type` — Arabic comes from `ROLE` / `roleAr()`. */
  role?: string;
  client?: string;
  context?: string;
  /** Present wherever `context` is. */
  contextAr?: string;
  tier: Tier;
  scene: Scene;
  tagline: string;
  /* Required, not optional: the rail and the chapters show the tagline before
     anything else, so a project without one is a project that greets an Arabic
     reader in English. The compiler is the only reliable guard against that. */
  taglineAr: string;
  body: string[];
  /** Same paragraphs as `body`, in the same order and the same count. */
  bodyAr: string[];
  cover: ProjectMedia;
  media: ProjectMedia[];
  /** Position in the homepage chapter sequence. */
  featured?: number;
}

export const CATEGORIES: Record<
  CategorySlug,
  { title: string; titleAr: string; lead: string; leadAr: string; note: string; noteAr: string }
> = {
  art: {
    title: "Art",
    titleAr: "فن",
    lead: "Installations, exhibitions and the collective.",
    leadAr: "أعمال تركيبية ومعارض والتجمّع.",
    note: "Work made to be stood inside: rust-printed cloth, jameed pounded in a brass mortar, a fabric body with a pulse in it. Research first, then material, then a room.",
    noteAr:
      "أعمال تُصنع ليُوقف داخلها: قماش مطبوع بالصدأ، وجميد مدقوق في جُرن نحاسي، وجسد من نسيج ينبض. البحث أولًا، ثم المادة، ثم الغرفة.",
  },
  design: {
    title: "Design",
    titleAr: "تصميم",
    lead: "Identity, editorial, packaging, interface and marks.",
    leadAr: "هوية، ومطبوعات، وتغليف، وواجهات، وعلامات.",
    note: "Commissioned work for clients across Jordan, Saudi Arabia and the Gulf — bilingual systems built to survive a shelf, a boardroom, or a 40-page brochure.",
    noteAr:
      "أعمال بتكليف من عملاء في الأردن والسعودية والخليج — أنظمة ثنائية اللغة مبنية لتصمد على رفّ، أو في قاعة اجتماعات، أو عبر كتيّب من أربعين صفحة.",
  },
};

export const COLLECTIONS: Collection[] = [
  {
    slug: "installations",
    category: "art",
    title: "Installations",
    titleAr: "أعمال تركيبية",
    note: "Pieces built to be entered, touched, or listened to.",
    noteAr: "أعمال بُنيت ليُدخل إليها، أو تُلمس، أو يُصغى لها.",
  },
  {
    slug: "programmes",
    category: "art",
    title: "Programmes & Exhibitions",
    titleAr: "برامج ومعارض",
    note: "Research-led programmes and the exhibitions they became.",
    noteAr: "برامج قائمة على البحث، والمعارض التي صارت إليها.",
  },
  {
    slug: "collective",
    category: "art",
    title: "Collective",
    titleAr: "التجمّع",
    note: "MetaFour — the platform Diana co-founded and runs from.",
    noteAr: "ميتافور — المنصّة التي شاركت ديانا في تأسيسها وتعمل منها.",
  },
  {
    slug: "branding",
    category: "design",
    title: "Branding",
    titleAr: "الهوية",
    note: "Marks, systems, and the collateral that carries them.",
    noteAr: "علامات وأنظمة والمطبوعات التي تحملها.",
  },
  {
    slug: "editorial",
    category: "design",
    title: "Editorial",
    titleAr: "المطبوعات",
    note: "Company profiles, brochures and book series — long documents that have to hold a reader.",
    noteAr: "ملفات تعريفية وكتيّبات وسلاسل كتب — مستندات طويلة عليها أن تُمسك بقارئها.",
  },
  {
    slug: "packaging",
    category: "design",
    title: "Packaging",
    titleAr: "التغليف",
    note: "Dielines, key visuals and shelf presence.",
    noteAr: "قوالب القصّ، والصور المفتاحية، والحضور على الرفّ.",
  },
  {
    slug: "interface",
    category: "design",
    title: "User Interface",
    /* «واجهة المستخدم», the rendering terms.ts settles for the same English
       string in DISCIPLINE. This read «واجهات الاستخدام», so the collection
       heading and the discipline chip under every card in it said the same
       words two different ways on one screen. */
    titleAr: "واجهة المستخدم",
    note: "Screen work: flows, wireframes and finished app design.",
    noteAr: "عمل الشاشة: المسارات، والمخططات الهيكلية، وتصميم التطبيق النهائي.",
  },
  {
    slug: "campaigns",
    category: "design",
    title: "Social & Campaigns",
    titleAr: "سوشال وحملات",
    note: "Single pieces for single occasions. Different client each time — nothing here is a series.",
    noteAr: "أعمال مفردة لمناسبات مفردة. عميل مختلف في كل مرة — لا شيء هنا سلسلة.",
  },
  {
    slug: "logos",
    category: "design",
    title: "Logofolio",
    titleAr: "ملف الشعارات",
    note: "Twenty-two marks across two scripts.",
    noteAr: "اثنتان وعشرون علامة عبر أبجديتين.",
  },
];

export const PROJECTS: Project[] = [
  /* ------------------------------------------------------------------ ART -- */
  {
    slug: "metafour",
    title: "MetaFour",
    titleAr: "ميتافور",
    category: "art",
    collection: "collective",
    kind: "case",
    type: "Collective · Identity · Curation",
    year: "2023–",
    role: "Co-founder — identity, curation, programme management",
    context: "Amman — with Aya Abu Ghazaleh, SalahEddin AlQawasmi, Zaid Abueisa",
    contextAr: "عمّان — مع Aya Abu Ghazaleh وSalahEddin AlQawasmi وZaid Abueisa",
    tier: "flagship",
    scene: "dark",
    featured: 0,
    tagline: "A cross-disciplinary platform bridging art, design and emerging technologies.",
    taglineAr: "منصّة عابرة للتخصصات تصل بين الفن والتصميم والتقنيات الناشئة.",
    body: [
      "Co-founded in 2023 in Amman by artists and cultural practitioners Aya Abu Ghazaleh, Diana Habashneh, SalahEddin AlQawasmi, and Zaid Abueisa, MetaFour Collective operates as a cross-disciplinary platform bridging art, design, and emerging technologies — connecting artists, technologists, and researchers across the Middle East and beyond.",
      "The identity pairs expressive Arabic calligraphy — «ميتافور», its final letter ending in a solid red-orange point — with spaced geometric Latin capitals. It is the only fixed element: everything the collective publishes is allowed to look like the exhibition it belongs to, and the mark holds the whole from the corner.",
      "Diana co-managed Digital Transmissions II (2023–2024), an international artist residency programme on digital culture, with the Jordan National Gallery of Fine Arts, the British Council in Jordan and FutureEverything (UK). In 2024 she facilitated TechnoSketch — “A Tale From The Future” — connecting artists and cultural organisations from Jordan, Yemen and the UK at Wadi Finan Art Gallery. She also hosted Art & Hiwar, a three-day international virtual forum on ethics, creativity and identity in the age of AI, and contributed to the Cultural Games Lab in Yemen with the Hadhramout Culture Foundation, UNESCO and the European Union.",
    ],
    /* «تجمّع ميتافور» rather than a transliteration of "MetaFour Collective":
       both halves are already settled in this file — ميتافور in `titleAr`, تجمّع
       as the Arabic for "Collective" in terms.ts — so the compound follows. */
    bodyAr: [
      "تأسّس تجمّع ميتافور في عمّان عام 2023 على يد الفنانين والفاعلين الثقافيين Aya Abu Ghazaleh وديانا حباشنة وSalahEddin AlQawasmi وZaid Abueisa، ويعمل بوصفه منصّة عابرة للتخصصات تصل بين الفن والتصميم والتقنيات الناشئة، ويربط الفنانين والتقنيين والباحثين في الشرق الأوسط وخارجه.",
      "تجمع الهوية بين خطّ عربي معبّر — «ميتافور»، ينتهي حرفه الأخير بنقطة مصمتة بلون برتقالي مائل إلى الأحمر — وحروف لاتينية كبيرة هندسية متباعدة. وهي العنصر الثابت الوحيد: فكل ما ينشره التجمّع يحقّ له أن يشبه المعرض الذي ينتمي إليه، والعلامة تمسك المجموع من الزاوية.",
      "شاركت ديانا في إدارة Digital Transmissions II (2023–2024)، وهو برنامج إقامة فنية دولي حول الثقافة الرقمية، مع المتحف الوطني الأردني للفنون الجميلة والمجلس الثقافي البريطاني في الأردن وFutureEverything (المملكة المتحدة). وفي 2024 يسّرت TechnoSketch — “A Tale From The Future” — فجمعت فنانين ومؤسسات ثقافية من الأردن واليمن والمملكة المتحدة في Wadi Finan Art Gallery. كما استضافت Art & Hiwar، وهو منتدى افتراضي دولي على مدى ثلاثة أيام حول الأخلاق والإبداع والهوية في عصر الذكاء الاصطناعي، وأسهمت في Cultural Games Lab في اليمن مع مؤسسة حضرموت للثقافة واليونسكو والاتحاد الأوروبي.",
    ],
    cover: {
      key: "2-metafour/technoskecth-poster",
      alt: "TechnoSketch poster: glitched classical busts on a vaporwave gradient with bilingual type",
      placement: "hero",
    },
    media: [
      { key: "2-metafour/final-logo", alt: "MetaFour logo sheet: Arabic calligraphy over spaced Latin capitals, dark and light versions" },
      { key: "2-metafour/poster", alt: "[Digital] Transmissions II poster: an archival market photo dissolving into mint pixels" },
      { key: "2-social-media/open-call-dt", alt: "Open call for [Digital] Transmissions II: Michelangelo's touching hands rendered as neon-green scanline glitch" },
      { key: "3-art-metafour/img-5267", alt: "The four members of MetaFour Collective, black and white portrait" },
    ],
  },
  {
    slug: "it-grows-within",
    title: "It Grows Within",
    /* A rendering of the English title for Arabic readers, not a second
       registered title: the work was shown under its English name at Diriyah
       Art Futures. If Diana's own Arabic wording for it ever surfaces, that
       wording wins over this line. Same footing as "All That Pulse" below. */
    titleAr: "ينمو في الداخل",
    category: "art",
    collection: "installations",
    kind: "case",
    type: "Art Installation",
    year: "2025",
    role: "Design collaborator & technical artisan",
    context: "With Aya Abu Ghazaleh — Diriyah Art Futures residency",
    contextAr: "مع Aya Abu Ghazaleh — إقامة Diriyah Art Futures الفنية",
    tier: "hero",
    scene: "dark",
    featured: 2,
    tagline: "Oral histories of uprooting, translated into tatreez-born patterns, iron stamps and thread.",
    taglineAr: "تواريخ شفوية عن الاقتلاع، تُترجَم إلى أنماط تولد من التطريز، وأختام حديدية، وخيط.",
    body: [
      "Developed in collaboration with artist Aya Abu Ghazaleh for her Diriyah Art Futures residency installation, It Grows Within explores uprooting, memory, and resilience. After extensive research with the artist, Diana translated oral histories of refugee families into a tangible visual system, crafting custom character patterns inspired by Palestinian Tatreez heritage.",
      "She developed these designs into custom layouts for iron stamps, which the artist fabricated and implemented onto fabric at the residency lab using botanical and chemical printing layered with continuous and broken embroidery — a tactile metaphor for preserved versus lost memories.",
      "To unify the project, Diana designed a bespoke font for the accompanying art book through typography and digital fabrication, bridging the project's digital, physical, and narrative elements.",
    ],
    /* "character patterns" is ambiguous in the English — the motifs are figures
       (deer, ostrich, cypress) and she also drew a font for the book — so the
       Arabic keeps the ambiguity with «أنماط الشخوص» rather than resolving it
       towards either motif or typographic character. */
    bodyAr: [
      "طُوّر «ينمو في الداخل» بالتعاون مع الفنانة Aya Abu Ghazaleh ليكون عملها التركيبي ضمن إقامتها في Diriyah Art Futures، وهو يبحث في الاقتلاع والذاكرة والصمود. وبعد بحث موسّع مع الفنانة، ترجمت ديانا التواريخ الشفوية لعائلات لاجئة إلى نظام بصري ملموس، وصاغت أنماطًا خاصة للشخوص مستوحاة من موروث التطريز الفلسطيني.",
      "ثم طوّرت هذه التصاميم إلى قوالب خاصة لأختام حديدية، صنعتها الفنانة ونفّذتها على القماش في مختبر الإقامة بطباعة نباتية وكيميائية تتراكب عليها غرز متصلة وأخرى مقطوعة — استعارة ملموسة لما يُحفظ من الذكريات في مقابل ما يُفقد منها.",
      "ولتوحيد المشروع، صمّمت ديانا خطًّا خاصًا لكتاب الفن المرافق، عبر التيبوغرافيا والتصنيع الرقمي، فوصلت بين عناصر المشروع الرقمية والمادية والسردية.",
    ],
    cover: {
      key: "3-art-it-grows-within/metafourcollective-1773788883799",
      alt: "Monumental tree sculpture built of wooden clothespins under a circular skylight, ringed by white cloths on suspended lines",
      placement: "editorial",
    },
    media: [
      { key: "3-art-it-grows-within/whatsapp-image-2026-06-25-at-10-07-29-pm", alt: "Research: tatreez pattern book with sticky notes beside a handwritten Arabic notebook" },
      { key: "3-art-it-grows-within/screenshot-2026-06-25-220320", alt: "Three motif systems on artboards, with Arabic notes naming the elements: deer, stars, trees, ostrich" },
      { key: "3-art-it-grows-within/1763313879132", alt: "Rust print on cotton beside its laser-cut steel stencil of the pixelated horse motif" },
      { key: "3-art-it-grows-within/img-20250719-234333750", alt: "Embroidery hoop flat-lay: rust blocks, pen grid and white cross-stitch clusters", placement: "hero" },
      { key: "3-art-it-grows-within/img-20250721-001415071", alt: "Oxblood cross-stitch worked over heavy rust staining, backlit", placement: "hero" },
      { key: "3-art-it-grows-within/img-20250730-115056698", alt: "Large repeating rust-printed lattice panel with red and white stitch accents", placement: "hero" },
      { key: "3-art-it-grows-within/1763313876897", alt: "The artist beneath a hanging rust-printed cloth in gallery light" },
      { key: "3-art-it-grows-within/1763313880434", alt: "Visitor opening the hung concertina art book with its Kufic-lettered cover" },
    ],
  },
  {
    slug: "all-that-pulse",
    title: "All That Pulse",
    /* Rendering of the English title, on the same footing as "It Grows Within":
       the piece was labelled in English at the JNGFA group show. */
    titleAr: "كل ما ينبض",
    category: "art",
    collection: "installations",
    kind: "case",
    type: "Interactive Installation",
    year: "2023",
    role: "Artist — mixed media and electronics",
    context: "[Digital] Transmissions — British Council in Jordan, FutureEverything, JNGFA",
    /* JNGFA is expanded rather than abbreviated: the gallery's own Arabic name
       is what an Arabic reader recognises, and there is no Arabic acronym. */
    contextAr:
      "[Digital] Transmissions — المجلس الثقافي البريطاني في الأردن، وFutureEverything، والمتحف الوطني الأردني للفنون الجميلة",
    tier: "hero",
    scene: "dark",
    featured: 4,
    tagline: "“Come closer and hear my pulse, hug me and stand in my light — is this calm? Is this the end?”",
    /* The wall text is the artist's own address to the visitor, in the second
       person singular; Arabic carries that in the imperative, which is also why
       this line does not read like the rest of the file. */
    taglineAr: "«اقترب واسمع نبضي، عانقني وقف في ضوئي — أهذا هدوء؟ أهذه هي النهاية؟»",
    body: [
      "Born from the Digital Transmissions programme, All That Pulse integrates Arduino technology, motion sensors, light, and sound to examine how social distancing reshaped us. The interactive installation encourages reflection on human behaviour and adaptation over a two-year reality shift.",
      "By leaving the artwork's silence open to interpretation, it invites viewers to find either a quiet ending or a soothing calm within the space. Sound and motion are part of the piece itself — the photographs here show what the room could only let you feel: visitors leaning in, ear against fabric, listening for a pulse.",
      "Shown at the [Digital] Transmissions group exhibition, 22 February – 17 April 2023, at the Jordan National Gallery of Fine Arts, Amman — commissioned by the British Council in Jordan with FutureEverything and the technical support of TechWorks.",
    ],
    /* Months are given in the Levantine forms Diana's own audience reads —
       شباط / نيسان — not فبراير / أبريل. Kept consistent across the file. */
    bodyAr: [
      "وُلد «كل ما ينبض» من برنامج Digital Transmissions، وهو يجمع تقنية Arduino ومستشعرات الحركة والضوء والصوت ليتفحّص كيف أعاد التباعد الاجتماعي تشكيلنا. ويدعو هذا العمل التركيبي التفاعلي إلى التأمل في السلوك الإنساني والتكيّف عبر عامين من واقع متبدّل.",
      "وإذ يترك صمتَ العمل مفتوحًا على التأويل، فإنه يدعو المشاهد إلى أن يجد في الفراغ نهايةً هادئة أو سكينةً مطمئنة. الصوت والحركة جزء من العمل نفسه — والصور هنا تُظهر ما لم تكن الغرفة تتيح إلا الإحساس به: زوّار يميلون بأجسادهم، وآذانهم على القماش، يتسمّعون نبضًا.",
      "عُرض العمل ضمن المعرض الجماعي [Digital] Transmissions، من 22 شباط إلى 17 نيسان 2023، في المتحف الوطني الأردني للفنون الجميلة بعمّان — بتكليف من المجلس الثقافي البريطاني في الأردن مع FutureEverything، وبدعم تقني من TechWorks.",
    ],
    cover: {
      key: "3-art-all-that-pulse/pxl-20230223-124354026",
      alt: "The installation: a tall fabric monolith with a carved human silhouette, spotlit on a plywood base",
      placement: "hero",
    },
    media: [
      { key: "3-art-all-that-pulse/1", alt: "Vertical portrait of the backlit sculpture, aubergine fabric fading to dusty pink" },
      { key: "3-art-all-that-pulse/pxl-20230222-153521847-portrait", alt: "A visitor presses his face against the sculpture in an embrace", placement: "hero" },
      { key: "3-art-all-that-pulse/3", alt: "The acid-yellow bilingual exhibition poster listing Diana Habashneh among the artists", placement: "hero" },
    ],
  },
  {
    slug: "zad",
    title: "Zad",
    titleAr: "زاد",
    category: "art",
    collection: "programmes",
    kind: "case",
    type: "Food Design · Exhibition",
    year: "2022",
    role: "Interactive game, wall installation & material exhibition",
    context: "With Rum Planet Camp — Fabrakat, Jordan National Gallery of Fine Arts",
    contextAr: "مع Rum Planet Camp — معرض Fabrakat، المتحف الوطني الأردني للفنون الجميلة",
    tier: "hero",
    scene: "light",
    featured: 1,
    tagline: "A food-design programme in Wadi Rum asking, in its own words: do we eat our values?",
    /* "in its own words" points at the wall, and the wall's own words are
       Arabic: «شو بحكي عنّا أكلنا؟». The English tagline quotes the wall's
       English half, so the Arabic quotes its Arabic half — same sentence on the
       same wall, not a back-translation of the translation. */
    /* «تصميم الطعام», not «تصميم غذائي» — terms.ts settles the discipline label
       and says why: «غذائي» reads as food engineering. */
    taglineAr: "برنامج في تصميم الطعام في وادي رم يسأل، بكلماته هو: شو بحكي عنّا أكلنا؟",
    body: [
      "Developed in collaboration with Rum Planet Camp, Zad is a food design programme addressing changing tourism landscapes and shifting eating habits in Wadi Rum, Southern Jordan. Following immersive, place-based field research, the project created a self-sufficient, circular system that integrates local herders, farmers, women's cooperatives, and housewives.",
      "Symbolising abundance in soul, heritage, and generosity, Zad preserves traditional Bedouin wisdom within a contemporary context. The exhibition's wall asks its questions in two languages — «شو بحكي عنّا أكلنا؟ / Do we eat our values?» — over stations where visitors pound jameed in a brass mortar, read bilingual recipe cards, and wire the food system's actors together with twine on a laser-cut board.",
      "This holistic experience culminated in the Fabrakat exhibition at the Jordan National Gallery of Fine Arts, where Diana created the interactive game and the wall installation featuring the physical material exhibition for her team.",
    ],
    bodyAr: [
      "طُوّر «زاد» بالتعاون مع Rum Planet Camp، وهو برنامج في تصميم الطعام يتناول تحوّلات المشهد السياحي وتبدّل عادات الأكل في وادي رم جنوبيّ الأردن. وبعد بحث ميداني متعمّق نابع من المكان، أنشأ المشروع نظامًا دائريًا مكتفيًا ذاتيًا يضمّ الرعاة والمزارعين المحليين والجمعيات النسائية التعاونية وربّات البيوت.",
      "يرمز «زاد» إلى الوفرة في الروح والموروث والكرم، ويحفظ الحكمة البدوية التقليدية داخل سياق معاصر. ويطرح جدار المعرض أسئلته بلغتين — «شو بحكي عنّا أكلنا؟ / Do we eat our values?» — فوق محطات يدقّ فيها الزوّار الجميد في جُرن نحاسي، ويقرأون بطاقات وصفات بلغتين، ويصلون بين الفاعلين في المنظومة الغذائية بخيط على لوح مقصوص بالليزر.",
      "وبلغت هذه التجربة الكلّية ذروتها في معرض Fabrakat في المتحف الوطني الأردني للفنون الجميلة، حيث أنجزت ديانا لفريقها اللعبة التفاعلية والعمل التركيبي الجداري الذي ضمّ معرض المواد الملموسة.",
    ],
    cover: {
      key: "3-art-zad/img-4123",
      alt: "Exhibition view: projected food-system map, bilingual wall titles, pedestal food stations",
      placement: "hero",
    },
    media: [
      { key: "3-art-zad/img-5871-copy", alt: "Communal meal laid on kilim-covered pallet tables amid Wadi Rum cliffs", placement: "hero" },
      { key: "3-art-zad/img-5711-copy", alt: "Hands crumbling jameed curd over a glass bowl on a red kilim", placement: "hero" },
      { key: "3-art-zad/img-5886-copy", alt: "Night campfire with Bedouin host, tea kettles resting on embers", placement: "hero" },
      { key: "3-art-zad/img-4046", alt: "Jameed balls in a terracotta bowl beside the brass mortar station", placement: "hero" },
      { key: "3-art-zad/img-4064", alt: "Mugattaneh station: clay pot of sun-dried vegetables with bilingual label card", placement: "hero" },
      { key: "3-art-zad/img-4047", alt: "Macro of the laser-cut board: etched Arabic and English labels wired with twine", placement: "hero" },
      { key: "3-art-zad/img-4073", alt: "A visitor pulls twine across the board, the etched WOMAN COOP label visible", placement: "hero" },
      { key: "3-art-zad/pxl-20220319-165751363", alt: "Opening-night crowd under the wall question: what is your recipe for change?", placement: "hero" },
    ],
  },
  {
    slug: "nft-exhibition",
    title: "Jordan's First NFT Exhibition",
    /* `titleAr` read «أشواك وأشواق» — the work she *showed* in the exhibition,
       not the exhibition. Since the components render `titleAr ?? title` as the
       heading, an Arabic reader was given a different subject than an English
       one: a card and a case header named after one NFT rather than after the
       show she curated. Restored to the Arabic of the English title, in the
       wording `taglineAr` and `bodyAr` already use. The artwork keeps its name
       where it belongs — inside the second paragraph and the card's alt text. */
    titleAr: "أول معرض NFT في الأردن",
    category: "art",
    collection: "programmes",
    kind: "case",
    type: "Curation · Exhibiting Artist",
    year: "2023",
    role: "Curator, artist connector, workshop mentor & exhibiting artist",
    context: "Wijdan Gallery, JNGFA — with I-Dare and GIZ, commissioned by BMZ",
    contextAr:
      "قاعة وجدان، المتحف الوطني الأردني للفنون الجميلة — مع I-Dare وGIZ، بتكليف من BMZ",
    tier: "strong",
    scene: "dark",
    tagline: "Jordan's inaugural NFT exhibition — curated, and exhibited in.",
    /* "curated, and exhibited in" is a two-beat line and stays two beats: two
       finite verbs with the same implied subject, no relative clause. */
    taglineAr: "أول معرض NFT في الأردن — نسّقته، وعرضت فيه.",
    body: [
      "In 2023, as curator and creative organiser, Diana spearheaded Jordan's inaugural NFT exhibition at the Jordan National Gallery of Fine Arts (Wijdan Gallery) — developed through a collaboration between I-Dare and GIZ, commissioned by BMZ. She scouted and connected digital artists from across the MENA region and co-led Web 3.0 workshops at C Hub.",
      "She exhibited her own work in it: «أشواك وأشواق» — thorns and longings — a macro of dried thistle heads footed by a pixel-mosaic strip, the same move between the photographed and the pixel-built that runs through her installation work.",
    ],
    /* The English gloss "— thorns and longings —" exists to translate «أشواك
       وأشواق» for a reader who cannot. It is dropped here rather than turned
       back into Arabic; nothing is lost, and keeping it would stammer. */
    bodyAr: [
      "في 2023، وبصفتها منسّقة ومنظِّمة إبداعية، قادت ديانا أول معرض NFT في الأردن، في المتحف الوطني الأردني للفنون الجميلة (قاعة وجدان) — وقد طُوّر بالتعاون بين I-Dare وGIZ، بتكليف من BMZ. وقد بحثت عن فنانين رقميين من أنحاء الشرق الأوسط وشمال أفريقيا وربطت بينهم، وشاركت في قيادة ورش عمل Web 3.0 في C Hub.",
      "وعرضت في المعرض عملها الخاص: «أشواك وأشواق»، لقطة ماكرو لرؤوس شوك يابسة يذيّلها شريط من فسيفساء البكسل — الانتقال نفسه بين المصوَّر والمبنيّ بالبكسل الذي يسري في أعمالها التركيبية.",
    ],
    cover: {
      key: "3-art-nft/new-video-00-01-36-13-still001",
      alt: "The NFT exhibition: visitors between glowing vertical screens",
      placement: "hero",
    },
    media: [
      { key: "3-art-nft/1782412387394", alt: "«أشواك وأشواق» NFT card: dried thistle macro with pixel-mosaic footer" },
    ],
  },

  /* --------------------------------------------------------------- DESIGN -- */
  {
    slug: "rowaq-al-ordon",
    title: "Rowaq Al Ordon",
    titleAr: "رواق الأردن",
    category: "design",
    collection: "branding",
    kind: "case",
    type: "Brand Identity",
    client: "رواق الأردن للثقافة والفنون",
    role: "Identity & event graphics",
    context: "Culture & arts venue — Al-Salt, Jordan",
    contextAr: "فضاء للثقافة والفنون — السلط، الأردن",
    tier: "hero",
    scene: "light",
    featured: 5,
    tagline: "A heritage window drawn in one line, opening onto oud nights and open auditions.",
    taglineAr: "شبّاك تراثي مرسوم بخطّ واحد، يفتح على ليالي عود وتجارب أداء مفتوحة.",
    body: [
      "Identity for رواق الأردن للثقافة والفنون, a culture-and-arts venue in Al-Salt. The mark draws a traditional arched heritage window in a single fine line — twisted columns, fanlight arch — set in a solid olive-green square or as a plum monoline, under a bold plum Arabic wordmark.",
      "The system speaks Arabic first. Event graphics carry it into use: an open-auditions call — «صوتك حلو؟ بتعزف حلو؟ تعال سمعنا» — over a moody microphone photograph, an oud concert night for Tareq Al Jundi, and a Maan troupe dahiyeh performance, each held together by the monoline mark and a leaf-shaped flourish.",
    ],
    /* "wordmark" is «علامة نصّية» everywhere in this file — the rendering
       terms.ts settles, not «لوغو» and not a transliteration — because the
       distinction from the drawn mark («العلامة») is exactly what several of
       these cases are about. */
    bodyAr: [
      "هوية بصرية لـ«رواق الأردن للثقافة والفنون»، فضاء للثقافة والفنون في السلط. ترسم العلامة شبّاكًا تراثيًا مقوّسًا بخطّ رفيع واحد — أعمدة ملتوية وقوس مروحي — داخل مربّع أخضر زيتوني مصمت، أو بخطّ أحادي برقوقي، تحت علامة نصّية عربية عريضة باللون البرقوقي.",
      "يتحدث النظام بالعربية أولًا. وتحمله غرافيكات الفعاليات إلى الاستعمال: دعوة لتجارب أداء مفتوحة — «صوتك حلو؟ بتعزف حلو؟ تعال سمعنا» — فوق صورة ميكروفون بأجواء داكنة، وليلة عود لـTareq Al Jundi، وعرض دحّية لفرقة معان، تجمعها جميعًا العلامة أحادية الخطّ وزخرفة على هيئة ورقة.",
    ],
    cover: { key: "2-branding-rowaq-al-ordon/rowaq-al-ordon-05", alt: "Primary lockup: line-drawn heritage window in an olive square above the plum Arabic wordmark" },
    media: [
      { key: "4-portfolio-pages/asset-13", alt: "Rowaq presentation page: stationery, the window mark, and three event posters" },
      { key: "2-branding-rowaq-al-ordon/rowaq-al-ordon-02", alt: "Open-auditions post: white monoline logo over a red-purple microphone photo" },
      { key: "2-branding-rowaq-al-ordon/rowaq-al-ordon-03", alt: "Oud concert announcement for Tareq Al Jundi" },
      { key: "2-branding-rowaq-al-ordon/rowaq-al-ordon-04", alt: "Dahiyeh performance post with red-keffiyeh dancers" },
    ],
  },
  {
    slug: "al-mobheron",
    title: "Al Mobheron",
    titleAr: "المبحرون",
    category: "design",
    collection: "branding",
    kind: "case",
    type: "Brand Identity",
    client: "المبحرون — وكلاء وموزعون",
    role: "Identity & stationery",
    tier: "strong",
    scene: "dark",
    tagline: "A dhow under sail, cut into a circle, for a shipping agency.",
    taglineAr: "مركب شراعي مبحر، مقطوع داخل دائرة، لوكالة شحن.",
    body: [
      "Identity for Al Mobheron — «المبحرون», the seafarers — an agency and distribution company. A white dhow under full sail is cut out of a solid disc, the hull and waves reading as negative space, above a heavy Arabic wordmark and the line «وكلاء وموزعون» (agents and distributors).",
      "The stationery holds a navy-and-white split: dark cards carry the mark in white, light cards invert it, and both keep the Arabic and English contact blocks on the same baseline grid.",
    ],
    /* Both English glosses — "the seafarers", "(agents and distributors)" — are
       dropped: they translate Arabic that the Arabic reader is already reading.
       «المطبوعات» for stationery follows terms.ts (ROLE "Identity &
       stationery"), even though the Editorial collection uses the same word. */
    bodyAr: [
      "هوية بصرية لـ«المبحرون»، شركة وكالات وتوزيع. مركب شراعي أبيض ممتلئ الشراع مقطوع من قرص مصمت، فيُقرأ الهيكل والموج بوصفهما فراغًا سالبًا، فوق علامة نصّية عربية ثقيلة وسطر «وكلاء وموزعون».",
      "وتلتزم المطبوعات بانقسام كحلي وأبيض: البطاقات الداكنة تحمل العلامة بالأبيض، والفاتحة تعكسها، وكلتاهما تُبقي كتلتَي بيانات الاتصال بالعربية والإنجليزية على شبكة خطّ الأساس نفسها.",
    ],
    cover: { key: "4-portfolio-pages/asset-12", alt: "Al Mobheron presentation page: circular dhow mark beside four navy-and-white business cards" },
    media: [
      { key: "2-branding-mobheron/mobheron", alt: "Al Mobheron identity sheet: the dhow mark with its Arabic wordmark" },
    ],
  },
  {
    slug: "hadils-makery",
    title: "Hadil's Makery",
    /* A Latin wordmark that is itself the design being described, so the Arabic
       title is the Latin one. Stated rather than left empty so nobody later
       reads the gap as an unfinished translation. */
    titleAr: "Hadil's Makery",
    category: "design",
    collection: "branding",
    kind: "case",
    type: "Personal Brand",
    client: "Hadil Habashneh — product designer & maker",
    tier: "strong",
    scene: "light",
    tagline: "A goggled maker mascot with a wrench, a ruler, and a pink business card.",
    taglineAr: "شخصية رمزية لصانعة بنظارة واقية، ومفتاح ربط، ومسطرة، وبطاقة عمل وردية.",
    body: [
      "A personal brand for product designer and maker Hadil Habashneh: a curly-haired mascot in oversized safety goggles, wrench in one hand and ruler in the other, drawn in full colour and as a monoline stamp.",
      "The flat-pink business card runs a ruler-tick graduation strip along its bottom edge — the measuring tool becomes the trim mark, so the card is literally an instrument.",
    ],
    /* mascot = «شخصية رمزية». «تعويذة» is the dictionary answer and the wrong
       register — it means a talisman, not a brand character. */
    bodyAr: [
      "هوية شخصية لمصمّمة المنتجات والصانعة Hadil Habashneh: شخصية رمزية بشعر مجعّد ونظارة واقية كبيرة، تحمل مفتاح ربط بيد ومسطرة بالأخرى، مرسومة بألوان كاملة وكختم أحادي الخطّ.",
      "ويمتدّ على الحافة السفلية لبطاقة العمل الوردية المسطّحة شريطُ تدريج بعلامات مسطرة — فتصير أداة القياس علامةَ القصّ، وتصبح البطاقة أداةً بالمعنى الحرفي.",
    ],
    cover: { key: "4-portfolio-pages/asset-11", alt: "Hadil's Makery presentation page: the goggled mascot in pink beside the card system" },
    media: [
      { key: "2-branding-hadils-makery/hadils-makery", alt: "Mascot sheet: goggled maker character and pink business card, front and back" },
    ],
  },
  {
    slug: "al-handal",
    title: "Al Handal",
    /* Kept Latin. "Al Handal" is a transliteration whose Arabic spelling is not
       evidenced anywhere in the delivered files — الحندل and الحنظل are both
       plausible and mean different things — and guessing at a client's own name
       is exactly the kind of invention this file refuses. */
    titleAr: "Al Handal",
    category: "design",
    collection: "branding",
    kind: "case",
    type: "Brand Identity",
    tier: "archive",
    scene: "light",
    tagline: "An identity taken through embroidered polos, paper bags and a printed brochure.",
    taglineAr: "هوية مأخوذة إلى قمصان مطرّزة، وأكياس ورقية، وكتيّب مطبوع.",
    body: [
      "Al Handal appears in Diana's portfolio deck as a branding project, presented through its application rather than its logo sheet: an embroidered chest mark on a white polo, kraft and navy paper bags, a hand-held brochure spread, and the desk it was all laid out on.",
      "Only this presentation page survives in the delivered files — the source artwork is not among them, so the case stays at what the page can actually show.",
    ],
    /* The second paragraph is an admission of a gap, and it stays one: no
       Arabic softening of "only this presentation page survives". */
    bodyAr: [
      "يظهر Al Handal في عرض أعمال ديانا بوصفه مشروع هوية، مقدَّمًا من خلال تطبيقاته لا من خلال لوحة شعاره: علامة مطرّزة على صدر قميص بولو أبيض، وأكياس ورقية بلون الكرافت والكحلي، وصفحتان مفتوحتان من كتيّب بين يدين، والطاولة التي رُتّب عليها ذلك كله.",
      "ولم يبقَ في الملفات المسلَّمة سوى صفحة العرض هذه — أما الملفات الأصلية فليست بينها، ولذلك تقف دراسة الحالة عند ما تستطيع الصفحة إظهاره فعلًا.",
    ],
    cover: { key: "4-portfolio-pages/asset-10", alt: "Al Handal presentation page: embroidered polo, brochure spread, two paper bags and a laptop mockup" },
    media: [],
  },
  {
    slug: "experia",
    title: "Experia Healthcare",
    /* Company name, Latin in both languages — see the note on Hadil's Makery. */
    titleAr: "Experia Healthcare",
    category: "design",
    collection: "branding",
    kind: "case",
    type: "Brand & Company Profile",
    client: "Experia Healthcare Systems",
    context: "Healthcare systems — Jordan",
    contextAr: "أنظمة رعاية صحية — الأردن",
    tier: "strong",
    scene: "light",
    tagline: "Navy and cyan systems design for a healthcare solutions provider.",
    taglineAr: "تصميم نظام بالكحلي والسماوي لمزوّد حلول رعاية صحية.",
    body: [
      "Brand application and an eight-page corporate profile for Experia Healthcare Systems. The logo's rounded cross becomes a translucent supergraphic; diagonal X-masks structure the cover; a company timeline runs 1970–2022 through the firm's history with Siemens Healthineers and LINET partnerships.",
      "The same navy-and-cyan system carries into the printed collateral shown on Diana's deck — folder, saddle-stitched booklet, and the interior spreads that hold the product photography.",
    ],
    bodyAr: [
      "تطبيق للهوية وملف تعريفي مؤسسي من ثماني صفحات لـExperia Healthcare Systems. يتحوّل الصليب المستدير في الشعار إلى غرافيك ضخم شبه شفاف؛ وتبني أقنعة قُطرية على هيئة X هيكلَ الغلاف؛ ويمتدّ خطّ زمني للشركة من 1970 إلى 2022 عبر تاريخها وشراكاتها مع Siemens Healthineers وLINET.",
      "ويمتدّ النظام الكحلي والسماوي نفسه إلى المطبوعات المعروضة في عرض أعمال ديانا — الحافظة، والكتيّب المخيَّط من المنتصف، والصفحات الداخلية التي تحمل تصوير المنتجات.",
    ],
    cover: { key: "4-portfolio-pages/asset-1", alt: "Experia presentation page: navy folder and open profile booklet on a light ground" },
    media: [
      { key: "2-experia-cp-final/experia-cp-final-08", alt: "Cover: white logo on navy diagonal photo masks" },
      { key: "2-experia-cp-final/experia-cp-final-03", alt: "Company timeline 1970–2022 with partner logos" },
    ],
  },
  {
    slug: "horans-eagle",
    title: "Horan's Eagle",
    /* Company name, Latin in both languages. «نسر حوران» would be a reasonable
       reading of it and is nowhere in the client's own material. */
    titleAr: "Horan's Eagle",
    category: "design",
    collection: "editorial",
    kind: "case",
    type: "Company Profile",
    client: "Horan's Eagle",
    year: "2023",
    role: "Profile design",
    context: "Wealth management — Amman · Irbid · Warsaw",
    contextAr: "إدارة ثروات — عمّان · إربد · وارسو",
    tier: "hero",
    scene: "light",
    featured: 3,
    tagline: "Jordanian tatreez borders framing Petra duotones for a wealth-management house.",
    taglineAr: "أطر تطريز أردنية تحيط بصور البتراء ثنائية اللون، لبيت إدارة ثروات.",
    body: [
      "A nine-page company profile for Horan's Eagle, a Jordanian wealth-management firm founded in 2019, headquartered in Amman with branches in Irbid and Warsaw.",
      "The system frames black-and-white duotones of Petra's Treasury, Wadi Rum and business scenes inside pixel-stitch tatreez borders in deep crimson, white and charcoal — heritage craft holding a dark corporate ground. Deep-red content cards with notched, stitch-cornered edges carry the service blocks; a rounded geometric sans in white does the talking.",
    ],
    /* The English second paragraph is one long sentence with three parallel
       clauses; Arabic takes it as three shorter ones. Same content, same order,
       and the semicolon logic survives as a full stop. */
    bodyAr: [
      "ملف تعريفي من تسع صفحات لـHoran's Eagle، شركة أردنية لإدارة الثروات تأسست عام 2019، ومقرّها عمّان، ولها فرعان في إربد ووارسو.",
      "يؤطّر النظام صورًا ثنائية اللون بالأبيض والأسود للخزنة في البتراء ووادي رم ومشاهد الأعمال، داخل حدود تطريز من غرز بكسلية بالقرمزي الداكن والأبيض والفحمي — حرفة تراثية تُمسك أرضية مؤسسية داكنة. وتحمل بطاقاتُ محتوى بالأحمر الغامق، محزوزةُ الحواف ومطرّزةُ الزوايا، كتلَ الخدمات؛ ويتولّى الكلام خطّ سان-سيريف هندسي مدوّر بالأبيض.",
    ],
    cover: { key: "2-horan-profile/horan-profile-04", alt: "Profile page: Petra's Treasury and a camel in duotone behind a crimson tatreez border" },
    media: [
      { key: "4-portfolio-pages/asset-3", alt: "Horan's Eagle presentation page: cover and two interior spreads in charcoal and crimson" },
      { key: "2-horan-profile/horan-profile-01", alt: "Cover page with angular white panel and tatreez band" },
      { key: "2-horan-profile/horan-profile-05", alt: "Four crimson service cards with pixel-stitch corners" },
      { key: "2-horan-profile/horan-profile-03", alt: "Company overview spread with a Wadi Rum photo strip" },
      { key: "2-horan-profile/horan-profile-09", alt: "Closing page: Petra facade crop framed in red stitching" },
    ],
  },
  {
    slug: "ajbal",
    title: "Ajbal",
    titleAr: "أجبال",
    category: "design",
    collection: "editorial",
    kind: "case",
    type: "Identity & Portfolio",
    client: "Ajbal Real Estate Development",
    role: "Identity & portfolio design",
    context: "Real estate development — Saudi Arabia",
    contextAr: "تطوير عقاري — السعودية",
    tier: "strong",
    scene: "dark",
    tagline: "Three peaks, a contour-line landscape, and burnt orange against charcoal.",
    taglineAr: "ثلاث قمم، ومشهد من خطوط الكنتور، وبرتقالي محروق على الفحمي.",
    body: [
      "Identity and portfolio for Ajbal — «أجبال», mountains — a Saudi real-estate developer. A three-peak spike mark locks up with an Arabic calligraphic wordmark over a charcoal base, cut by burnt orange.",
      "A topographic contour-line motif recurs as hero graphic, page texture and footer band; the portfolio moves from an aerial desert-rock cover through an all-orange vision spread to a Centro Corniche hotel case — 252 keys in Al-Khobar — with hand-sketched building illustrations threading the project pages.",
    ],
    /* "252 keys" is hotel trade for rooms and is given as «252 غرفة»; the
       number is the number, and no Arabic reader parses "مفتاح" here. */
    bodyAr: [
      "هوية وملف أعمال لـ«أجبال»، شركة تطوير عقاري سعودية. تلتحم علامة من ثلاث قمم حادّة بعلامة نصّية عربية بالخطّ العربي فوق أرضية فحمية يقطعها برتقالي محروق.",
      "ويتكرّر عنصر خطوط الكنتور الطوبوغرافية بوصفه غرافيكًا رئيسيًا، ونسيجًا للصفحة، وشريطًا في أسفلها؛ وينتقل ملف الأعمال من غلاف يحمل صورة جوية لصخور الصحراء، إلى صفحتين برتقاليتين بالكامل للرؤية، إلى مشروع فندق Centro Corniche — 252 غرفة في الخبر — مع رسوم يدوية للمباني تتخلّل صفحات المشاريع.",
    ],
    cover: { key: "1-ajbal/ajbal-portfolio-01", alt: "Portfolio cover: Ajbal mark over an aerial desert-rock photograph in rust tones" },
    media: [
      { key: "4-portfolio-pages/asset-2", alt: "Ajbal presentation page: the portfolio open on the orange vision spread" },
      { key: "1-ajbal/ajbal-portfolio-02", alt: "Dark tagline spread: Be MORE — Creative, Innovative, Ambitious" },
      { key: "1-ajbal/ajbal-portfolio-05", alt: "All-orange vision spread with contour-line field" },
      { key: "1-ajbal/ajbal-portfolio-07", alt: "Projects page: contour field with hand-sketched building illustrations" },
    ],
  },
  {
    slug: "yamam",
    title: "Yamam",
    titleAr: "يمام",
    category: "design",
    collection: "editorial",
    kind: "case",
    type: "Leasing Brochure",
    client: "Ajbal Real Estate Development",
    role: "Brochure design",
    context: "Riyadh Diplomatic Quarters",
    contextAr: "الحي الدبلوماسي في الرياض",
    tier: "strong",
    scene: "light",
    tagline: "A dove drawn into calligraphy, threading through a Riyadh leasing brochure.",
    taglineAr: "حمامة مرسومة داخل الخطّ العربي، تتخلّل كتيّب تأجير في الرياض.",
    body: [
      "A leasing brochure for Yamam — «يمام», dove — a mixed-use development in Riyadh's Diplomatic Quarters by Ajbal Real Estate Development.",
      "The identity fuses an Arabic calligraphic wordmark with a single-line dove that recurs as a flowing thread across the pages: over aerial renders, along Salmani stone facades at dusk, into skylit atrium interiors. English script headlines — Rent Your Future, An Exclusive Experience — ride over letterspaced capitals on warm taupe and sand.",
    ],
    /* The two headlines are set in English on the artwork, so they stay English
       here — the same rule that keeps «الطبيعي وايد ألذ» Arabic in the KITCO
       case's English body. */
    bodyAr: [
      "كتيّب تأجير لـ«يمام»، مشروع متعدد الاستعمالات في الحي الدبلوماسي بالرياض، من تطوير Ajbal Real Estate Development.",
      "تدمج الهوية علامة نصّية بالخطّ العربي مع حمامة من خطّ واحد تتكرّر كخيط سائل عبر الصفحات: فوق مشاهد جوية، وعلى واجهات حجرية سلمانية عند الغروب، وداخل بهو يدخله ضوء السماء من سقفه. وتمرّ عناوين إنجليزية بخطّ يدوي — Rent Your Future وAn Exclusive Experience — فوق حروف كبيرة متباعدة على أرضية بلون البنّي الرمادي الدافئ والرملي.",
    ],
    cover: { key: "2-yamam/yamam-01", alt: "Brochure cover: aerial render under the dove-and-calligraphy wordmark" },
    media: [
      { key: "2-yamam/yamam-05", alt: "Script headline 'Rent Your Future' over a frontal facade render" },
      { key: "2-yamam/yamam-09", alt: "Stone facade with mounted calligraphy signage, the line dove in the sky" },
      { key: "2-yamam/yamam-10", alt: "Interior diptych: skylit atrium lounge and bronze stair" },
      { key: "2-yamam/yamam-12", alt: "Dusk street render: 'Setting a New Standard'" },
    ],
  },
  {
    slug: "palestine-books",
    title: "Palestinian Diaspora Series",
    titleAr: "الجالية الفلسطينية",
    category: "design",
    collection: "editorial",
    kind: "case",
    type: "Book Cover Series",
    client: "مؤسسة فلسطين الدولية — Palestine International Institution",
    role: "Cover series design",
    tier: "hero",
    scene: "light",
    tagline: "Six countries, one thread: tatreez fields recoloured for every diaspora.",
    taglineAr: "ستّ دول وخيط واحد: حقول تطريز يُعاد تلوينها لكل جالية.",
    body: [
      "A book series for the Palestine International Institution documenting Palestinian communities across Europe: the United Kingdom, Austria, Belgium, Denmark, France and Italy — «الجالية الفلسطينية في…».",
      "Each cover holds a strict three-band grid — institutional masthead, title band, and a large field of Palestinian tatreez embroidery pattern. The stitch field is recoloured per country, tuned to each host nation's flag palette, while the motifs themselves vary: diamond medallions, cypress figures, star clusters. The result reads as one identity that carries its origin into every country it lands in.",
    ],
    /* The institution's own Arabic name is already on the record's `client`
       field — «مؤسسة فلسطين الدولية» — and is used here rather than a fresh
       rendering of the English one. */
    bodyAr: [
      "سلسلة كتب لمؤسسة فلسطين الدولية توثّق الجاليات الفلسطينية في أوروبا: المملكة المتحدة والنمسا وبلجيكا والدنمارك وفرنسا وإيطاليا — «الجالية الفلسطينية في…».",
      "يقوم كل غلاف على شبكة صارمة من ثلاثة أشرطة — ترويسة المؤسسة، وشريط العنوان، وحقل واسع من نقش التطريز الفلسطيني. ويُعاد تلوين حقل الغرز لكل بلد، مضبوطًا على ألوان علم البلد المضيف، بينما تتبدّل الرسوم نفسها: زخارف معيّنية، وأشكال سرو، وعناقيد نجوم. والحصيلة تُقرأ كهوية واحدة تحمل أصلها إلى كل بلد تحلّ فيه.",
    ],
    cover: { key: "2-palestine-books/palestine-books", alt: "Six book covers, each a tatreez field recoloured after a European country's flag", placement: "editorial" },
    media: [],
  },
  {
    slug: "ackd-consult",
    title: "ACKD Consult",
    /* Company name, Latin in both languages. */
    titleAr: "ACKD Consult",
    category: "design",
    collection: "editorial",
    kind: "case",
    type: "Company Profile",
    client: "ACKD Consult",
    context: "Engineering and architecture consultancy — Riyadh",
    contextAr: "استشارات هندسية ومعمارية — الرياض",
    tier: "archive",
    scene: "light",
    tagline: "A greyscale-and-green profile for a Riyadh engineering consultancy.",
    taglineAr: "ملف تعريفي بالرمادي والأخضر لمكتب استشارات هندسية في الرياض.",
    body: [
      "A sixteen-page company profile for ACKD Consult, a Saudi engineering and architecture consultancy established in 2004. Full-bleed greyscale architectural photography carries a bright green accent through condensed numerals and headings; the strongest pages set project renders — a dusk hotel, a night-lit business centre — edge to edge.",
    ],
    bodyAr: [
      "ملف تعريفي من ستّ عشرة صفحة لـACKD Consult، مكتب سعودي للاستشارات الهندسية والمعمارية تأسس عام 2004. يحمل التصوير المعماري الرمادي الممتدّ إلى حواف الصفحة لمسةً خضراء زاهية عبر أرقام وعناوين مضغوطة؛ وتضع أقوى الصفحات مشاهدَ المشاريع — فندق عند الغروب، ومركز أعمال مضاء ليلًا — من حافة إلى حافة.",
    ],
    cover: { key: "1-ackd/ackd-profile-02", alt: "'We Change Realities': a figure in a keffiyeh facing a sunlit canyon" },
    media: [
      { key: "1-ackd/ackd-profile-01", alt: "Black cover with steel-facade photograph" },
      { key: "1-ackd/ackd-profile-10", alt: "Crown Madarim hotel dusk render, full bleed" },
      { key: "1-ackd/ackd-profile-12", alt: "Acasya Business Center night render with lit signage" },
    ],
  },
  {
    slug: "bin-zaid",
    title: "Qahwat Bin Zaid",
    titleAr: "قهوة بن زيد",
    category: "design",
    collection: "packaging",
    kind: "case",
    type: "Packaging",
    client: "Qahwat Bin Zaid",
    role: "Packaging design",
    tier: "strong",
    scene: "dark",
    tagline: "Three mihrab arches in metallic gold, wrapped around a black coffee tin.",
    taglineAr: "ثلاثة أقواس محرابية بذهبي معدني، ملفوفة حول علبة قهوة سوداء.",
    body: [
      "Packaging for Qahwat Bin Zaid — «قهوة بن زيد», made in Jordan. Three mihrab-arch panels sit on near-black charcoal, each holding metallic-gold dunes, palms and crescent moons around a white calligraphic wordmark and a steaming gold cup.",
      "Two formats share the arch system: a 950g tin and a 400g tin, both running fully bilingual production copy around the base. On the shelf the arches read as a colonnade — you see three windows before you read a single word.",
    ],
    bodyAr: [
      "تغليف لـ«قهوة بن زيد»، صنع في الأردن. ثلاثة ألواح بأقواس محرابية على أرضية فحمية تقارب السواد، يحمل كلٌّ منها كثبانًا ونخيلًا وأهلّة بالذهبي المعدني، حول علامة نصّية بيضاء بالخطّ العربي وفنجان ذهبي يتصاعد منه البخار.",
      "ويتشارك حجمان نظامَ الأقواس: علبة 950 غم وعلبة 400 غم، وتلتفّ حول قاعدة كلٍّ منهما نصوص الإنتاج كاملةً بلغتين. وعلى الرفّ تُقرأ الأقواس كرواق أعمدة — ترى ثلاثة شبابيك قبل أن تقرأ كلمة واحدة.",
    ],
    cover: { key: "4-portfolio-pages/asset-4", alt: "Bin Zaid presentation page: two black-and-gold coffee tins, one upright, one on its side" },
    media: [
      { key: "2-packaging/ben-zaid-summer-package-01", alt: "Bin Zaid 950g dieline: three gold-on-charcoal arch panels with calligraphy", placement: "editorial" },
      { key: "2-packaging/ben-zaid-summer-package-02", alt: "Bin Zaid 400g dieline, same arch system at a shorter height", placement: "editorial" },
    ],
  },
  {
    slug: "icekadenya",
    title: "Icekadenya",
    /* `titleAr` read «نكهة البطيخ», which is the flavour lettered on the pack,
       not the client. A brand name is Latin in both languages here — KITCO,
       Cupido, Experia — and substituting the flavour for it renamed the project
       "Watermelon Flavour" on every Arabic card. The pack lettering stays in
       the body, where it is describing the artwork. */
    titleAr: "Icekadenya",
    category: "design",
    collection: "packaging",
    kind: "case",
    type: "Packaging",
    client: "Icekadenya",
    role: "Packaging design",
    tier: "strong",
    scene: "light",
    tagline: "A freckled kid, two watermelon lollipops, and mint pinstripes.",
    taglineAr: "طفل منمّش، ومصّاصتا بطيخ، وخطوط نعناعية رفيعة.",
    body: [
      "Packaging for Icekadenya's watermelon ice pop. A freckled kid grins out from behind two watermelon-swirl lollipops held over his eyes, on a mint pinstripe ground, under a scalloped teal drip and the brush-lettered «نكهة البطيخ».",
      "It is the opposite register to the coffee tin on the same shelf: no restraint, no metallic, all character — a face doing the selling before the flavour name gets read.",
    ],
    bodyAr: [
      "تغليف لمثلجات البطيخ على عود من Icekadenya. يبتسم طفل منمّش من خلف مصّاصتَي بطيخ حلزونيتين يرفعهما فوق عينيه، على أرضية بخطوط نعناعية رفيعة، تحت قطرة مسنّنة بأزرق مخضرّ واسم «نكهة البطيخ» بخطّ الفرشاة.",
      "إنه المقام النقيض لعلبة القهوة على الرفّ نفسه: لا تحفّظ ولا معدن، بل شخصية خالصة — وجه يبيع قبل أن يُقرأ اسم النكهة.",
    ],
    cover: { key: "2-packaging/ice-cream-packages", alt: "Icekadenya watermelon panel: an illustrated kid holding two watermelon lollipops over his eyes on mint pinstripes", placement: "editorial" },
    media: [],
  },
  {
    slug: "kitco-kettle-cooked",
    title: "KITCO Kettle Cooked",
    /* Brand plus product line, both Latin on the pack itself. */
    titleAr: "KITCO Kettle Cooked",
    category: "design",
    collection: "packaging",
    kind: "case",
    type: "Packaging · Key Visuals",
    client: "KITCO",
    role: "Key visual design",
    tier: "strong",
    scene: "light",
    tagline: "One grid, three flavours: a retail campaign that changes only what the recipe changes.",
    taglineAr: "شبكة واحدة وثلاث نكهات: حملة بيع لا يتغيّر فيها إلا ما تغيّره الوصفة.",
    body: [
      "Three key visuals for KITCO's kettle-cooked potato chips, sharing a single layout grid under the Gulf-dialect headline «الطبيعي وايد ألذ» — natural is much tastier.",
      "Only what the flavour dictates may change: Flaming Chili sits in red with chili powder and an enamel pot; French Cheese turns green over gingham and Emmental; Arabic Spices goes brown among brass grinders, star anise and cinnamon. The visuals ran through in-store lightboxes and press, which is where the discipline pays — three placements that are obviously one family.",
    ],
    /* Two things stay as they are: the gloss on «الطبيعي وايد ألذ» goes (the
       Arabic reader is reading the headline), and the three flavour names stay
       Latin because they are the names printed on the packs. */
    bodyAr: [
      "ثلاث صور مفتاحية لرقائق البطاطا Kettle Cooked من KITCO، تتشارك شبكة تصميم واحدة تحت عنوان باللهجة الخليجية: «الطبيعي وايد ألذ».",
      "ولا يتغيّر إلا ما تمليه النكهة: Flaming Chili بالأحمر مع مسحوق الفلفل وقدر مطليّ بالميناء؛ وFrench Cheese يتحوّل إلى الأخضر فوق قماش المربّعات وجبن الإيمنتال؛ وArabic Spices يمضي إلى البنّي بين مطاحن نحاسية ويانسون نجمي وقرفة. وقد ظهرت الصور في صناديق ضوئية داخل المتاجر وفي الصحافة، وهناك تؤتي هذه الصرامة ثمرتها — ثلاثة مواضع يظهر بوضوح أنها عائلة واحدة.",
    ],
    cover: { key: "2-arabic-spice/arabic-spice-landscape", alt: "Arabic Spices key visual: kraft pack among spice scoops and a brass grinder" },
    media: [
      { key: "2-chilli/chilli-landscape-copy", alt: "Flaming Chili key visual: red headline, chili powder, enamel pot" },
      { key: "2-cheese/cheese-landscape", alt: "French Cheese key visual: green headline, gingham cloth, cheese wedge" },
      { key: "4-portfolio-pages/asset-5", alt: "KITCO in place: an in-store lightbox and a full-page press insertion" },
      { key: "4-portfolio-pages/asset-6", alt: "Two KITCO key visuals side by side, the red and the green flavour" },
    ],
  },
  {
    slug: "mobile-app-ui",
    title: "Mobile App Interface",
    /*
     * This one is a bug fix, not just a translation. The title is a plain
     * description rather than a client's name, and with `titleAr` missing the
     * components fell back to English inside `lang-ar` — which is why the
     * Arabic /design/kitco-kettle-cooked page ended its next-project link with
     * the Latin words "Mobile App Interface". The discipline line beside it
     * reads «واجهة المستخدم» from terms.ts; the title names the artefact, not
     * the discipline, so it is «واجهة تطبيق جوّال» and the two sit together.
     */
    titleAr: "واجهة تطبيق جوّال",
    category: "design",
    collection: "interface",
    kind: "case",
    type: "User Interface",
    tier: "archive",
    scene: "dark",
    tagline: "Screen flows and a self-service kiosk, in navy and crimson.",
    taglineAr: "مسارات شاشات وكشك خدمة ذاتية، بالكحلي والقرمزي.",
    body: [
      "Screen design presented on Diana's portfolio deck as User Interface work: a set of navy app screens — list, detail and dashboard states — shown in perspective, alongside a dark self-service kiosk and a crimson-and-teal shelf display carrying the same layout logic onto physical hardware.",
      "Her CV places this discipline at Authorides (2016–2018), where she produced wireframes, storyboards, user flows, process flows and site maps for engineering hand-off. The client for this particular set is not recorded in the delivered files.",
    ],
    /* «مخططات هيكلية» for wireframes matches the Interface collection's own
       Arabic note above. The last sentence keeps its hedge exactly: the client
       is unrecorded, and the Arabic says so in the same breath. */
    bodyAr: [
      "تصميم شاشات معروض في عرض أعمال ديانا بوصفه عملًا في واجهة المستخدم: مجموعة شاشات تطبيق كحلية — حالات القائمة والتفاصيل ولوحة المعلومات — معروضة بمنظور، إلى جانب كشك خدمة ذاتية داكن، وعارض رفّي بالقرمزي والأزرق المخضرّ ينقل منطق التخطيط نفسه إلى عتاد مادي.",
      "وتضع سيرتها الذاتية هذا التخصص في Authorides (2016–2018)، حيث أنتجت مخططات هيكلية، ولوحات قصصية، ومسارات مستخدم، ومسارات عمليات، وخرائط مواقع لتسليمها إلى فريق الهندسة. أما عميل هذه المجموعة تحديدًا فغير مسجَّل في الملفات المسلَّمة.",
    ],
    cover: { key: "4-portfolio-pages/asset-9", alt: "User interface presentation page: five navy app screens in perspective above a kiosk and a shelf display" },
    media: [],
  },
  {
    slug: "logofolio",
    title: "Logofolio",
    /* Same wording as the Logofolio collection above, so the index heading and
       the case heading do not drift apart in Arabic. */
    titleAr: "ملف الشعارات",
    category: "design",
    collection: "logos",
    kind: "case",
    type: "22 Marks",
    role: "Logo design",
    tier: "strong",
    scene: "dark",
    tagline: "Twenty-two marks between square Kufic and yarn balls.",
    taglineAr: "اثنتان وعشرون علامة بين الكوفي المربّع وكرات الصوف.",
    body: [
      "Twenty-two marks across two scripts and every register between them: ornamental Kufic seals in floral cartouches, a square-Kufic monogram, matchmaking Arabic–Latin lockups for Ticketat and MetaFour, Beit Alreef's woven ornament tiles, HCAC's corporate swoosh, a rotational ambigram for Club 442, yarn-ball script for Strings & Things, a cookie mascot for Oreo Geeks.",
      "Read together they are one argument: an Arabic mark does not have to choose between calligraphic and geometric, and a Latin mark next to it does not have to apologise.",
    ],
    /* Client names stay Latin, but two of them are Arabic in the artwork and
       already Arabic in this file's alt text — ميتافور and بيت الريف — so they
       are Arabic here too. "Twenty-two" is spelled out in both languages
       («اثنتان وعشرون»), matching the Logofolio collection note; the numeral
       rule applies to figures, not to counted words. */
    bodyAr: [
      "اثنتان وعشرون علامة عبر أبجديتين وكل المقامات بينهما: أختام كوفية مزخرفة داخل خراطيش نباتية، ومونوغرام بالكوفي المربّع، وتركيبات عربية–لاتينية متوائمة لـTicketat وميتافور، وبلاطات الزخرفة المنسوجة لبيت الريف، والانسياب المؤسسي لـHCAC، وأمبيغرام دوراني لـClub 442، وخطّ من كرات الصوف لـStrings & Things، وشخصية بسكويت لـOreo Geeks.",
      "وهي مجتمعةً حُجّة واحدة: العلامة العربية ليست مضطرة إلى الاختيار بين الخطّي والهندسي، والعلامة اللاتينية إلى جانبها ليست مضطرة إلى الاعتذار.",
    ],
    cover: { key: "4-logofolio/asset-51", alt: "MetaFour mark: Arabic calligraphy «ميتافور» above spaced Latin capitals" },
    media: [
      { key: "4-logofolio/asset-35", alt: "HCAC — Healthcare Accreditation Council, with a star flaring off the C" },
      { key: "4-logofolio/asset-36", alt: "Beit Alreef «بيت الريف» with two woven ornament tiles" },
      { key: "4-logofolio/asset-37", alt: "Little Climber: illustrated kids on a climbing frame above a cross-stitch band" },
      { key: "4-logofolio/asset-38", alt: "Oreo Geeks: a bespectacled cookie mascot badge" },
      { key: "4-logofolio/asset-39", alt: "Strings & Things script lockup with two balls of yarn" },
      { key: "4-logofolio/asset-40", alt: "Square-Kufic monogram built from interlocking rectangles" },
      { key: "4-logofolio/asset-41", alt: "Ornamental Kufic seal inside a floral cartouche" },
      { key: "4-logofolio/asset-42", alt: "jt ligature — Interaktive Technologien" },
      { key: "4-logofolio/asset-43", alt: "Rounded Arabic wordmark ending in a looped counter" },
      { key: "4-logofolio/asset-44", alt: "Ticketat «تيكيتات» bilingual wordmark" },
      { key: "4-logofolio/asset-45", alt: "Kutal United «كتل المتحدة» Kufic block mark" },
      { key: "4-logofolio/asset-46", alt: "Fluid stacked Arabic calligraphic mark" },
      { key: "4-logofolio/asset-47", alt: "xina wordmark with a dynamite device" },
      { key: "4-logofolio/asset-48", alt: "Moto Marker: a map pin holding a spark plug" },
      { key: "4-logofolio/asset-49", alt: "Tasreeb «تسريب» minimal Arabic wordmark" },
      { key: "4-logofolio/asset-50", alt: "Qwerty Lab with an isometric open cube" },
      { key: "4-logofolio/asset-52", alt: "Anasa «أناسة» — two illustrated faces, 'from the people, to the people'" },
      { key: "4-logofolio/asset-53", alt: "Benaa Engineering Consultancy «بناء للاستشارات الهندسية — لقواعد صلبة»" },
      { key: "4-logofolio/asset-54", alt: "Club 442 rotational ambigram" },
      { key: "4-logofolio/asset-55", alt: "Maastricht Consultancy Group building crest" },
      { key: "4-logofolio/asset-56", alt: "Abdullah Al-Sabt «عبد الله السبت» calligraphic mark, Business Consultant" },
    ],
  },

  /* --------------------------------- design · campaigns (single pieces) ---- */
  {
    slug: "condor-independence-day",
    title: "Independence Day 73",
    titleAr: "عيد الاستقلال 73",
    category: "design",
    collection: "campaigns",
    kind: "piece",
    type: "Social",
    client: "Condor",
    tier: "archive",
    scene: "dark",
    tagline: "Amman's landmarks lifted into the clouds behind a phone and the flag — «#عيدك_يا_وطني».",
    taglineAr: "معالم عمّان مرفوعة إلى الغيم خلف هاتف وعلم — «#عيدك_يا_وطني».",
    body: [],
    /* Pieces carry no case body in either language; the empty array is the
       shape the components expect, not a missing translation. */
    bodyAr: [],
    cover: { key: "2-social-media/independence-day-03", alt: "Independence Day 73 composite for Condor: two phones above the clouds with Amman landmarks and the Jordanian flag", placement: "hero" },
    media: [],
  },
  {
    slug: "unfpa-mariam",
    title: "«مرحبا! أنا مريم»",
    /* Already Arabic. The guillemets in `title` mark an Arabic run inside an
       English list; on an Arabic page they would be quoting nothing, so the
       Arabic title drops them. */
    titleAr: "مرحبا! أنا مريم",
    category: "design",
    collection: "campaigns",
    kind: "piece",
    type: "Social",
    client: "UNFPA · Sustainable Development Goals",
    tier: "archive",
    scene: "light",
    tagline: "An illustrated character teaser announcing Mariam's arrival on 11 October.",
    /* Levantine month name, as in the All That Pulse dates above. */
    taglineAr: "منشور تشويقي لشخصية مرسومة يعلن وصول مريم في 11 تشرين الأول.",
    body: [],
    bodyAr: [],
    cover: { key: "2-social-media/facebook-image", alt: "UNFPA teaser: an illustrated girl in scattered polaroid frames beside Arabic copy announcing her arrival on 11 October" },
    media: [],
  },
  {
    slug: "tedx-alain",
    title: "TEDxYouth@AlAin",
    /* Licensed event name — one string worldwide, Latin in every language. */
    titleAr: "TEDxYouth@AlAin",
    category: "design",
    collection: "campaigns",
    kind: "piece",
    type: "Event Poster",
    client: "TEDxYouth@AlAin",
    tier: "archive",
    scene: "light",
    tagline: "“Above & Beyond” — a swarm of red paper planes leaving one grey one behind.",
    /* The theme is set in English on the poster, so it stays English here. */
    taglineAr: "“Above & Beyond” — سربٌ من طائرات ورقية حمراء يترك واحدة رمادية خلفه.",
    body: [],
    bodyAr: [],
    cover: { key: "2-social-media/tedx-alain", alt: "TEDxYouth@AlAin poster: red paper planes flying above a single grey plane, under 'Above & Beyond'" },
    media: [],
  },
  {
    slug: "stickhouse-cupido",
    title: "Cupido",
    /* Product name, Latin on the pack and in both languages here. */
    titleAr: "Cupido",
    category: "design",
    collection: "campaigns",
    kind: "piece",
    type: "Product Launch",
    client: "Stickhouse",
    tier: "archive",
    scene: "light",
    tagline: "“Passion on a stick” — a winged strawberry ice pop over cartoon clouds.",
    /* Campaign line as printed, in English. */
    taglineAr: "“Passion on a stick” — مثلجات فراولة على عود بجناحين فوق غيوم كرتونية.",
    body: [],
    bodyAr: [],
    cover: { key: "2-social-media/cupido", alt: "Stickhouse Cupido launch: a bitten strawberry-and-vanilla ice pop with paper wings over hearts and clouds" },
    media: [],
  },
  {
    slug: "nea-labour-day",
    title: "A Happy Labor Day",
    /* The greeting itself, «كل عام و عمالنا بخير», is already the tagline; the
       title stays a title and is translated as one. */
    titleAr: "عيد عمّال سعيد",
    category: "design",
    collection: "campaigns",
    kind: "piece",
    type: "Social",
    client: "NEA",
    tier: "archive",
    scene: "dark",
    tagline: "«كل عام و عمالنا بخير» — a hard hat held against denim, in black and red.",
    taglineAr: "«كل عام و عمالنا بخير» — خوذة عمل مسنودة إلى الجينز، بالأسود والأحمر.",
    body: [],
    bodyAr: [],
    cover: { key: "2-social-media/nea-greetings", alt: "NEA Labour Day greeting: a worker holding a scuffed hard hat against denim, with bilingual red lettering" },
    media: [],
  },
  {
    slug: "jordan-tourism-madaba",
    title: "Church of St. John the Baptist",
    /* The church's established Arabic name, not a fresh translation. */
    titleAr: "كنيسة القديس يوحنا المعمدان",
    category: "design",
    collection: "campaigns",
    kind: "piece",
    type: "Cultural Poster",
    client: "Jordan Ministry of Tourism & Antiquities",
    tier: "archive",
    scene: "light",
    tagline: "Qur'anic calligraphy arching over the Madaba shrine, in English and Arabic.",
    taglineAr: "خطّ قرآني يتقوّس فوق مزار مادبا، بالإنجليزية والعربية.",
    body: [],
    bodyAr: [],
    cover: { key: "2-social-media/jordan-poster", alt: "Ministry of Tourism poster: the Church of St John the Baptist in Madaba under an arch of Arabic calligraphy" },
    media: [],
  },
  {
    slug: "d3-infographic",
    title: "Dubai Design District",
    titleAr: "حي دبي للتصميم",
    category: "design",
    collection: "campaigns",
    kind: "piece",
    type: "Infographic",
    client: "d3 — Dubai Design District",
    tier: "archive",
    scene: "dark",
    tagline: "A veiled figure drawn from the Dubai skyline, holding the district's numbers.",
    taglineAr: "شخصية محجّبة مرسومة من أفق دبي، تحمل أرقام الحي.",
    body: [],
    bodyAr: [],
    cover: { key: "2-social-media/prezlab", alt: "d3 infographic: a stylised veiled figure formed from the Dubai skyline, surrounded by Arabic statistics" },
    media: [],
  },
];

/* ----------------------------------------------------------------- lookups -- */

export const FEATURED: Project[] = PROJECTS.filter((p) => p.featured !== undefined).sort(
  (a, b) => (a.featured ?? 0) - (b.featured ?? 0),
);

export function projectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function projectsIn(category: CategorySlug): Project[] {
  return PROJECTS.filter((p) => p.category === category);
}

export function collectionsIn(category: CategorySlug): Collection[] {
  return COLLECTIONS.filter((c) => c.category === category);
}

export function projectsInCollection(collection: string): Project[] {
  return PROJECTS.filter((p) => p.collection === collection);
}

/** Cases only — pieces have no route of their own. */
export function casesIn(category: CategorySlug): Project[] {
  return PROJECTS.filter((p) => p.category === category && p.kind === "case");
}

export function hrefOf(p: Project): string {
  return `/${p.category}/${p.slug}`;
}

/** Next case within the same category, wrapping. */
export function nextProject(slug: string): Project {
  const p = projectBySlug(slug);
  const pool = casesIn(p?.category ?? "art");
  const i = pool.findIndex((x) => x.slug === slug);
  if (i === -1) return pool[0];
  return pool[(i + 1) % pool.length];
}
