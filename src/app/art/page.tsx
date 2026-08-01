import type { Metadata } from "next";

import { CategoryIndex } from "@/components/CategoryIndex";
import { CATEGORIES } from "@/data/projects";

export const metadata: Metadata = {
  title: "Art — Diana Habashneh",
  description: CATEGORIES.art.note,
};

export default function ArtIndex() {
  return <CategoryIndex category="art" />;
}
