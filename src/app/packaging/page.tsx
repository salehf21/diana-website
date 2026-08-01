import type { Metadata } from "next";

import { CollectionIndex } from "@/components/CollectionIndex";
import { COLLECTIONS } from "@/data/projects";

/**
 * /packaging — the packaging collection as a destination of its own.
 *
 * The three projects it holds keep their records, their category and their
 * `/design/<slug>` URLs; this route is a second way in, not a move. See
 * CollectionIndex for why the page is composed the way it is and for the one
 * limitation it cannot fix from here.
 */
const SLUG = "packaging";

/* Resolved once, at module scope, so that a slug that no longer exists in the
   data fails the build instead of shipping a page titled "undefined". */
const COLLECTION = COLLECTIONS.find((c) => c.slug === SLUG);
if (!COLLECTION) throw new Error(`Unknown collection: ${SLUG}`);

/* Both strings are the collection's own, from src/data/projects.ts: the title
   Diana's deck gives the group, and the single line she wrote to say what holds
   it together. A <title> and a description are plain strings in a Next
   `Metadata` object rather than rendered nodes, so they cannot go through <T>
   and are English-only — the same limitation every other page on the site has,
   and the reason terms.ts keeps a metadata section for the day it is lifted. */
export const metadata: Metadata = {
  title: `${COLLECTION.title} — Diana Habashneh`,
  description: COLLECTION.note,
};

export default function PackagingIndex() {
  return <CollectionIndex collection={SLUG} />;
}
