import { Footer } from "@/components/Footer";
import { PageFlock } from "@/components/PageFlock";
import { nextProject, type Project } from "@/data/projects";

import { CaseHeader, CaseNext } from "./CaseChrome";
import { CaseRhythm } from "./CaseRhythms";

/**
 * Shared case-study shell for /art/[slug] and /design/[slug].
 *
 * The flock is allowed into the header band only — a masked strip that has
 * faded out by the time the opening scene begins. Now that the header carries
 * the cover itself, the strip runs behind it rather than beside it, and the
 * content sits a stacking level above: project images are the subject of these
 * pages, and nothing animated is permitted over them.
 */
export function CasePage({ project }: { project: Project }) {
  return (
    <main id="main" data-bg={project.scene}>
      {/* CaseNext now carries the closing band itself, so the shell adds only
          the hairline of space that keeps the turn off the footer rule —
          a second fixed 6rem here was padding on top of padding. */}
      <section data-bg={project.scene} className="relative pb-[var(--band-s)]">
        <PageFlock variant={project.scene === "dark" ? "case-dark" : "case-light"} />
        <div className="relative z-10">
        <CaseHeader project={project} />
        <CaseRhythm project={project} />
        <CaseNext next={nextProject(project.slug)} />
        </div>
      </section>
      <Footer />
    </main>
  );
}
