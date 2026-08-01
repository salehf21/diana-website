"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";

import { CLIENTS } from "@/data/cv";
import { U } from "@/i18n/T";
import { asset, srcOf } from "@/data/assets";
import { onWidthResize } from "@/motion/width-resize";
import { prefersReducedMotion } from "@/motion/tokens";

/**
 * Clients, partners and institutions — two rows travelling in opposite
 * directions, forever, without a seam.
 *
 * The loop is exact rather than approximate: one group carries the inter-group
 * gap as its own trailing padding, so `group.offsetWidth` *is* the loop period.
 * Copies are cloned until the row is wider than the viewport plus one period,
 * and the tween wraps x into `[-period, 0)` — so at no x is the row ever short
 * of the right edge, and there is no restart frame to see.
 *
 * Marks are optically normalised by height (never stretched) and never wrap:
 * every item is `flex: 0 0 auto` inside a `nowrap` track.
 *
 * This is an archive strip, not a sponsor carousel: hairline rules top and
 * bottom, condensed caption, no cards, no fading edges hiding a bad seam.
 */

const SPEED_PX_PER_SEC = 34;
const ROW_A = CLIENTS.filter((_, i) => i % 2 === 0);
const ROW_B = CLIENTS.filter((_, i) => i % 2 === 1);

/** Optical height in px: wide wordmarks sit shorter than compact roundels. */
function opticalHeight(key: string): number {
  const { width, height } = asset(key);
  const ratio = width / height;
  if (ratio > 3.2) return 20;
  if (ratio > 2) return 24;
  if (ratio > 1.2) return 30;
  return 38;
}

function Group({ items }: { items: typeof CLIENTS }) {
  return (
    <div
      data-loop-group
      className="flex shrink-0 items-center gap-[clamp(2rem,5vw,4.5rem)] pr-[clamp(2rem,5vw,4.5rem)]"
    >
      {items.map((c) => (
        <span key={c.key} className="flex shrink-0 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={srcOf(c.key, 640)}
            alt={c.name}
            height={opticalHeight(c.key)}
            style={{ height: opticalHeight(c.key), width: "auto" }}
            className="max-w-none opacity-75"
            loading="eager"
            decoding="async"
          />
        </span>
      ))}
    </div>
  );
}

function Row({ items, direction, label }: { items: typeof CLIENTS; direction: 1 | -1; label: string }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    const row = rowRef.current;
    if (!viewport || !row) return;
    if (prefersReducedMotion()) return;

    let tween: gsap.core.Tween | null = null;

    const build = (): void => {
      tween?.kill();
      tween = null;
      gsap.set(row, { x: 0 });
      // Drop previous clones; the first child is always the source group.
      for (const clone of Array.from(row.querySelectorAll("[data-loop-clone]"))) clone.remove();

      const source = row.firstElementChild as HTMLElement | null;
      if (!source) return;
      const period = source.offsetWidth;
      if (period <= 0) return;

      // Cover the viewport plus one full period so the wrap is never visible.
      const needed = Math.ceil((viewport.clientWidth + period) / period);
      for (let i = 1; i < needed; i++) {
        const clone = source.cloneNode(true) as HTMLElement;
        clone.setAttribute("data-loop-clone", "");
        clone.setAttribute("aria-hidden", "true");
        for (const img of Array.from(clone.querySelectorAll("img"))) img.alt = "";
        row.appendChild(clone);
      }

      const wrap = gsap.utils.wrap(-period, 0);
      gsap.set(row, { x: direction === 1 ? -period : 0 });
      tween = gsap.to(row, {
        x: direction === 1 ? `+=${period}` : `-=${period}`,
        duration: period / SPEED_PX_PER_SEC,
        ease: "none",
        repeat: -1,
        modifiers: { x: (x: string) => `${wrap(parseFloat(x))}px` },
      });
    };

    // Measure only when the marks have their real width.
    let live = true;
    const images = Array.from(row.querySelectorAll("img"));
    void Promise.all([
      document.fonts.ready,
      ...images.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined))),
    ]).then(() => {
      if (live) build();
    });

    const unsub = onWidthResize(build);
    return () => {
      live = false;
      unsub();
      tween?.kill();
    };
  }, [direction]);

  return (
    <div
      ref={viewportRef}
      className="overflow-hidden py-6 max-[1023px]:overflow-x-auto max-[1023px]:[scrollbar-width:none] max-[1023px]:[&::-webkit-scrollbar]:hidden"
      // Keeps the track's width out of the root scrolling box below 1024,
      // where this becomes a real horizontal scroller — see the note in
      // HorizontalProjectGallery.
      style={{ contain: "paint" }}
      role="group"
      aria-label={label}
    >
      <div ref={rowRef} className="flex w-max flex-nowrap will-change-transform">
        <Group items={items} />
      </div>
    </div>
  );
}

export function ClientLoop({
  scene = "dark",
  flush = false,
}: {
  scene?: "dark" | "light";
  /** Sits directly under the section above it: no top gap, tighter caption. */
  flush?: boolean;
}) {
  return (
    <section
      data-bg={scene}
      aria-label="Clients, partners and institutions"
      className={flush ? "pt-6 pb-14" : "py-20"}
    >
      <p className="meta px-[var(--page-pad)] opacity-55">
        <U k="clientsPartners" /> ·{" "}
        <span className="numeral">{String(CLIENTS.length).padStart(2, "0")}</span>
      </p>
      <div className="mt-5 border-y border-current/15">
        <Row items={ROW_A} direction={-1} label="Clients and partners, first row" />
        <div className="h-px w-full bg-current/10" />
        <Row items={ROW_B} direction={1} label="Clients and partners, second row" />
      </div>
    </section>
  );
}
