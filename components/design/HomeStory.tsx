import Image from "next/image";
import type { CSSProperties } from "react";
import { Link } from "@/config/navigation";
import type { Locale } from "@/config/i18n";
import type { Project } from "@/content/projects";
import type { SiteContent } from "@/content/site";
import { getProjectCopy } from "@/content/project-copy";
import { storyVisuals } from "@/content/home-visuals";
import { projectLinks } from "@/components/brand/ProjectStory";
import { Arrow } from "@/components/brand/Arrow";

/** One selected work. Architecture shows its screens as hanging plates, Obsidian as a studio scene. */
export function HomeStory({
  project,
  alt,
  copy,
  caseLabel,
  locale,
}: {
  project: Project;
  alt?: string;
  copy: SiteContent["work"];
  caseLabel: string;
  locale: Locale;
}) {
  const story = getProjectCopy(locale, project.id);
  const name = story.name ?? project.name;
  const visual = storyVisuals[project.id]!;
  const link = projectLinks(project, locale, copy.linkLabels)[0];
  return (
    <article id={project.id} className="hs">
      <div className="hs-visual">
        <div className="hs-plates">
          {visual.plates.map((plate, i) => (
            <span
              key={plate.src}
              className={`hs-plate ${plate.height > plate.width ? "is-tall" : ""}`}
              style={{ "--r": (plate.width / plate.height).toFixed(3) } as CSSProperties}
            >
              <Image
                src={plate.src}
                alt={i === 0 ? (alt ?? name) : ""}
                width={plate.width}
                height={plate.height}
                sizes="(max-width: 767px) 92vw, 1000px"
              />
            </span>
          ))}
        </div>
        <Image
          className="hs-still"
          src={visual.still.src}
          alt={alt ?? name}
          width={visual.still.width}
          height={visual.still.height}
          sizes="100vw"
        />
      </div>
      <div className="hs-title">
        <p className="hs-meta">
          <span>{story.industry}</span>
          {project.status && <span className="ds-tag">{copy.statuses[project.status]}</span>}
        </p>
        <p className="hs-name">{name}</p>
        <h3>{story.headline ?? story.summary}</h3>
      </div>
      <div className="hs-cell">
        <p className="hs-label">{copy.problem}</p>
        <p>{story.problem}</p>
      </div>
      <div className="hs-cell">
        <p className="hs-label">{copy.solution}</p>
        <p>{story.solution}</p>
      </div>
      <div className="hs-links">
        <Link
          className="story-more"
          href={{ pathname: "/work/[slug]", params: { slug: project.id } }}
          aria-label={`${caseLabel} — ${name}`}
        >
          {caseLabel}
          <Arrow />
        </Link>
        {link && (
          <a href={link.url} target="_blank" rel="noopener noreferrer" aria-label={`${link.label} — ${name}`}>
            {link.label}
            <Arrow diagonal />
          </a>
        )}
      </div>
    </article>
  );
}
