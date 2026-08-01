# Ciao-Style Motion Architecture Inventory (portable infrastructure, not visuals)

Source project: `/Users/salehalghwairi/dev/ciao-style` — Next.js 16 / React 19 / TS strict / GSAP+ScrollTrigger / Lenis 1.3 / three.js. All paths below are relative to that root.

## 1. File-by-file map of portable infrastructure

### `src/motion/` (the core — none of it imports React)
- `lenis.ts` — Lenis singleton, the ONLY scroll authority. Exports `initLenis`, `getLenis`, `destroyLenis`, `scrollToSection`, `cubicOut`, `SECTION_SCROLL_SECONDS`, `setScrollInterceptor` (pre-Lenis `virtualScroll` hook), `createLenisScrollAdapter` (stop/start with capture-phase non-passive preventDefault lock).
- `master-timeline.ts` — ONE scrubbed GSAP timeline over the whole page (`trigger: body, start: 0, end: "max", scrub: true`) tweening only plain number state objects (camera/carousel/light/tint) that the RAF loop consumes. Exports `buildMasterTimeline`, `refreshMasterSpans`, `getMasterProgress`, `destroyMasterTimeline`, `STAGE_TARGETS` (data table — replace per project).
- `timeline-math.ts` — pure, DOM-free `computeStageSpans(tops, scrollableHeight)`: normalized non-overlapping monotonic spans (stage i's tween spans section i-1 top → section i top). Unit-tested (`timeline-math.test.ts`).
- `width-resize.ts` — shared debounced (250 ms) width-only resize bus; runs all subscribers then ONE `ScrollTrigger.refresh()`. Height-only resizes (mobile URL bar) never fire. Exports `onWidthResize(listener) → unsubscribe`.
- `dom-fx.ts` — per-section DOM-only ScrollTriggers: stage probes (`top center / bottom center` writes `appStore.stage`), `[data-fade]` container fades, `[data-reveal="chars"|"lines"]` masked text reveals, scrubbed hero-chrome fades, section-toggled fixed layers — all with `toggleActions: "play reverse play reverse"`. Exports `initDomFx`.
- `split-text.ts` — in-house SplitText (no GSAP Club dependency): `splitChars`, `splitLines`, `SplitResult { targets, revert() }`. A11y: sr-only clone sibling (`data-split-sr`) + `aria-hidden` animation wrapper; call only after `document.fonts.ready`; re-split on width resize.
- `loader-math.ts` — pure loader gating: `displayedPercent(real, slowFloor, prev)` (monotonic, capped 99), `loaderShouldExit(gate)`, constants `LOADER_MIN_DISPLAY_MS`, `LOADER_VIDEO_FALLBACK_MS`, `SLOW_FLOOR_TARGET/SECONDS`. Unit-tested.
- `loader-state.ts` — dependency-light cross-module stores: `loaderMediaStore` (videoEnded/fallbackFired), `introPhaseStore` ("loading"→"exiting"→"done"), idempotent `fireVideoFallback`/`markVideoEnded`.
- `intro.ts` — loader gate + exit timeline + scripted intro. Exports `armLoaderIntro(ctx)`. Hard scroll lock (`lenis.stop()` + capture-phase preventDefault + `overflow:hidden`), `history.scrollRestoration = "manual"`, deep-link hash honored only after unlock. Intro tweens additive offset objects (`introOffset`, `introState`) so it composes with the master timeline instead of fighting it.
- `section-pager.ts` — wheel/swipe section pager as a Lenis `virtualScroll` interceptor. Pure unit-tested gates `createWheelPagerGate` (momentum-tail disarm: re-arm on 150 ms silence or rising delta) and `createSwipePagerGate` (axis lock at 6 px, 24 px commit threshold, one page per gesture); `initSectionPager`/`destroySectionPager`; safety timer so a replaced `scrollTo` never leaves the pager locked.
- `variant-fx.ts` — store-derived theme change pipeline: GSAP tweens CSS vars (`--taste-primary/secondary`) and WebGL tint rgb in lockstep (0.6 s), `killTweensOf` retargeting, first application instant.

### `src/lib/` + `src/hooks/`
- `lib/store.ts` — tiny replaying external store (`createStore`: `subscribe` immediately replays current value) + `patchState`; directly `useSyncExternalStore`-compatible. The keystone of the whole React↔vanilla bridge.
- `hooks/useAppState.ts` / `hooks/useWebGLSupport.ts` — `useSyncExternalStore` wrappers with a pristine server snapshot (hydration-safe; bootstrap mutates only from effects).
- `lib/sound.ts` — opt-in WebAudio blip engine: persisted "armed" state that never auto-starts before a user gesture; every call silently no-ops when disabled; `MENU_SUPPRESS_MS` window kills spurious transition blips during long programmatic scrolls.
- `input/unified-input.ts` — one intent stream for drag/wheel/keyboard/raycast with pure unit-tested helpers (`averageVelocity` over trailing 100 ms, wheel gate ±1 step per 250 ms with momentum-tail rejection, 2 px axis lock, enable-window hysteresis 150 ms) and a `ScrollAdapter` interface so the scroll authority is swappable.

### Wiring
- `src/three/bootstrap.ts` — the ONLY module React touches; order matters: `initLenis` → `initSectionPager` → `initSound` → `armLoaderIntro` (BEFORE engine attach, so WebGL failure still exits the loader) → `installDebugSurface` → `engine.attach` in try/catch (init failure IS the support probe — no throwaway context). All state on `globalThis` (`globalThis.__ciaoBoot ??= …`).
- `src/components/CanvasRoot.tsx` — mounts the singleton engine in one effect; canvas is `pointer-events-none fixed`; drag/raycast lives on a separate `HitLayer.tsx` so DOM links stay clickable.
- `src/components/Loader.tsx` — loader UI (see §3).

## 2. Animation lifecycle pattern
- **Single clock**: `gsap.ticker.add(t => lenis.raf(t*1000))`, `autoRaf: false`, `lenis.on('scroll', ScrollTrigger.update)`, `lagSmoothing(0)`, `ScrollTrigger.config({ ignoreMobileResize: true })`, and `normalizeScroll` deliberately NEVER used with Lenis (`lenis.ts` header comment).
- **State-object tweening**: the master timeline never touches Three objects — it tweens plain `{ posZ, fov, spacing, … }` objects the RAF loop copies into the scene each frame. Scripted intro adds separate *additive* offset objects, so intro and scrub compose.
- **Singletons on `globalThis`** (`__ciaoLenisState`, `__ciaoMaster`, `__ciaoDomFx`, `__ciaoPager`, `__ciaoIntro`, `__ciaoBoot`…) with idempotent `init*` guards — the project's answer to React StrictMode double-mount and HMR re-evaluation. No `gsap.context()`; instead explicit `kill()` + rebuild functions (`killTimeline`, `teardownReveal`) and `destroy*` exports for tests/pagehide.
- **Build timing**: motion is built only after `document.fonts.ready` (`intro.ts` `runExit`), from the intro exit sequence — never at mount.
- **Rebuild discipline**: master timeline rebuilds only on width-changing resizes via the shared bus; `refreshMasterSpans()` is the explicit entry point for non-resize height changes (FAQ accordion). The master trigger runs WITHOUT `invalidateOnRefresh` — all tween values are static, so a mid-page refresh can never re-capture start values from a mid-journey state.
- **Reduced motion** (`matchMedia("(prefers-reduced-motion: reduce)")`, checked per-build, not cached globally): scrub stays but stages become discrete `tl.set()`s at boundaries (state stays correct/reversible); text reveals degrade to crossfade with no split; section pager stands down entirely; loader video never autoplays; durations scale by `d = reduced ? 0.02 : 1` in the exit timeline.

## 3. Loader + media preloading architecture
- **Weighted step loader** (`src/three/assets.ts`): `runWeightedSteps(steps, onProgress)` — sequential steps with weights, a macrotask yield between steps so progress paints, ending with PMREM env build + `renderer.compileAsync` (weight 2 each — also kills first-scroll shader jank). Emits `loadProgress` 0..1 into the store, then `assetsReady`.
- **Display math ≠ gate math**: displayed % = `max(monotonic real progress capped 99, slowFloor)`; the slow floor (0→90 over 8 s) arms only on video fallback and is display-only; only the exit timeline writes 100.
- **Exit gate** (`intro.ts`): `assetsReady && (videoEnded || fallbackFired) && minDisplayElapsed(1.2 s)`, with `webglFallback` exiting unconditionally. Subscribes to both stores + one `setTimeout` re-check after the min-display window (stores may have settled before it).
- **Video policy** (`Loader.tsx`): muted+playsinline+autoplay, poster always present, manifest (`/assets/manifest.json` `videosGenerated`) consulted BEFORE setting `src` (no 404s on machines without generated videos), `.play()` rejection → fallback, 3 s no-start timer, `onEnded`/`onError` wired to the idempotent store setters.
- **Exit choreography**: percent tween → 100 (0.4 s) on phase "exiting"; one GSAP timeline fades loader out, canvas in, runs a CSS-var gradient wipe (`--loader-reveal`), slides navbar/HUD in (`clearProps` after), while the 2.5 s scripted WebGL intro runs in parallel; `ScrollTrigger.refresh()` after removing `overflow:hidden`.

## 4. Route/lifecycle transition cleanup
This is a single-route site — there are no Next route transitions; the pattern is **page-lifecycle** cleanup, worth porting as-is:
- Every subsystem exports a `destroy*` (`destroyLenis`, `destroyMasterTimeline`, `destroySectionPager`, unified-input teardown) that kills ScrollTriggers before timelines (`tween.scrollTrigger?.kill(); tween.kill()`), reverts splits, and clears the singleton.
- **bfcache-aware** (`src/three/engine.ts:173-207`, QA §11 fix): `pagehide` with `event.persisted` keeps the renderer and just stops the loop; `pageshow` with `persisted` restarts it; full `dispose()` only on real unload. Playwright can't test this (bfcache disabled) — it was a review catch.
- Ref-counted `startExperience`/`stopExperience` absorbs StrictMode mount→unmount→mount with exactly one renderer/loop ever existing.
- For a multi-route port: the singleton + explicit `destroy*`/rebuild split maps directly onto route-change hooks; `refreshMasterSpans()` is the model for "content height changed, re-measure without full teardown".

## 5. Playwright QA patterns worth copying
- **Debug window surface** (`bootstrap.ts` `installDebugSurface`): `window.__ciao` exposing state snapshot, carousel numbers, `getMasterProgress()`, light rig, deterministic `scrollTo` (Lenis `immediate: true`), and context-lose/restore triggers; gated by `NEXT_PUBLIC_CIAO_DEBUG=1` so it exists in the **production build under test** but never ships. Typed once via `declare global` and shared with specs through the root tsconfig.
- **Config** (`playwright.config.ts`): webServer builds+serves prod on a dedicated port (4620) with the debug flag baked in; three projects — chromium 1440×900, hand-built mobile touch device (mobile UA is load-bearing for quality detection), and `contextOptions: { reducedMotion: "reduce" }` project scoped to its own spec via `testMatch`/`testIgnore`.
- **Helpers** (`e2e/helpers.ts`): `collectErrors` (attach before goto; assert zero console/page errors), `waitForIntro`/`gotoHero` (state-based readiness, no sleeps), `waitForSettle` on live `offset === target` (published flags lag a frame), human-paced `drag` (instant moves would pin flick velocity), `dragUntilMoved` retry for legal mid-gesture cancellations, rAF `startOffsetSampler` for seam-teleport detection, `wrappedDelta` (assert in a modulo domain that survives legal offset rebases).
- **Spec patterns**: `page.addInitScript` percent sampler asserting monotonic loader progress from before hydration (`loader.spec.ts`); reduced-motion spec asserting time budget + "no video anywhere is playing" + journey still functional; `journey.spec.ts` asserting numeric stage state at every section down AND back (reversibility).

## 6. Pitfalls / lessons from docs (`docs/QA_REPORT.md`, `docs/IMPLEMENTATION_BRIEF.md`)
- Free smooth-scroll everywhere ≠ the reference feel — section paging had to be added as a pre-Lenis interceptor so pager and Lenis can never fight over one gesture (QA §6 HIGH).
- `invalidateOnRefresh` on a scrubbed body-spanning trigger is a reversal-corruption hazard; removed (QA §6).
- Two independent debounced resize handlers each calling `ScrollTrigger.refresh()` → consolidated into one width-resize bus with a single refresh (QA §6 addendum).
- Accordion/content height changes silently shift normalized timeline spans — needs an explicit span-rebuild API, not a bare `refresh()` (QA §6 → `refreshMasterSpans`).
- Momentum tails (trackpads) fire phantom pages/steps — every gate needs disarm + re-arm-on-fresh-gesture logic (pager, wheel gate).
- `lenis.stop()` alone isn't a reliable touch lock — belt-and-braces capture-phase non-passive preventDefault (amendment 7).
- Never let the loader hold the site hostage: WebGL failure, video failure, and reduced motion all have unconditional exits; fallback floor is display-only.
- Sounds/announcements on *settle*, never mid-drag; suppress transition blips during long programmatic scrolls (QA §5).
- bfcache dispose bug (§4 above); loader video generation needed explicit `yuv420p` for VP9 (QA addendum).
- Everything decision-shaped is a pure function unit-tested before wiring (243 vitest + 49 e2e).

## 7. What NOT to reuse
- All Ciao/"Nova Six" branding: `src/data/site.ts`, `src/data/variants.ts` (flavors, colors, copy), `SITE.brand` in `Loader.tsx`, loader gradient-wipe colors, placeholder art from `scripts/gen-placeholders.mjs`, `public/assets/*`.
- `STAGE_TARGETS` values in `master-timeline.ts` and the intro constants (`INTRO_CAM_DOLLY`, spacing 6.5, 2.5 s) — the *table shape* ports, the numbers are Ciao's choreography, reverse-engineered from a specific reference site (`docs/REFERENCE_ANALYSIS.md`).
- The can-specific 3D stack (`src/three/can.ts`, `carousel3d.ts`, `materials.ts`, label drawing in `assets.ts`) and carousel-specific pager indexes (`WHEEL_MAX_INDEX`, `SLOW_INDEXES`, `INPUT_STAGES`).
- The entire Meshy stack (`src/lib/meshy/`, `src/app/api/meshy/`, `e2e/meshy-api.spec.ts`, `.meshy-store/`, `docs/MESHY_INTEGRATION.md`) — project-specific 3D-asset pipeline.
- Ciao-named globals (`__ciao*` keys, `window.__ciao`) — rename per project; section id vocabulary (`gamme`, `profile`, `benefits-*`…) is Ciao's page structure.