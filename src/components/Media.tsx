import { asset, srcOf, srcSetOf } from "@/data/assets";
import type { ProjectMedia } from "@/data/projects";

/**
 * Cap-aware image (DESIGN_REVISIONS §2): renders manifest assets with srcset,
 * intrinsic ratio, and the data attributes the dev-mode cap audit reads.
 */
export function Img({
  media,
  sizes = "100vw",
  className,
  imgClassName,
  reveal = true,
  priority = false,
}: {
  media: ProjectMedia;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  reveal?: boolean;
  priority?: boolean;
}) {
  const entry = asset(media.key);
  return (
    <figure
      className={`relative overflow-hidden ${className ?? ""}`}
      {...(reveal ? { "data-reveal": "media" } : {})}
      data-asset-width={entry.width}
      data-asset-key={media.key}
      data-asset-placement={media.placement ?? "editorial"}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={srcOf(media.key)}
        srcSet={srcSetOf(media.key)}
        sizes={sizes}
        alt={media.alt}
        width={entry.width}
        height={entry.height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={`h-full w-full object-cover ${imgClassName ?? ""}`}
      />
    </figure>
  );
}
