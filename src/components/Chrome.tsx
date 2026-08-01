"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

import { auditDisplayCaps } from "@/lib/display-caps";
import { appStore } from "@/lib/store";
import { destroyCursor, initCursor } from "@/motion/cursor";
import { destroyLenis, initLenis } from "@/motion/lenis";
import { buildReveals, teardownReveals } from "@/motion/reveals";
import { destroySnap, initSnap } from "@/motion/snap";
import { loadMotif } from "@/motion/stitch";
import { buildThemeScroll, teardownThemeScroll } from "@/motion/theme-scroll";
import { instantCover, revealAfterMount } from "@/motion/transitions";
import { onWidthResize } from "@/motion/width-resize";

import { Header } from "./Header";
import { Loader } from "./Loader";

/**
 * Global boot + per-route motion lifecycle. Order matters (ciao pattern):
 * Lenis first, then per-page builds after fonts are ready. History scroll
 * restoration is manual — the transition wipe owns scroll placement.
 */
export function Chrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const booted = useRef(false);

  // One-time boot.
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    history.scrollRestoration = "manual";
    initLenis();
    initCursor();
    void loadMotif();

    const onPopState = (): void => {
      if (appStore.get().introDone) instantCover();
    };
    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("popstate", onPopState);
      destroyCursor();
      destroyLenis();
    };
  }, []);

  // Per-route motion lifecycle.
  useEffect(() => {
    let cancelled = false;
    let unsubResize: (() => void) | null = null;

    void document.fonts.ready.then(() => {
      if (cancelled) return;
      buildReveals();
      buildThemeScroll();
      initSnap();
      revealAfterMount();
      auditDisplayCaps();
      unsubResize = onWidthResize(() => {
        teardownThemeScroll();
        buildThemeScroll();
      });
    });

    return () => {
      cancelled = true;
      unsubResize?.();
      destroySnap();
      teardownThemeScroll();
      teardownReveals();
    };
  }, [pathname]);

  return (
    <>
      <Loader />
      <PageShell>{children}</PageShell>
    </>
  );
}

/** Content shell kept inert while the loader covers it (a11y: no hidden focus). */
function PageShell({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return appStore.subscribe((s) => {
      if (s.introDone) el.removeAttribute("inert");
      else el.setAttribute("inert", "");
    });
  }, []);

  return (
    <div ref={ref}>
      <Header />
      {children}
    </div>
  );
}
