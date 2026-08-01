"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Horizontal drag strip (SD §10 register, native implementation): a
 * scroll-snap-free overflow-x row with pointer drag + momentum, wheel maps
 * vertical intent to horizontal inside the strip, cursor shows the "drag"
 * pill. Keyboard: the strip itself is focusable and arrow-scrollable.
 */
export function DragStrip({ children, ariaLabel }: { children: ReactNode; ariaLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let down = false;
    let startX = 0;
    let startScroll = 0;
    let velocity = 0;
    let lastX = 0;
    let raf = 0;

    const onPointerDown = (e: PointerEvent): void => {
      down = true;
      startX = lastX = e.clientX;
      startScroll = el.scrollLeft;
      velocity = 0;
      cancelAnimationFrame(raf);
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const onPointerMove = (e: PointerEvent): void => {
      if (!down) return;
      velocity = lastX - e.clientX;
      lastX = e.clientX;
      el.scrollLeft = startScroll + (startX - e.clientX);
    };
    const momentum = (): void => {
      if (Math.abs(velocity) < 0.4) return;
      el.scrollLeft += velocity;
      velocity *= 0.94;
      raf = requestAnimationFrame(momentum);
    };
    const onPointerUp = (): void => {
      if (!down) return;
      down = false;
      el.style.cursor = "grab";
      raf = requestAnimationFrame(momentum);
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerUp);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerUp);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-cursor="drag"
      tabIndex={0}
      role="region"
      aria-label={ariaLabel}
      className="flex gap-6 overflow-x-auto px-[var(--page-pad)] py-4 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      // contain:paint keeps this scroller's overflow out of the root scrolling
      // box — see the note in HorizontalProjectGallery.
      style={{ cursor: "grab", touchAction: "pan-x pan-y", contain: "paint" }}
    >
      {children}
    </div>
  );
}
