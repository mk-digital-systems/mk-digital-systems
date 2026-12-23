import { Link } from "@/config/navigation";
import type { Locale } from "@/config/i18n";
import type { Project } from "@/content/projects";
import type { SiteContent } from "@/content/site";
import { getProjectCopy } from "@/content/project-copy";
import { storyVisuals } from "@/content/home-visuals";
import { projectLinks } from "@/components/brand/ProjectStory";
import { SceneVisual } from "./SceneVisual";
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
      <SceneVisual scene={visual} alt={alt ?? name} />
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
