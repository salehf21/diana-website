import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CasePage } from "@/components/case/CasePage";
import { casesIn, projectBySlug } from "@/data/projects";

export function generateStaticParams() {
  return casesIn("design").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project || project.category !== "design") return {};
  return { title: `${project.title} — Diana Habashneh`, description: project.tagline };
}

export default async function DesignCase({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project || project.category !== "design" || project.kind !== "case") notFound();
  return <CasePage project={project} />;
}
