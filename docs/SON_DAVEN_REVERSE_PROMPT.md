# Son Daven (sondaven.com) — Reverse-Engineered Design & Interaction Specification

**Source basis:** live HTML, `sondaven-dev.webflow.shared.*.min.css`, and the full custom animation bundle (`assets.slater.app/slater/18883/55210.js`, ~81KB, deobfuscated). All numeric values below are read directly from code unless marked (inferred). Awwwards SOTD June 5, 2026 ([Awwwards](https://www.awwwards.com/sites/son-daven), [CSSDA](https://www.cssdesignawards.com/sites/son-daven/49788/)).

## 1. Identity & Tone
- Subject: a design resort hotel / investment property in Yaremche, Ukrainian Carpathians ("Hutsul culture meets contemporary architecture"). Bilingual EN/UA (`hreflang` alternates, `/en` and `/ua`).
- Copy voice: poetic, first-person landscape ("I am a valley of peace", "where the mountains speak") mixed with hard investment numbers (10% guaranteed return, ~7yr payback). Sentence-case headings with intentional word-collision typesetting ("wherethemountains Speak").
- Aesthetic: warm analog-editorial — dark umber, hay-gold, paper white — over a **WebGL "woven line" halftone** treatment applied to all scene imagery (see §7). Even an ASCII-art console easter egg is present.
- Stack: Webflow + Slater custom JS. jQuery 3.5.1, GSAP 3.13 (ScrollTrigger, CustomEase, SplitText) + Flip 3.14.1, Lenis 1.3.15, Barba.js core, Swiper 11, Finsweet cookie consent, GTM.

## 2. Global Motion Tokens (verbatim from JS)
```
durS = 0.4s   durM = 0.8s   durL = 1.2s   stagger = 0.1   delayReveal = 0.2
breakPoint = 992px  (single JS breakpoint; CSS adds 767px / 479px)
CustomEase "InOut" = cubic-bezier(0.76, 0, 0.24, 1)   — structural moves, dither wipes
CustomEase "Out"   = cubic-bezier(0.25, 1, 0.5, 1)    — reveals
CustomEase "In"    = cubic-bezier(0.5, 0, 0.75, 0)    — hides
CustomEase "Ease"  = cubic-bezier(0.25, 0.1, 0.25, 1) — sliders, snap
CustomEase "Write" = cubic-bezier(0.333, 0, 0.667, 1) — (used for hand-written/draw-on effects, inferred)
Lenis: duration 1.2, smoothWheel, touchMultiplier 2, easing 1.001−2^(−10t); nested scroll areas get their own Lenis at duration 0.6 via [data-lenis-scroll]
```

## 3. Typography System
- **Display:** `KTF Metro Roman` (OTF, self-hosted via Webflow CDN) → `--_fonts---font-display`, fallback Times New Roman. **Body:** `KTF Metro Blueline` (an inline/"blueline" cut of the same face) → `--_fonts---font-body`, fallback Arial.
- Fluid scale built as `calc(Nrem / var(--_special-units---scale-ratio))` — px-designed values rescaled to viewport:
  - H1: 144 desktop / 96 mobile, line-height **83.333%**, letter-spacing **−0.064em** (all headings share −0.064em)
  - H2: 96/48 (lh 91.7–100%) · H3: 72/40 (lh 88.9%) · H4: 56/40 · H5: 40/24 · H6: 24
  - P1: 32/24, letter-spacing **+0.08em**, lh 100–116.7% · P2 smaller, lh 116.7%
- Pattern: enormous negative-tracked serif-flavored display against widely-tracked small body caps (inferred from +0.08em body tracking).

## 4. Color System (CSS custom properties, 3-theme model)
- Tokens are theme-scoped pairs `--_colors---base-0--100` (background) and `--_colors---base-1000--100` (foreground), with 50% and 10% alpha steps:
  - **Dark theme** (`theme_on-dark`): bg `#2c2824` (warm near-black), fg `white` / `#fff9` / `#fff3`
  - **Light theme** (`theme_on-light`): bg white-ish, fg `#2c2824` / `#2c282480` / `#2c28241a`
  - **Color theme** (`theme_on-color`): hay-gold `#a89474` (+ 50/10 alphas) — used for one accent section
- Functional: alert `#ffa800`, error `#e23d3d`, success `#1ba64b`.
- **Theme switching is scroll-driven, per-element:** every `[theme]` element (header, cursor tips, etc.) gets ScrollTriggers against each `[bg="dark"|"light"|"color"]` section; when the section crosses the element's own vertical midpoint (`start: top top+=(elTop+elHeight/2)`), the element swaps `theme_on-dark`/`theme_on-light` classes. Colors crossfade via CSS transition (inferred). The WebGL scenes read the same two tokens as shader uniforms, so canvas art re-themes with the page.

## 5. Layout Architecture — Homepage (single long cinematic page, section ids in order)
`#hero → #prolog → #about → #seasons → #location → #benefits → #apartments → #factoids/#finance → #commissioning → #developer → #gallery → #news/#blog → #faq → #cta → footer`
Each `<section>` declares `bg-light`/dark and theme class; some add `clip` (overflow clipping for parallax). Other pages: apartment detail pages (`[next-nav]` next-entity cards), blog articles (dark & light scene variants exist: `initSceneArticleDark/Light`), 404 (`initSceneError`). Sub-pages are anchored back to home sections: nav anchor clicks on subpages store `scrollTo` in sessionStorage, `barba.go("/en")`, then Lenis-scroll to the anchor after transition (`initAnchorNavigation`/`handleAnchorOnEnter`).

## 6. Loader
- First visit (`sessionStorage.hasVisited` gate): full choreography `animatePreloaederIntro`; return visits get `animatePreloaederShort` (instant hide, wait for assets, dither-out).
- Sequence: scroll locked → dark theme forced → intro paragraph & container reveal → scene fades in (opacity, durL) with logo rising (yPercent 25→0) → timeline **pauses** while `Promise.all([framesPromise, sceneManager.ready(), document.fonts.ready])` resolves, driving a **live percent counter** `[data-preloader-percent]` 0→100% from scene-asset progress → text hides → bg fades (durM) → **dither wipe out** → logo docks into the header via **GSAP Flip** (`Flip.from(state, {duration: 1.5*durL, ease: "InOut"})`) while hero video settles `scale 1.5→1` over `2*durL` — the loader logo literally becomes the nav logo.

## 7. Signature Rendering: WebGL "line-raster" scenes (the site's visual DNA)
- `createCanvasInstance` compiles a custom fragment shader: image/video is sampled on a **100×100 (configurable up to 200×150) cell grid**; each cell draws a **vertical bar whose width maps to darkness** (`lineWidth = (1−brightness)·(maxW−minW)+minW`), with gamma/blackPoint/whitePoint/threshold controls, edge-discard around transparent pixels, DPR cap 1.5, 60fps cap, `powerPreference: high-performance`. Bg/fill colors are pulled live from the theme tokens.
- 13 named scenes: `intro-over`, `intro-bg`, `prolog`, `about`, `seasons`, `benefits-intro`, `benefits-outro`, `fin`, `dev-over`, `dev-bg`, `factoid`, `faq`, `footer`, plus article/error variants. Each scene composites positioned layers (e.g. hero: mountain AVIF at y 40% h 60%, hay bale at 56%/66%, tree video 43.5% wide, sheep video with 200×150 grid). Mobile skips video layers (`skip: !desktop`).
- A global `SceneManager` tracks per-scene load for the preloader percent, and destroys/rebuilds all scenes on every Barba navigation.
- **Day/night environment:** `hour >= 7 && < 24` selects light vs dark hero frame sets (`assets.sondaven.com/hero-video/` vs `hero-video-dark/`) and toggles hero classes — visitors at night see a night mountain.

## 8. Scroll Behavior & Choreography
- **Hero scrub sequence (desktop only):** 120 preloaded WebP frames (`000.webp`–`119.webp`) drawn cover-fit to canvas, scrubbed `scrub: 0.25` from `top top` to `75% bottom` of `.hero-scroll-area`; simultaneously the hero scales to 0.5 + yPercent 12, then a second timeline (70%→100%) shrinks the wrapper to scale 0.3 and fades it — the mountain recedes like a title card.
- **Soft section snapping:** on ≥992px, 40ms after scroll settles, the `[data-snap]` section covering >50% of viewport is Lenis-scrolled into place (`duration: durL`, ease "Ease"). Chapter feel without hard CSS snap.
- **Text reveals** (once, `start: "top bottom"`): headings SplitText **words** entering from scattered offsets `wrap([-150,75,-75,150])` + scale 0 + fade, `stagger {each: 0.025, from: "random"}`, ease Out, durL — a "confetti assemble" effect; paragraphs SplitText **lines** yPercent 250→0 stagger 0.05; containers y 100%→0; rules/lines wipe via `clip-path inset()` L→R.
- **Scroll-scrubbed text highlight:** `[data-highlight-text]` chars fade 0.1→1 opacity, stagger 0.1, scrub between `top 75%`/`bottom 50%`.
- **Parallax vocabulary:** `parallax="img"` ±20% y inside masked wrapper; `img-out` −10→+30%; `ctn-down`/`ctn-up` ±10% (mobile opt-out via `mob="false"`); `parallax="h1"` slides heading children horizontally in opposite directions `wrap([5,-1,-5])→([-5,1,5])` with `scrub: 1` — the collided-words H1 shears apart on scroll.
- **Benefits horizontal chapter (≥992):** section title scales 0→1 scrubbed; then a pinned-by-height container drives `xPercent: -100` on a card list; each card counter-animates via `containerAnimation` triggers (`left 120%`→`right -20%`) with randomized rotation ±5–10°, x ±20–30%, alternating y — cards tumble past like thrown photographs.
- **Footer reveal (≥992):** footer content scales 2→1 and its bg 0.75→1 (transformOrigin `center 10%`) scrubbed across the footer — a camera pull-back landing.
- **About image:** scales 1→1.25 from bottom origin while scrolling through (masked zoom).
- **Header:** transparent until 1000px scroll (bg fades in durS), hides on scroll-down / returns on scroll-up (yPercent −100/0, durM "Out"), ignores deltas <40px, force-shows within 160px of page bottom.
- Ambient videos play/pause on viewport enter/leave (`[data-video="playpause"]`).

## 9. Hover / Cursor / Drag Micro-interactions
- **Magnetic buttons** (≥992): `[data-magnetic-strength]` (default 25) translate in em toward cursor (`power4.out`, 1.6s), inner targets follow at their own strength (2s); release snaps back with `elastic.out(1, 0.3)`.
- **Floating cursor tips:** `[floating-tip-btn]` hover spawns a pill (`floating-tip="drag"` = "drag" hint on sliders) at cursor +1.388rem offset; enters at scale 2 with `clip-path inset(0% 50% 0% 50% round u-24)` unfolding to full (durM "Out"), trails the mouse with `power3` 1.2s lag, exits scale 0.5/fade (durS "In"). Hidden when a news slider has ≤2 items.
- **Marquee:** infinite 24s linear xPercent loop whose `timeScale` is modulated by scroll velocity (`1 + 0.01·velocity`), pausing offscreen.
- **Nav/menu item hovers:** dedicated `initNavItemHover`/`initMenuItemHover` label-swap animations (duplicated text layers translating on hover — inferred from paired "Menu Menu / Close Close / Aerotour Aerotour" markup).
- **Ambient sound toggle:** `[data-sound]` control with an animated bar/equalizer list (children animated per item), toggling scene audio (inferred).

## 10. Menu, Modals, Galleries
- **Menu modal:** opens via CSS-variable mask sweep — `--mask-y: 200%→0%` with `--mask-size: 100% 400%` over `1.5*durL` "Out" (a soft gradient-mask curtain, not a slide); header forced dark; desktop burger lines rotate ±45° with y-offsets (durM "InOut"); mobile 3-line burger plays a two-step timeline (translate ±15% + center scaleX 0, then rotate ±45°); menu headlines/CTAs reveal at +0.4s via the shared text system; scroll locked (scrollbar-width compensated). Close reverses with delay 0.4.
- **Hero image slider (custom, not Swiper):** direction-aware `clip-path` wipes — next slide reveals from `inset(0% 0% 0% 100%)` (or mirrored for prev) to full while incoming image settles scale 1.5→1 and outgoing zooms 1→1.5, durL ease "Ease"; z-index shuffle; `current/total` **01-padded counters**; pagination hidden for single slides. `initIndexCounter` auto-numbers any `[index-w]` list "01, 02, …".
- **Drag galleries:** Swiper 11 `freeMode` with momentum + bounce, `slidesPerView: "auto"`, `grabCursor`, mousewheel `forceToAxis`, speed 800 — used for news/gallery strips with the "drag" floating tip.
- **Seasons summer/winter switcher:** two overlapping shader videos; tab clicks tween the *shader uniforms* (`blackPoint`/`whitePoint`, durL) so one video's line-raster dissolves to nothing while the other develops — a photographic-development crossfade unique to this pipeline.
- Apartments: 6 CMS types (Studio, Deluxe, Superior, Suite, Family, Penthouse) in a slider; accordion FAQ; load-more lists; tabs with animated highlight underline recalculated on resize.

## 11. Page Transitions (Barba, named "dither")
- Leave: save per-path scroll position → **dither wipe in**: a fixed `.transition` layer of **20×12 `.transition_cell`s scaling scaleX 0→1, stagger 0.03 `from: "end"` on the grid** (durS "InOut") + overlay fade (durL) → kill all ScrollTriggers, destroy scene manager, remove container.
- Enter: restore scroll (popstate restores saved position; forward nav goes to 0, `immediate`), re-run all init functions + scenes, `ScrollTrigger.refresh()`, dither wipe out (reverse stagger), `Webflow.destroy()/ready()` re-bind. The same dither serves loader-out and transitions — one wipe language everywhere.

## 12. Mobile Adaptations (≤991px)
Disabled: frame-scrub hero (static `[data-hero-img]`, still day/night-swapped), snap scrolling, magnetic, floating tips, map-pin proximity, benefits horizontal scroll, footer scale reveal, scene video layers (images only), most canvas scenes (`seasons` returns early). Kept: dither transitions, SplitText reveals, parallax (unless `mob="false"`), theme switching, accordions/sliders. Hero canvas grid density and scene layer sizes drop (e.g. hero-over density 33.33 desktop vs 66.66 mobile). CSS breakpoints: 991 / 767 / 479.

## 13. Reduced Motion
No `prefers-reduced-motion` handling exists in the custom bundle — an accessibility gap to fix in any rebuild: gate Lenis, scrub scenes, and SplitText reveals behind the media query and fall back to opacity-only.

## 14. Signature Moves (10 reusable patterns)
1. **WebGL line-raster halftone scenes** — media re-rendered as theme-colored vertical-bar weave; uniforms animatable (the summer/winter uniform-crossfade).
2. **20×12 dither-cell wipe** as the single transition language for loader, Barba navigation, and reveals (stagger 0.03 from grid end, ease 0.76,0,0.24,1).
3. **Flip-docking loader logo** with real asset-progress percent tied to scene/frames/fonts promises.
4. **Scroll-scrubbed 120-frame canvas hero** that then scales away (0.5→0.3) like a receding title card, with **time-of-day frame sets**.
5. **Scroll-position theme engine** — per-element ScrollTriggers flipping dark/light/color classes at the element's own midline, with shaders reading the same tokens.
6. **Word-confetti headline reveal** (random-stagger SplitText words from wrapped offsets ±75/±150%, scale 0).
7. **Soft Lenis snap** — debounced scrollTo of the dominant section instead of CSS snap.
8. **Counter-scrubbed horizontal card tumble** (containerAnimation + per-card randomized rotation/offsets).
9. **Cursor-trailing "drag" tips** unfolding from a center clip-path pill with laggy power3 follow.
10. **Direction-aware clip-path slider** with 1.5× zoom exchange and 01-padded index counters.

Sources: [Awwwards — Son Daven SOTD](https://www.awwwards.com/sites/son-daven) · [CSS Design Awards — Son Daven](https://www.cssdesignawards.com/sites/son-daven/49788/) · [sondaven.com/en](https://sondaven.com/en)