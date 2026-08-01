# Olha Lazarieva — olhalazarieva.com — Reverse-Engineered Design & Interaction Specification

**Stack observed in bundle:** React SPA (CRA build: `main.f8e20006.js` 1.64 MB, `main.cbce85ef.css` 87 KB), react-router, **GSAP** (+ ScrollTrigger, ScrollToPlugin, quickTo), **framer-motion** (page transitions), **Lenis** smooth scroll, **three.js via react-three-fiber + drei** (loader + projects gallery), **matter-js** (physics text). Awards: Awwwards **SOTD Oct 02, 2025** + Developer Award, Portfolio Honors Sep 2025, CSS Design Awards, FWA, Muzli; process documented in a Codrops article (Dec 2025) by the author.

---

## 1. Identity & Tone
- Positioning: "Olha Lazarieva · Creative Designer" — meta description: "I'm an experienced web and UX/UI designer who crafts memorable web experiences for brands of all sizes."
- Voice: lowercase headings ("about me", "recent works", "services", "awards"), mono-font annotations with code punctuation: `/ ART DIRECTION`, `// development`, `dsgn/4`, `( Germany )`, `00-5`. Friendly, confident, lightly playful ("It seems like you are very curious about design :)").
- Concept (per Codrops writeup): "lightness and playfulness," black-and-white visual language "almost like a chessboard" — light editorial sections alternating with dark immersive 3D zones.
- Location identity: Kyiv, Ukraine — live Kyiv clock (`Europe/Kyiv`, updated every 1 s, "kyiv, Ukraine: (GMT+3) HH:MM") appears in header menu and footer.
- Personal statement rendered as physics text: "DESIGN IS NOT JUST DECORATION, BUT A TOOL FOR INFLUENCE AND GROWTH."

## 2. Layout Architecture
**Home (single scroll, section IDs used as anchor nav):**
1. Loader (fullscreen, own 3D scene) → 2. Hero (`#`) → 3. About (`.about`, 670dvh scroll story, "dsgn/2") → 4. Physics statement canvas (dark) → 5. Recent Works (`#works`, dark 3D room gallery) → 6. Services (`#services`, "dsgn/4", accordion) → 7. Awards ("dsgn/5") → 8. Contact form (`#connect`) → 9. Footer (`#footer`).
- Sections carry index chips (`dsgn/2`, `dsgn/4`, `dsgn/5`) beside their titles — a numbered-chapter motif.
- Dark sections wrapped in `.dark-zone` — drives automatic header color inversion (see §5).
**Other routes:** 6 case pages (`/max-milkin`, `/raine`, `/press-play`, `/alex-monroe`, `/outside`, `/fashion-week`), `/sent` (form thank-you), `/easter-egg` (secret), `*` 404.
- Container: `.container` max-width with `padding:0 15px` under 1100px; desktop paddings in rem units.

## 3. Typography System
- **Sofia Sans Condensed** — Bold 700 (`font-display:block`) + SemiBold 600; self-hosted woff2. All display type: uppercase, `line-height:99%`, negative tracking.
- **Spline Sans Mono** — Light 300 + Regular 400, self-hosted. All UI/meta/body: links, labels, numbers, form fields; uppercase with `letter-spacing:1rem` on links.
- **Root sizing trick:** `html{font-size:.0520834vw}` → **1rem ≈ 1px at 1920 px viewport**; entire desktop layout scales proportionally with viewport width. Below 1100px most values switch to fixed px.
- Scale: `.title` = 146rem / 700 / letter-spacing −8% / lh 99% (hero + section titles). Loader counter 26rem/700 (18px mobile). Links 24rem mono 300. Bracket glyphs 20rem. Physics canvas text drawn at weight **900**, `max(60, 0.12·height)` px.
- Physics-text color pairs: white `#ffffff` vs gray `#a9a9a9` alternating per line for emphasis.

## 4. Color System
- Tokens: `--bg-color:#f7f7f7` (paper), `--text-color:#101010` (ink), `--text-gray-color:#908c8c`, `--text-gray-second-color:#aaa`, `--white:#fff`.
- Dark zones: `#101010` canvas/section backgrounds; services resting card `#f5f5f5`; underline hover `#efefef` on dark.
- No accent hue anywhere — hierarchy is done entirely with value (black/white/two grays), scale, and motion.

## 5. Navigation & Menu
- Fixed header: logo "olha lazarieva" (lowercase, left), nav links about me / works / services / contact rendered with the bracket-link component (§8).
- Anchor navigation: GSAP ScrollTo, `duration:.8, ease:"power3.out"`, offset by header height; cross-route anchors stored in `sessionStorage.pendingAnchor`, replayed after navigation (50 ms delay).
- **Auto color inversion:** ScrollTriggers on every `.dark-zone` (`start:"top 5%", end:"bottom top"`) tween header logo/burger `color` to `#fff` on enter, `#000` on leave, `duration:.3`; re-armed via a custom `darkzones-ready` window event each route mount.
- Mobile (<768): burger → `burger-active` menu with socials (behance, linkedin, instagram, telegram, facebook), phone, mail, Kyiv clock, "reserved" line.

## 6. Loader
- Fullscreen fixed `z-index:100000`, own R3F canvas, bg `#f7f7f7`, camera `[0,0,6]` fov 50.
- Two transparent **spheres with text-textures** (`/img/texture.png`, `/img/texture-services.png`, custom premultiplied-alpha ShaderMaterial with `discard` below alpha 0.05) spinning at −0.3 and −0.5 rad/s; third element bobbing on sine idle.
- Entrance: spheres rise from y −8 → +0.18 / −0.18, `duration:2.5/2, delay:1, ease:"power4.out"` (overlapped `-=2`).
- Desktop-only mouse-parallax camera: target = cursor·0.1, lerped at 0.05/frame, `lookAt(0,0,0)` — "soft cinematic parallax before content appears."
- Counter: GSAP-tweened value rendered "NN%", Sofia 26rem, bottom-center; fades out `.3s` at completion.
- Exit: spheres drop to y −10 (`1.2s power4.in`, staggered `-=1.1`), sections/header fade to interactive, then hero letter animation fires. Lenis is stopped during load.

## 7. Scroll Behavior & Choreography
- **Desktop (≥1100):** Lenis smooth scroll on window; `html{overflow:hidden}` + custom scroller. **Mobile (<1100):** native scrolling inside `.scroll-container` (100dvh, overflow-y auto); every ScrollTrigger conditionally sets `scroller: ".scroll-container"`.
- **Hero:** letters of "creative designer" rise `y:-120%→0`, `duration:1.7, ease:"power4.inOut", stagger:{each:.03, from:"center"}`; **odometer digit columns** (stacked 0–9 spans inside the headline) roll to their target numbers at delays 2–3.2 s, `power4.out`, some rolling twice (y 300%→600%) — reads as a live counter settling. Portrait reveals by clip-path polygon + scale→1 (`2.5s power4.out, delay 1.6`); meta blocks fade at delay 1.5.
- **Section titles (`.animation-title`):** JS splits words→letter spans; `fromTo(y:"-120%"→0, duration:1, ease:"power3.out", stagger:{each:.05, from:"center"})` bound to a **scrubbed** trigger `start:"top 100%", end:"bottom 30%", scrub:1` — titles assemble/disassemble with scroll direction.
- **About (670dvh):** long scrub narrative; line-level spans rise with `rotate→0, stagger:.2` applied to the **reversed** array (bottom line first), `power2.out`; images de-mask via `clipPath:"polygon(0 0,100% 0,100% 100%,0 100%)"` + scale→1; segments staged at `start:"top -150%" … "top -300%"` with scrub 1–2.
- **Physics statement:** matter-js engine (`positionIterations:8, velocityIterations:6`), canvas bg `#101010`, `gravity.y=3`, pixelRatio ≤2. Each character is a measured rectangle body (`restitution:.1, friction:.01, frictionAir:.01, density:5e-4`), initially static in composed lines, then released to **fall and pile** on an invisible floor (walls at both edges). Chars are canvas-drawn in Sofia 900. (Trigger on scroll into view — inferred.)
- **Recent Works (the signature):** R3F canvas, bg `#101010`, camera `[0,0,1.5]` fov 45, drei Environment preset "night", exposure 0.92. A Blender-modeled **room (`final-scene.glb`) with baked lighting/AO** remapped to emissive materials. Choreography: scene fog `#101010` animates near/far `0.01/2.7 → 2.5/3` (`scrub:2` over `top top → +=200%`) so the room **materializes out of darkness**; the whole group rotates `rotation.x 1.5 → 0` (`scrub:2`, `top 40% → +=200%`) — the room tips upright as you scroll. A cone "light-beam" mesh (additive blending, `beam_linear_1024x2048.png`, opacity .1) fakes volumetric light. Perf: `frameloop` toggles demand↔always via ScrollTrigger so the GPU idles off-screen.
- **Services reveal:** blocks fade in `opacity→1, duration:1.5, stagger:.1` at `start:"top 20%"`.
- **Footer:** elements fade with heavy lag (`scrub:5`) then timed fades (`delay:.8, duration:1.5`).

## 8. Hover / Cursor / Drag Micro-interactions
- **Bracket link** (`.link`): mono uppercase label flanked by `[` `]` pseudo-elements; on hover brackets slide inward (`left/right 12rem → 0`), `.5s cubic-bezier(0.11,0.82,0.39,0.92)` (`--transition-main` — the house CSS ease).
- **Underline swap** (`.link-line`): resting underline `scaleX(1)` origin-left; hover: old line exits right (`scaleX(0)`, `.3s`) while a second line enters from left (`.8s`) — classic double-line wipe, house ease. Footer variant (`.footer-line-animation`) draws in from left on hover, 3rem thick.
- **Cursor-follow tooltips** (recurring device, all GSAP `quickTo`/`to` follows):
  - Gallery "Swipe" pill: fixed black pill, follows at cursor +16px (`quickTo, .5s power3.out`), reveals via `clipPath inset(0 100% 0 0) → inset(0 0 0 0)` (`.5s, delay .2, power3.out`), exits wiping the other direction with `power3.in`.
  - Email "Copied" tooltip: follows at +40px x (`.4s power2.out`), same clip-path wipe.
  - Case-page label tooltip: follows at +40px (`.8s power3.out`); on label change the text **rolls**: out `yPercent:-100, .18s power2.in` → swap → in from `+100`, `.22s power2.out`.
- **Drag gallery:** invisible hit-plane sets `cursor:grab/grabbing`; pointer/touch delta beyond **±40px** on release advances/rewinds one slide; slides crossfade by per-frame opacity lerp `+= .15·(target−current)`.
- **Awards rows:** hover (with enter-timer debounce) shows a floating `awards-preview` image near cursor; on mobile, click smooth-centers the row (`scrollIntoView inline:center`).
- **Services accordion (desktop):** mouseenter expands hovered card 384rem→730rem while siblings compress to 300rem (flex width tween); number fades, `// title` variant appears with image + service list.

## 9. Gallery / Project List
- 6 slides mapped to routes: art images → `/max-milkin`, `/fashion-week`, `/press-play`, `/raine`, `/alex-monroe`, `/outside`; rendered on a 0.813×0.47 plane at z −0.72 — the **screen inside the 3D room**.
- Under the canvas: a "view case" bracket-link whose target updates with the active slide; it fades in via scrubbed trigger `top -100% → bottom 100%`. Mobile shows a "Swipe slider" hint instead of the cursor pill.

## 10. Project Detail Page Anatomy (shared `EU` template)
Order: back button (`.case-back`, fades in) → full-bleed hero `.case-image` (clip-path polygon un-mask `1.7s power4.inOut`; inner `img` same, `delay:.3` + scale→1 — double-mask parallax) → `.case-title` → meta row with labels **"CHALANGE / SERVICE / INDUSTRY / YEAR"** (sic) each with a small arrow SVG → **barcode block**: country in parentheses ("( Germany )", "( usa )", "( around the world )"…) + barcode image → description columns (`OVERVIEW`, `SOLUTION` label/text) → numbered showcase sections `case-dsgn3…case-dsgn7` (screens, parallax backgrounds `yPercent −15→+15` scrubbed, optional video e.g. `raine/website.mp4`) → word-split paragraph (`.word__inner yPercent −120→0, stagger .2`, scrub `top 100%→top 30%`) → dark-title color activation on enter (`case-dark-title-active`) → `.animated-img` clip-path reveals (`1.7s power3.inOut`, `top 80%→top 0%`) → "MORE WORKS" cross-links → "visit website" link. ScrollTrigger.refresh on fonts.ready and per-image load.

## 11. Page Transitions
- framer-motion `AnimatePresence` keyed by `location.pathname`. Every page: content `opacity 0→1` with `delay:.8`; simultaneously a fixed full-screen `#101010` panel (`.slide-page-transition`, z 100000000) sweeps `y:"-100%" → "100%"`, `duration:1.3, ease:[.79,.08,.35,.96]` — a vertical dark wipe passing over the incoming page. Exit: `opacity→0`.

## 12. Mobile Adaptations (breakpoints: **1100** primary, 768, 620, 500, 430, 380)
- <1100: rem-scaling abandoned for px; scroll moves into `.scroll-container`; Lenis and 3D loader side-scene extras dropped (`window.innerWidth>1100` guards); cursor tooltips replaced by static hints; DPR capped at 2.
- <768: burger menu; services become tap-to-expand vertical accordion (`max-height 55px→1000px`); hero title stacks centered (`hero-title-after` class swap at 1.5 s); physics letter-spacing/threshold constants change (spacing factor 0.4 → 0.05).
- Viewport meta disables user zoom (`maximum-scale=1, user-scalable=no`) — accessibility liability; a rebuild should not copy this.

## 13. Reduced Motion
- Only framer-motion's built-in `prefers-reduced-motion` listener exists (affects the route transitions). GSAP choreography, matter-js, and the WebGL scenes have **no reduced-motion branch** (gap — a rebuild should gate scrub choreography, physics drop, and camera parallax behind the media query).

## 14. Signature Moves (10 reusable patterns)
1. **Odometer hero** — digit rails rolling inside a 146rem condensed headline, settling with `power4.out` at cascading delays.
2. **Center-out letter assembly** — split-to-letters, `y:-120%→0`, stagger `.05 from:"center"`, scrubbed so titles build and unbuild with scroll.
3. **Fog-reveal 3D room** — baked-Blender room emerging via animated scene fog + group `rotation.x 1.5→0`, both `scrub:2`; screen-in-a-room as project slider.
4. **Clip-path pill tooltips that follow the cursor** — `quickTo` follow + `inset()` wipe in/out; text swaps via vertical roll.
5. **Double-mask image reveal** — container and inner image both clip-path polygon + scale, inner delayed `.3s`, `1.7s power4.inOut`.
6. **Bracket links** `[ label ]` — brackets slide inward on hover on the house ease `cubic-bezier(0.11,0.82,0.39,0.92)`.
7. **Two-line underline swap** — exit `.3s` right, enter `.8s` left, same ease.
8. **Physics manifesto** — per-character matter-js bodies of a 900-weight statement collapsing into a pile on `#101010`.
9. **Dark-zone aware chrome** — header auto-inverts color via per-zone ScrollTriggers + `darkzones-ready` event.
10. **Dark vertical wipe route change** (`1.3s`, `[.79,.08,.35,.96]`) + code-flavored editorial labels (`dsgn/5`, `00-1`, `( country )`, `//`) and barcode-stamped case metadata.

**Motion vocabulary summary:** GSAP eases almost exclusively `power3.out` / `power4.out` (entrances), `power4.inOut` (masks), `power2.out` (text), `power4.in` (exits); durations cluster at .5 / .8 / 1 / 1.3 / 1.5 / 1.7 / 2 / 2.5 s; scrub values 1–2 (footer 5); CSS ease always `cubic-bezier(0.11,0.82,0.39,0.92)`.

Sources: [Awwwards SOTD page](https://www.awwwards.com/sites/olha-lazarieva), [Awwwards profile](https://www.awwwards.com/OlhaDesign_0304/), [CSS Design Awards](https://www.cssdesignawards.com/sites/olha-lazarieva-portfolio/48057/), [Codrops process article](https://tympanus.net/codrops/2025/12/02/two-portfolios-one-process-where-design-motion-and-code-come-together/), plus direct analysis of `main.cbce85ef.css` and `main.f8e20006.js` from olhalazarieva.com.