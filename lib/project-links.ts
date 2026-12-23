import type { Locale } from "@/config/i18n";
import type { SiteContent } from "@/content/site";
import type { Project, ProjectLink } from "@/content/projects";
import { getProjectCopy } from "@/content/project-copy";

/** A project's own links plus the links of its parts, labelled with the part name. */
export function projectLinks(
  project: Project,
  locale: Locale,
  labels: SiteContent["work"]["linkLabels"],
): (ProjectLink & { label: string })[] {
  const story = getProjectCopy(locale, project.id);
  return [
    ...project.links.map((link) => ({ ...link, label: labels[link.kind] })),
    ...(project.parts ?? []).flatMap((part) =>
      part.links.map((link) => ({
        ...link,
        label: `${story.parts?.[part.id]?.name ?? part.id} · ${labels[link.kind]}`,
      })),
    ),
  ];
}
