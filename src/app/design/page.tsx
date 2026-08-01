import type { Metadata } from "next";

import { CategoryIndex } from "@/components/CategoryIndex";
import { CATEGORIES } from "@/data/projects";

export const metadata: Metadata = {
  title: "Design — Diana Habashneh",
  description: CATEGORIES.design.note,
};

export default function DesignIndex() {
  return <CategoryIndex category="design" />;
}
