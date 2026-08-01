import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CasePage } from "@/components/case/CasePage";
import { casesIn, projectBySlug } from "@/data/projects";

export function generateStaticParams() {
  return casesIn("art").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project || project.category !== "art") return {};
  return { title: `${project.title} — Diana Habashneh`, description: project.tagline };
}

export default async function ArtCase({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project || project.category !== "art" || project.kind !== "case") notFound();
  return <CasePage project={project} />;
}
