import { contactConfig } from "@/lib/contact-config";
import { Link } from "@/config/navigation";
import type { Locale } from "@/config/i18n";
import type { SiteContent } from "@/content/site";
import { getProject } from "@/content/projects";
import { getProjectCopy } from "@/content/project-copy";
import { heroNeedSlides, heroRotation, heroSlides } from "@/content/hero";
import { stageVisuals } from "@/content/design-stage";
import { Arrow } from "@/components/brand/Arrow";
import { DesignStage, type DesignSlide } from "./DesignStage";
import { PaletteSwitch } from "./DesignSwitch";
import "./design.css";

/** One heading, one set of copy and links; only the stage and the CSS differ per design. */
export function DesignHero({
  copy,
  statuses,
  locale,
}: {
  copy: SiteContent["hero"];
  statuses: SiteContent["work"]["statuses"];
  locale: Locale;
}) {
  const slides: DesignSlide[] = heroSlides.map((slide) => {
    const project = slide.project ? getProject(slide.project) : undefined;
    const projectCopy = project ? getProjectCopy(locale, project.id) : undefined;
    return {
      id: slide.id,
      name: projectCopy?.name ?? project?.name ?? slide.name ?? slide.id,
      category: copy.categories[slide.id],
      tag:
        project?.layer === "flagship" && project.status
          ? statuses[project.status]
          : copy.tags[project?.layer === "sector-demo" ? "sector-demo" : "selected"],
      ...stageVisuals[slide.id],
    };
  });
  return (
    <section className="dh">
      <div className="dh-pin">
        <div className="dh-head">
          <p className="dh-eyebrow">{copy.label}</p>
          <h1>
            {copy.title} <span>{copy.accent}</span>
          </h1>
        </div>
        <div className="dh-copy">
          <p>{copy.description}</p>
          <div className="dh-actions">
            <a className="dh-button" href={contactConfig.whatsappHref} target="_blank" rel="noopener noreferrer">
              {copy.primary}
              <Arrow diagonal />
            </a>
            <Link href="/work" className="dh-link">
              {copy.secondary}
              <Arrow />
            </Link>
          </div>
        </div>
        <DesignStage
          slides={slides}
          rotation={heroRotation}
          needSlides={heroNeedSlides}
          copy={{ visual: copy.visual, needsLabel: copy.needsLabel, needs: copy.needs, stage: copy.stage }}
        />
      </div>
      <PaletteSwitch />
    </section>
  );
}
